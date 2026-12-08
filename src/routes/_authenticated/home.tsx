import { IconButton } from "@adgytec/adgytec-web-ui-components";
import { createFileRoute } from "@tanstack/react-router";
import { clsx } from "clsx";
import { SettingsIcon } from "lucide-react";
import { CopyIdTokenButton, SignOutButton } from "@/components/AuthButton";
import { LinkButton } from "@/components/Link";
import { Settings } from "@/components/Settings";

/**
 * Authenticated home route (`/home`) rendering a starter preview with navigation,
 * copy ID token button, sign-out button, and settings trigger.
 */
export const Route = createFileRoute("/_authenticated/home")({
    component: RouteComponent,
});

function RouteComponent() {
    return (
        <div className={clsx("preview")}>
            <p>Home</p>

            <LinkButton to="/">Index</LinkButton>

            <CopyIdTokenButton />

            <SignOutButton />

            <Settings>
                <IconButton icon={SettingsIcon} color="outlined" />
            </Settings>
        </div>
    );
}
