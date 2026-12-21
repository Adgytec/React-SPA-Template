import clsx from "clsx";
import {
    type ReactNode,
    type RefObject,
    useCallback,
    useMemo,
    useRef,
    useState,
} from "react";
import { SwitchTransition, Transition } from "react-transition-group";
import { Pane, type PaneProps, usePanePortal } from "../Pane";
import { PaneHostContext } from "./context";
import styles from "./paneFrame.module.css";

const sameValue = (a: unknown, b: unknown) =>
    JSON.stringify(a) === JSON.stringify(b);

/**
 * Fades the old content out and the new in when `contentKey` changes, with
 * the pane staying open. Nothing is animated when it first appears.
 */
function ContentSwitch({
    contentKey,
    children,
}: {
    contentKey: string;
    children: ReactNode;
}) {
    // A node ref for each key, as the old and the new content overlap in time.
    const refs = useRef(new Map<string, RefObject<HTMLDivElement | null>>());
    let nodeRef = refs.current.get(contentKey);
    if (!nodeRef) {
        nodeRef = { current: null };
        refs.current.set(contentKey, nodeRef);
    }
    const node = nodeRef;

    return (
        <SwitchTransition mode="out-in">
            <Transition
                key={contentKey}
                nodeRef={node}
                onExited={() => refs.current.delete(contentKey)}
                // Waits for whatever CSS transitions run, which is none with
                // reduced motion.
                addEndListener={(done: () => void) => {
                    void Promise.allSettled(
                        (node.current?.getAnimations() ?? []).map(
                            (animation) => animation.finished
                        )
                    ).then(done);
                }}
                // Applies the starting styles before they transition.
                onEnter={() => void node.current?.offsetWidth}
            >
                {(state) => (
                    <div
                        ref={node}
                        className={clsx(styles["content"])}
                        data-state={state}
                    >
                        {children}
                    </div>
                )}
            </Transition>
        </SwitchTransition>
    );
}

/**
 * The application's pane, opened by a page from its own state, normally a
 * search param: `value` is what to show, or `undefined` while closed.
 * `children` renders it with `SidePane`. The last value is kept while the pane
 * animates out, and a changed value fades the content while the pane stays.
 */
export function PaneHost<TValue>({
    value,
    onClose,
    size,
    getKey = (value) => JSON.stringify(value),
    children,
}: {
    value: TValue | undefined;
    /** Clears what opens the pane. */
    onClose: () => void;
    size?: PaneProps["size"] | ((value: TValue) => PaneProps["size"]);
    /**
     * Content that changes while the pane stays open fades to the new content
     * when this changes. Defaults to the value's JSON.
     */
    getKey?: (value: TValue) => string;
    children: (value: TValue) => ReactNode;
}) {
    const { isCompact } = usePanePortal();
    // The search param is gone while the pane animates out, so the content
    // keeps the last value until the pane has unmounted it.
    const [held, setHeld] = useState(value);
    if (value !== undefined && !sameValue(value, held)) setHeld(value);

    const handleOpenChange = useCallback(
        (isOpen: boolean) => {
            if (!isOpen) onClose();
        },
        [onClose]
    );
    const context = useMemo(() => ({ close: onClose }), [onClose]);

    return (
        <Pane
            isOpen={value !== undefined}
            onOpenChange={handleOpenChange}
            size={
                typeof size === "function"
                    ? held !== undefined
                        ? size(held)
                        : undefined
                    : size
            }
            fullPage={isCompact}
            className={clsx(styles["frame"])}
            data-compact={isCompact || undefined}
        >
            <PaneHostContext value={context}>
                {held !== undefined && (
                    <ContentSwitch contentKey={getKey(held)}>
                        {children(held)}
                    </ContentSwitch>
                )}
            </PaneHostContext>
        </Pane>
    );
}
