import assert from "node:assert/strict";
import { afterEach, describe, it, mock } from "node:test";
import type {
    SingleUploadDetails,
    UploadDetails,
} from "@adgytec/adgytec-web-utils";
import { S3Client } from "@aws-sdk/client-s3";
import { type Progress, Upload } from "@aws-sdk/lib-storage";
import { uploadManyToS3, uploadToS3 } from "../src/utils/s3";

const validCredentials = {
    accessKeyID: "ASIA_TEST_KEY",
    secretAccessKey: "test-secret",
    sessionToken: "test-token",
    expiration: new Date("2026-12-31T00:00:00Z"),
};

describe("s3 upload utils", () => {
    afterEach(() => {
        mock.restoreAll();
    });

    describe("uploadToS3", () => {
        it("throws when credentials are null or missing required keys", async () => {
            const file = new Blob(["hello"], { type: "text/plain" });

            await assert.rejects(
                uploadToS3({
                    details: {
                        region: "ap-south-1",
                        bucket: "test-bucket",
                        path: "uploads/test.txt",
                        credentials: null,
                    },
                    file,
                }),
                /Missing required S3 upload credentials/
            );

            await assert.rejects(
                uploadToS3({
                    details: {
                        region: "ap-south-1",
                        bucket: "test-bucket",
                        path: "uploads/test.txt",
                        credentials: {
                            accessKeyID: "ASIA_ONLY",
                            secretAccessKey: null,
                        },
                    },
                    file,
                }),
                /Missing required S3 upload credentials/
            );
        });

        it("uploads a single file, emits progress, and destroys the S3 client", async () => {
            const destroyMock = mock.method(
                S3Client.prototype,
                "destroy",
                () => {}
            );
            const doneMock = mock.method(
                Upload.prototype,
                "done",
                async function (this: Upload) {
                    this.emit("httpUploadProgress", {
                        loaded: 5,
                        total: 5,
                        Bucket: "test-bucket",
                        Key: "uploads/avatar.png",
                    } satisfies Progress);

                    return {
                        $metadata: { httpStatusCode: 200 },
                        Bucket: "test-bucket",
                        Key: "uploads/avatar.png",
                        ETag: '"etag-1"',
                    };
                }
            );

            const details: SingleUploadDetails = {
                region: "ap-south-1",
                bucket: "test-bucket",
                path: "uploads/avatar.png",
                credentials: validCredentials,
            };
            const progressUpdates: Progress[] = [];

            const result = await uploadToS3({
                details,
                file: new Blob(["hello"]),
                uploadOptions: { queueSize: 2, partSize: 5 * 1024 * 1024 },
                onProgress: (progress) => progressUpdates.push(progress),
            });

            assert.equal(result.ETag, '"etag-1"');
            assert.equal(doneMock.mock.callCount(), 1);
            assert.equal(destroyMock.mock.callCount(), 1);
            assert.deepEqual(progressUpdates, [
                {
                    loaded: 5,
                    total: 5,
                    Bucket: "test-bucket",
                    Key: "uploads/avatar.png",
                },
            ]);
        });

        it("destroys the S3 client when upload fails", async () => {
            const destroyMock = mock.method(
                S3Client.prototype,
                "destroy",
                () => {}
            );
            mock.method(Upload.prototype, "done", async () => {
                throw new Error("S3 failure");
            });

            await assert.rejects(
                uploadToS3({
                    details: {
                        region: "ap-south-1",
                        bucket: "test-bucket",
                        path: "uploads/fail.txt",
                        credentials: validCredentials,
                    },
                    file: new Blob(["fail"]),
                }),
                /S3 failure/
            );

            assert.equal(destroyMock.mock.callCount(), 1);
        });

        it("forwards AbortSignal cancellation to the Upload instance", async () => {
            mock.method(S3Client.prototype, "destroy", () => {});
            mock.method(Upload.prototype, "done", function (this: Upload) {
                const { abortController } = this as unknown as {
                    abortController: AbortController;
                };
                return new Promise((_, reject) => {
                    if (abortController.signal.aborted) {
                        reject(new Error("Upload aborted"));
                        return;
                    }
                    abortController.signal.addEventListener(
                        "abort",
                        () => reject(new Error("Upload aborted")),
                        { once: true }
                    );
                });
            });

            const controller = new AbortController();
            const uploadPromise = uploadToS3({
                details: {
                    region: "ap-south-1",
                    bucket: "test-bucket",
                    path: "uploads/abort.txt",
                    credentials: validCredentials,
                },
                file: new Blob(["abort"]),
                signal: controller.signal,
            });

            controller.abort();
            await assert.rejects(uploadPromise, /Upload aborted/);
        });
    });

    describe("uploadManyToS3", () => {
        it("rejects invalid concurrency values", async () => {
            const details: UploadDetails = { groups: [] };

            for (const concurrency of [0, -1, 1.5, Number.NaN]) {
                await assert.rejects(
                    uploadManyToS3({
                        details,
                        files: {},
                        concurrency,
                    }),
                    RangeError
                );
            }
        });

        it("enforces global concurrency across groups and reuses one client per group", async () => {
            const destroyMock = mock.method(
                S3Client.prototype,
                "destroy",
                () => {}
            );

            let active = 0;
            let maxObservedActive = 0;

            mock.method(
                Upload.prototype,
                "done",
                async function (this: Upload) {
                    const { params } = this as unknown as {
                        params: { Key?: string };
                    };
                    active += 1;
                    maxObservedActive = Math.max(maxObservedActive, active);

                    await new Promise((resolve) => setTimeout(resolve, 15));

                    this.emit("httpUploadProgress", {
                        loaded: 3,
                        total: 3,
                        Key: params.Key,
                    } satisfies Progress);

                    active -= 1;

                    return {
                        $metadata: { httpStatusCode: 200 },
                        Key: params.Key,
                    };
                }
            );

            const ids = [
                "11111111-1111-4111-8111-111111111111",
                "22222222-2222-4222-8222-222222222222",
                "33333333-3333-4333-8333-333333333333",
                "44444444-4444-4444-8444-444444444444",
                "55555555-5555-4555-8555-555555555555",
            ] as const;

            const details: UploadDetails = {
                groups: [
                    {
                        numObjects: 3,
                        region: "ap-south-1",
                        credentials: validCredentials,
                        objects: [
                            { id: ids[0], bucket: "b1", path: "p/0" },
                            { id: ids[1], bucket: "b1", path: "p/1" },
                            { id: ids[2], bucket: "b1", path: "p/2" },
                        ],
                    },
                    {
                        numObjects: 2,
                        region: "us-east-1",
                        credentials: validCredentials,
                        objects: [
                            { id: ids[3], bucket: "b2", path: "p/3" },
                            { id: ids[4], bucket: "b2", path: "p/4" },
                        ],
                    },
                ],
            };

            const files = new Map(ids.map((id) => [id, new Blob(["abc"])]));
            const progressById = new Map<string, Progress[]>();

            const results = await uploadManyToS3({
                details,
                files,
                concurrency: 2,
                onProgress: (id, progress) => {
                    const list = progressById.get(id) ?? [];
                    list.push(progress);
                    progressById.set(id, list);
                },
            });

            assert.equal(maxObservedActive, 2);
            assert.equal(destroyMock.mock.callCount(), 2);
            assert.equal(results.length, 5);

            for (const [index, result] of results.entries()) {
                assert.equal(result.id, ids[index]);
                assert.equal(result.status, "fulfilled");
                assert.equal(result.value.Key, `p/${index}`);
                assert.equal(progressById.get(ids[index])?.length, 1);
            }
        });

        it("returns per-object rejections for missing files, bad group credentials, and failed uploads", async () => {
            mock.method(S3Client.prototype, "destroy", () => {});
            mock.method(
                Upload.prototype,
                "done",
                async function (this: Upload) {
                    const { params } = this as unknown as {
                        params: { Key?: string };
                    };
                    if (params.Key === "p/fail") {
                        throw new Error("boom");
                    }
                    return {
                        $metadata: { httpStatusCode: 200 },
                        Key: params.Key,
                    };
                }
            );

            const idMissing = "11111111-1111-4111-8111-111111111111";
            const idFail = "22222222-2222-4222-8222-222222222222";
            const idOk = "33333333-3333-4333-8333-333333333333";
            const idNoCreds = "44444444-4444-4444-8444-444444444444";

            const details: UploadDetails = {
                groups: [
                    {
                        numObjects: 3,
                        region: "ap-south-1",
                        credentials: validCredentials,
                        objects: [
                            { id: idMissing, bucket: "b1", path: "p/missing" },
                            { id: idFail, bucket: "b1", path: "p/fail" },
                            { id: idOk, bucket: "b1", path: "p/ok" },
                        ],
                    },
                    {
                        numObjects: 1,
                        region: "us-east-1",
                        credentials: null,
                        objects: [
                            { id: idNoCreds, bucket: "b2", path: "p/nocreds" },
                        ],
                    },
                ],
            };

            const results = await uploadManyToS3({
                details,
                files: {
                    [idFail]: new Blob(["fail"]),
                    [idOk]: new Blob(["ok"]),
                    [idNoCreds]: new Blob(["nocreds"]),
                },
            });

            assert.equal(results.length, 4);

            assert.equal(results[0].id, idMissing);
            assert.equal(results[0].status, "rejected");
            assert.match(
                (results[0].reason as Error).message,
                /Missing file for upload object/
            );

            assert.equal(results[1].id, idFail);
            assert.equal(results[1].status, "rejected");
            assert.match((results[1].reason as Error).message, /boom/);

            assert.equal(results[2].id, idOk);
            assert.equal(results[2].status, "fulfilled");
            assert.equal(results[2].value.Key, "p/ok");

            assert.equal(results[3].id, idNoCreds);
            assert.equal(results[3].status, "rejected");
            assert.match(
                (results[3].reason as Error).message,
                /Missing required S3 upload credentials/
            );
        });
    });
});
