import { Headers, MimeTypes } from "http-constants-ts";
import urlJoin from "url-join";
import { env } from "@/env";

export const createEndpoint = (path: string) => {
    return urlJoin(env.VITE_ADGYTEC_FLOW_ENDPOINT, path);
};

export const JSONHeader = {
    [Headers.CONTENT_TYPE]: MimeTypes.APPLICATION_JSON,
};

export type Endpoint<TPathParams = void> = {
    path: TPathParams extends void ? string : (params: TPathParams) => string;
    method: string;
};

export const endpointPath = <TPathParams = void>(
    endpoint: Endpoint<TPathParams>
) => endpoint;
