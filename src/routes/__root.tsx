import { createRootRoute, Outlet } from "@tanstack/react-router";
import { Devtools } from "@/components/Devtools";

/**
 * Top-level TanStack Router root route rendering the matched route outlet and devtools.
 */
export const Route = createRootRoute({
    component: RootComponent,
});

function RootComponent() {
    return (
        <>
            <Outlet />
            <Devtools />
        </>
    );
}
