import { IconButton } from "@adgytec/adgytec-web-ui-components";
import { createFileRoute } from "@tanstack/react-router";
import clsx from "clsx";
import { SettingsIcon } from "lucide-react";
import { LinkButton } from "@/components/Link";
import { Settings } from "@/components/Settings";

/**
 * Root index route (`/`) rendering a starter preview with navigation and settings trigger.
 */
export const Route = createFileRoute("/")({
    component: RouteComponent,
});

function RouteComponent() {
    return (
        <div className={clsx("preview")}>
            <p>Index</p>

            <LinkButton to="/home" color="elevated">
                Home
            </LinkButton>

            <Settings>
                <IconButton icon={SettingsIcon} color="outlined" />
            </Settings>
        </div>
    );
}
