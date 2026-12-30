import { isAuthenticated } from "@adgytec/adgytec-web-kit/auth";
import { IconButton } from "@adgytec/adgytec-web-ui-components";
import { createFileRoute } from "@tanstack/react-router";
import clsx from "clsx";
import { SettingsIcon } from "lucide-react";
import { SignInButton, SignOutButton } from "@/components/AuthButton";
import { LinkButton } from "@/components/Link";
import { Settings } from "@/components/Settings";

/**
 * Root index route (`/`) rendering a starter preview with navigation,
 * auth action button, and settings trigger.
 */
export const Route = createFileRoute("/")({
    loader: async () => ({
        authenticated: await isAuthenticated(),
    }),
    component: RouteComponent,
});

function RouteComponent() {
    const { authenticated } = Route.useLoaderData();

    return (
        <div className={clsx("preview")}>
            <p>Index</p>

            <LinkButton to="/home" color="elevated">
                Home
            </LinkButton>

            {authenticated ? <SignOutButton /> : <SignInButton />}

            <Settings>
                <IconButton icon={SettingsIcon} color="outlined" />
            </Settings>
        </div>
    );
}
