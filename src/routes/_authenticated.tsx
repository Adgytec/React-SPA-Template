import { createFileRoute, Outlet } from "@tanstack/react-router";
import { requireAuthenticated } from "@/utils/auth";

/**
 * Pathless layout route guarding authenticated-only child routes.
 */
export const Route = createFileRoute("/_authenticated")({
    beforeLoad: () => requireAuthenticated("/"),
    component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
    return <Outlet />;
}
