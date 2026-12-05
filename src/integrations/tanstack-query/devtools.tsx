import { ReactQueryDevtools } from "@tanstack/react-query-devtools";

/**
 * Wrapper rendering TanStack Query Devtools anchored to the bottom-right corner.
 */
const TanstackQueryDevtools = () => (
    <ReactQueryDevtools buttonPosition="bottom-right" />
);

export default TanstackQueryDevtools;
