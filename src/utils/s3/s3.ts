import type {
    Credentials,
    SingleUploadDetails,
    UploadDetails,
    UploadGroup,
    UploadObject,
} from "@adgytec/adgytec-web-utils";
import {
    type CompleteMultipartUploadCommandOutput,
    S3Client,
} from "@aws-sdk/client-s3";
import {
    type Configuration,
    type Progress,
    Upload,
} from "@aws-sdk/lib-storage";

/**
 * Default maximum number of concurrent object uploads in {@link uploadManyToS3}.
 */
export const DEFAULT_UPLOAD_CONCURRENCY = 3;

/**
 * Multipart upload configuration forwarded to `@aws-sdk/lib-storage`'s `Upload`
 * (excluding `abortController`, which is managed via `signal`).
 */
export type UploadConfiguration = Omit<
    Partial<Configuration>,
    "abortController"
>;

/**
 * Lookup collection mapping each {@link UploadObject.id} to its `File` or `Blob`.
 */
export type UploadFileMap =
    | ReadonlyMap<string, File | Blob>
    | Record<string, File | Blob>;

/**
 * Options for uploading a single file to S3 using {@link SingleUploadDetails}.
 */
export interface SingleUploadOptions {
    /** Upload destination and temporary credentials returned by the API. */
    details: SingleUploadDetails;
    /** File or Blob payload to upload. */
    file: File | Blob;
    /** Optional abort signal to cancel the upload. */
    signal?: AbortSignal;
    /** Optional callback invoked with AWS SDK multipart/put upload progress updates. */
    onProgress?: (progress: Progress) => void;
    /** Optional `@aws-sdk/lib-storage` multipart configuration (`queueSize`, `partSize`, `leavePartsOnError`, `tags`). */
    uploadOptions?: UploadConfiguration;
}

/**
 * Options for uploading multiple files to S3 using grouped {@link UploadDetails}.
 */
export interface BatchUploadOptions {
    /** Grouped upload destinations and credentials returned by the API. */
    details: UploadDetails;
    /** Files keyed by {@link UploadObject.id}. */
    files: UploadFileMap;
    /** Maximum number of concurrent file uploads across all groups; defaults to {@link DEFAULT_UPLOAD_CONCURRENCY}. */
    concurrency?: number;
    /** Optional abort signal to cancel all uploads in the batch. */
    signal?: AbortSignal;
    /** Optional callback invoked per object with its {@link UploadObject.id} and upload progress. */
    onProgress?: (id: string, progress: Progress) => void;
    /** Optional `@aws-sdk/lib-storage` multipart configuration applied to each upload (`queueSize`, `partSize`, `leavePartsOnError`, `tags`). */
    uploadOptions?: UploadConfiguration;
}

/**
 * Per-object upload outcome returned by {@link uploadManyToS3}.
 */
export type BatchUploadItemResult = {
    /** Media item identifier matching {@link UploadObject.id}. */
    id: string;
} & PromiseSettledResult<CompleteMultipartUploadCommandOutput>;

type ConcurrencyLimiter = <T>(task: () => Promise<T>) => Promise<T>;

function createConcurrencyLimiter(concurrency: number): ConcurrencyLimiter {
    if (
        concurrency !== Number.POSITIVE_INFINITY &&
        (!Number.isInteger(concurrency) || concurrency < 1)
    ) {
        throw new RangeError(
            "Upload concurrency must be a positive integer or Infinity."
        );
    }

    let active = 0;
    const queue: Array<() => void> = [];

    const acquire = () => {
        if (active < concurrency) {
            active += 1;
            return Promise.resolve();
        }

        return new Promise<void>((resolve) => {
            queue.push(() => {
                active += 1;
                resolve();
            });
        });
    };

    const release = () => {
        active -= 1;
        const next = queue.shift();
        next?.();
    };

    return async <T>(task: () => Promise<T>): Promise<T> => {
        await acquire();
        try {
            return await task();
        } finally {
            release();
        }
    };
}

function createS3Client(
    region: string,
    credentials: Credentials | null
): S3Client {
    if (!credentials?.accessKeyID || !credentials.secretAccessKey) {
        throw new Error("Missing required S3 upload credentials.");
    }

    return new S3Client({
        region,
        credentials: {
            accessKeyId: credentials.accessKeyID,
            secretAccessKey: credentials.secretAccessKey,
            sessionToken: credentials.sessionToken ?? undefined,
            expiration: credentials.expiration ?? undefined,
        },
    });
}

function isReadonlyMap(
    files: UploadFileMap
): files is ReadonlyMap<string, File | Blob> {
    return files instanceof Map;
}

function resolveFile(
    files: UploadFileMap,
    id: string
): File | Blob | undefined {
    if (isReadonlyMap(files)) {
        return files.get(id);
    }

    return Object.hasOwn(files, id) ? files[id] : undefined;
}

async function uploadObject({
    client,
    bucket,
    key,
    body,
    signal,
    onProgress,
    uploadOptions,
}: {
    client: S3Client;
    bucket: string;
    key: string;
    body: File | Blob;
    signal?: AbortSignal;
    onProgress?: (progress: Progress) => void;
    uploadOptions?: UploadConfiguration;
}): Promise<CompleteMultipartUploadCommandOutput> {
    const abortController = new AbortController();
    const handleAbort = () => {
        abortController.abort(signal?.reason);
    };

    if (signal) {
        if (signal.aborted) {
            abortController.abort(signal.reason);
        } else {
            signal.addEventListener("abort", handleAbort, { once: true });
        }
    }

    const upload = new Upload({
        ...uploadOptions,
        client,
        params: {
            Bucket: bucket,
            Key: key,
            Body: body,
        },
        abortController,
    });

    if (onProgress) {
        upload.on("httpUploadProgress", (progress) => {
            onProgress(progress);
        });
    }

    try {
        return await upload.done();
    } finally {
        signal?.removeEventListener("abort", handleAbort);
    }
}

async function uploadGroup(
    group: UploadGroup,
    files: UploadFileMap,
    limit: ConcurrencyLimiter,
    signal?: AbortSignal,
    onProgress?: (id: string, progress: Progress) => void,
    uploadOptions?: UploadConfiguration
): Promise<BatchUploadItemResult[]> {
    let client: S3Client;
    try {
        client = createS3Client(group.region, group.credentials);
    } catch (reason) {
        return group.objects.map((obj) => ({
            id: obj.id,
            status: "rejected",
            reason,
        }));
    }

    try {
        return await Promise.all(
            group.objects.map(async (obj): Promise<BatchUploadItemResult> => {
                const file = resolveFile(files, obj.id);
                if (!file) {
                    return {
                        id: obj.id,
                        status: "rejected",
                        reason: new Error(
                            `Missing file for upload object "${obj.id}".`
                        ),
                    };
                }

                try {
                    const value = await limit(() =>
                        uploadObject({
                            client,
                            bucket: obj.bucket,
                            key: obj.path,
                            body: file,
                            signal,
                            onProgress: onProgress
                                ? (progress) => onProgress(obj.id, progress)
                                : undefined,
                            uploadOptions,
                        })
                    );

                    return {
                        id: obj.id,
                        status: "fulfilled",
                        value,
                    };
                } catch (reason) {
                    return {
                        id: obj.id,
                        status: "rejected",
                        reason,
                    };
                }
            })
        );
    } finally {
        client.destroy();
    }
}

/**
 * Uploads a single `File` or `Blob` directly to S3 using `@aws-sdk/lib-storage`.
 *
 * @param options - Single upload details, file payload, and optional abort/progress/multipart hooks.
 * @returns AWS SDK multipart/put upload completion output.
 * @throws If S3 credentials are missing/incomplete or the upload fails/aborts.
 *
 * @example
 * ```ts
 * const result = await uploadToS3({
 *     details: {
 *         region: "ap-south-1",
 *         bucket: "adgytec-media",
 *         path: "uploads/avatar.png",
 *         credentials: {
 *             accessKeyID: "ASIA...",
 *             secretAccessKey: "...",
 *             sessionToken: "...",
 *             expiration: new Date("2026-12-05T18:00:00Z"),
 *         },
 *     },
 *     file,
 *     uploadOptions: { queueSize: 2, partSize: 5 * 1024 * 1024 },
 *     onProgress: ({ loaded, total }) => {
 *         console.log(`${loaded ?? 0}/${total ?? 0}`);
 *     },
 * });
 * // result => { Bucket: "adgytec-media", Key: "uploads/avatar.png", Location: "https://...", ETag: "\"...\"", $metadata: { httpStatusCode: 200, ... } }
 * ```
 */
export async function uploadToS3({
    details,
    file,
    signal,
    onProgress,
    uploadOptions,
}: SingleUploadOptions): Promise<CompleteMultipartUploadCommandOutput> {
    const client = createS3Client(details.region, details.credentials);

    try {
        return await uploadObject({
            client,
            bucket: details.bucket,
            key: details.path,
            body: file,
            signal,
            onProgress,
            uploadOptions,
        });
    } finally {
        client.destroy();
    }
}

/**
 * Uploads multiple files across {@link UploadDetails.groups} with a global
 * concurrency cap, reusing one `S3Client` per group and returning per-object settled outcomes.
 *
 * Note: `concurrency` limits concurrent file uploads, while `uploadOptions.queueSize`
 * limits concurrent multipart requests per file (up to `concurrency * queueSize` part requests in flight).
 *
 * @param options - Grouped upload details, `UploadObject.id`-keyed files, concurrency limit, and optional hooks.
 * @returns Array of {@link BatchUploadItemResult} entries in group/object order.
 *
 * @example
 * ```ts
 * const results = await uploadManyToS3({
 *     details: {
 *         groups: [
 *             {
 *                 numObjects: 2,
 *                 region: "ap-south-1",
 *                 credentials: {
 *                     accessKeyID: "ASIA...",
 *                     secretAccessKey: "...",
 *                     sessionToken: "...",
 *                     expiration: new Date("2026-12-05T18:00:00Z"),
 *                 },
 *                 objects: [
 *                     { id: "11111111-1111-4111-8111-111111111111", bucket: "adgytec-media", path: "uploads/a.png" },
 *                     { id: "22222222-2222-4222-8222-222222222222", bucket: "adgytec-media", path: "uploads/b.mp4" },
 *                 ],
 *             },
 *         ],
 *     },
 *     files: {
 *         "11111111-1111-4111-8111-111111111111": fileA,
 *         "22222222-2222-4222-8222-222222222222": fileB,
 *     },
 *     concurrency: 2,
 *     uploadOptions: { queueSize: 3 },
 * });
 * // results => [
 * //   { id: "11111111-...", status: "fulfilled", value: { Bucket: "adgytec-media", Key: "uploads/a.png", Location: "https://...", ETag: "\"...\"", $metadata: { ... } } },
 * //   { id: "22222222-...", status: "rejected", reason: Error(...) },
 * // ]
 * ```
 */
export async function uploadManyToS3({
    details,
    files,
    concurrency = DEFAULT_UPLOAD_CONCURRENCY,
    signal,
    onProgress,
    uploadOptions,
}: BatchUploadOptions): Promise<BatchUploadItemResult[]> {
    const limit = createConcurrencyLimiter(concurrency);
    const groupResults = await Promise.all(
        details.groups.map((group) =>
            uploadGroup(group, files, limit, signal, onProgress, uploadOptions)
        )
    );

    return groupResults.flat();
}
