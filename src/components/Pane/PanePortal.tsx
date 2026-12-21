import clsx from "clsx";
import { type ReactNode, useLayoutEffect, useMemo, useState } from "react";
import { PanePortalContext } from "./context";
import styles from "./pane.module.css";

/** Content narrower than this has no room for a pane beside it. */
const MIN_SPLIT_WIDTH_REM = 52.5;

/**
 * Lays out its children with room for a side pane beside them, and tells
 * panes whether there is enough room (`isCompact`). The measure follows this
 * element, not the window. It has no design of its own.
 */
export function PanePortal({ children }: { children: ReactNode }) {
    const [layout, setLayout] = useState<HTMLDivElement | null>(null);
    const [slot, setSlot] = useState<HTMLDivElement | null>(null);
    const [isCompact, setIsCompact] = useState(false);

    useLayoutEffect(() => {
        if (!layout) return;

        const measure = () => {
            const rem = Number.parseFloat(
                getComputedStyle(document.documentElement).fontSize
            );
            setIsCompact(layout.clientWidth < MIN_SPLIT_WIDTH_REM * rem);
        };
        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(layout);
        return () => observer.disconnect();
    }, [layout]);

    const value = useMemo(() => ({ slot, isCompact }), [slot, isCompact]);

    return (
        <div ref={setLayout} className={clsx(styles["layout"])}>
            <PanePortalContext value={value}>{children}</PanePortalContext>
            <div ref={setSlot} className={clsx(styles["slot"])} />
        </div>
    );
}
