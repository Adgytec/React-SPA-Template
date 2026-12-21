import {
    AppBar,
    AppBarAction,
    AppBarHeadline,
    AppBarState,
    IconButton,
    typography,
    useAppBarState,
} from "@adgytec/adgytec-web-ui-components";
import clsx from "clsx";
import { ArrowLeft, X } from "lucide-react";
import { type ReactNode, useEffect } from "react";
import { Heading } from "react-aria-components";
import { usePanePortal } from "../Pane";
import { useClosePane } from "./context";
import styles from "./paneFrame.module.css";

/** The pane's scrolling area, which drives the app bar when full page. */
function Body({ children }: { children: ReactNode }) {
    const appBarState = useAppBarState();

    // New content starts at the top.
    useEffect(() => {
        appBarState?.updateScrolling(false);
    }, [appBarState]);

    return (
        <div
            className={clsx(styles["body"])}
            onScroll={(event) => {
                if (event.target !== event.currentTarget) return;
                appBarState?.updateScrolling(event.currentTarget.scrollTop > 0);
            }}
        >
            {children}
        </div>
    );
}

/**
 * Content of a `PaneHost`: a Material 3 standard side sheet beside the page,
 * or, without room for that, a full page with its own app bar.
 */
export function SidePane({
    title,
    closeLabel,
    actions,
    children,
}: {
    title: string;
    /** Translated label of the close button. */
    closeLabel: string;
    actions?: ReactNode;
    children: ReactNode;
}) {
    const { isCompact } = usePanePortal();
    const close = useClosePane();

    return (
        <AppBarState>
            {isCompact ? (
                <AppBar
                    className={clsx(styles["app-bar"])}
                    leadingAction={
                        <AppBarAction
                            icon={ArrowLeft}
                            aria-label={closeLabel}
                            onPress={close}
                        />
                    }
                    headline={
                        <AppBarHeadline slot="title">{title}</AppBarHeadline>
                    }
                />
            ) : (
                <header className={clsx(styles["header"])}>
                    <Heading
                        slot="title"
                        level={2}
                        className={clsx(typography.titleLarge)}
                    >
                        {title}
                    </Heading>
                    <IconButton slot="close" icon={X} aria-label={closeLabel} />
                </header>
            )}
            <Body>{children}</Body>
            {actions && (
                <footer className={clsx(styles["actions"])}>{actions}</footer>
            )}
        </AppBarState>
    );
}
