import { Headers, MimeTypes } from "http-constants-ts";
import urlJoin from "url-join";
import { env } from "@/env";

/**
 * Joins a relative API path with the configured backend base endpoint.
 *
 * @param path - Endpoint path relative to `VITE_ADGYTEC_FLOW_ENDPOINT`.
 * @returns Full endpoint URL string.
 */
export const createEndpoint = (path: string) => {
    return urlJoin(env.VITE_ADGYTEC_FLOW_ENDPOINT, path);
};

/**
 * Default HTTP `Content-Type: application/json` header object.
 */
export const JSONHeader = {
    [Headers.CONTENT_TYPE]: MimeTypes.APPLICATION_JSON,
};

/**
 * Typed API endpoint descriptor supporting static paths or parameterized path builders.
 */
export type Endpoint<TPathParams = void> = {
    /** Static path string or builder function accepting typed path parameters. */
    path: TPathParams extends void ? string : (params: TPathParams) => string;
    /** HTTP request method for the endpoint. */
    method: string;
};

/**
 * Identity helper preserving type inference for {@link Endpoint} definitions.
 *
 * @param endpoint - Endpoint descriptor to type-check.
 * @returns The same endpoint descriptor.
 */
export const endpointPath = <TPathParams = void>(
    endpoint: Endpoint<TPathParams>
) => endpoint;
