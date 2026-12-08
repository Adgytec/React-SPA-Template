import { createRouter } from "@tanstack/react-router";
import * as TanStackQueryProvider from "@/integrations/tanstack-query/root-provider";
import { routeTree } from "@/routeTree.gen.ts";

/**
 * Shared TanStack Query context created once for router and provider initialization.
 */
export const TanStackQueryProviderContext = TanStackQueryProvider.getContext();

/**
 * Configured TanStack Router instance shared with the application root and type registry.
 */
export const router = createRouter({
    routeTree,
    context: {
        ...TanStackQueryProviderContext,
    },
    defaultPreload: "intent",
    scrollRestoration: true,
    defaultStructuralSharing: true,
    defaultPreloadStaleTime: 0,
});

// Register the router instance for type safety
declare module "@tanstack/react-router" {
    interface Register {
        router: typeof router;
    }
}
