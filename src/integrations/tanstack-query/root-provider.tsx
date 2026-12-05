import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

/**
 * Creates a fresh TanStack Query client context for router/provider initialization.
 *
 * @returns Object containing the initialized `queryClient`.
 */
export function getContext() {
    const queryClient = new QueryClient();
    return {
        queryClient,
    };
}

/**
 * Wraps children with `QueryClientProvider` using the supplied `queryClient`.
 *
 * @param props.children - Descendant React nodes.
 * @param props.queryClient - TanStack `QueryClient` instance.
 */
export function Provider({
    children,
    queryClient,
}: {
    children: React.ReactNode;
    queryClient: QueryClient;
}) {
    return (
        <QueryClientProvider client={queryClient}>
            {children}
        </QueryClientProvider>
    );
}
