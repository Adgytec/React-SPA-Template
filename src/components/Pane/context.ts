import { createContext, use } from "react";

export interface PanePortalContextValue {
    /** The element that side panes render into. */
    slot: HTMLElement | null;
    /** Too little room beside the content, so a pane should be full page. */
    isCompact: boolean;
}

export const PanePortalContext = createContext<PanePortalContextValue>({
    slot: null,
    isCompact: false,
});

/** Placement information from the nearest `PanePortal`. */
export function usePanePortal() {
    return use(PanePortalContext);
}
