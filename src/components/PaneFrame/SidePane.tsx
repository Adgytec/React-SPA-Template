import { SidePane as KitSidePane } from "@adgytec/adgytec-web-kit/app";
import { useCommonLabels } from "@adgytec/adgytec-web-kit/i18n";
import type { ComponentProps } from "react";

/** Content of a `PaneHost`, in the language of the app. */
export function SidePane(
    props: Omit<ComponentProps<typeof KitSidePane>, "closeLabel">
) {
    return <KitSidePane {...props} closeLabel={useCommonLabels().close} />;
}
