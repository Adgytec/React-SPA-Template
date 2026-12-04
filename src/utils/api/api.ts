import { httpReqHeaders } from "@adgytec/adgytec-web-utils";
import urlJoin from "url-join";
import { env } from "@/env";

export const createEndpoint = (path: string) => {
    return urlJoin(env.VITE_ADGYTEC_FLOW_ENDPOINT, path);
};

export const JSONHeader = {
    [httpReqHeaders.contentType.key]:
        httpReqHeaders.contentType.valueApplicationJSON,
};

export type Endpoint<TPathParams = void> = {
    path: TPathParams extends void ? string : (params: TPathParams) => string;
    method: string;
};

export const endpointPath = <TPathParams = void>(
    endpoint: Endpoint<TPathParams>
) => endpoint;
