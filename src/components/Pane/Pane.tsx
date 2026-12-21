import clsx from "clsx";
import {
    type HTMLAttributes,
    type ReactNode,
    type Ref,
    useCallback,
    useEffect,
    useId,
    useMemo,
    useRef,
} from "react";
import { FocusScope } from "react-aria";
import {
    ButtonContext,
    DEFAULT_SLOT,
    Dialog,
    type DialogProps,
    HeadingContext,
    Modal,
    ModalOverlay,
} from "react-aria-components";
import { createPortal } from "react-dom";
import { Transition } from "react-transition-group";
import { usePanePortal } from "./context";
import styles from "./pane.module.css";

export interface PaneProps
    extends Omit<HTMLAttributes<HTMLElement>, "children" | "role"> {
    children?: ReactNode;
    ref?: Ref<HTMLElement>;
    /** Controlled by the app, for example from a search param. */
    isOpen: boolean;
    onOpenChange: (isOpen: boolean) => void;
    /** `wide` can grow further than the usual width. */
    size?: "default" | "wide";
    /** A modal dialog over the whole window, instead of a pane beside the content. */
    fullPage?: boolean;
    /** Props for the dialog, used when `fullPage`. */
    dialogProps?: Omit<DialogProps, "children" | "className" | "style"> & {
        isKeyboardDismissDisabled?: boolean;
    };
}

/**
 * A pane beside the content of the nearest `PanePortal`, or, when `fullPage`,
 * a React Aria dialog over the window. Only the animation and the structure
 * are provided; the app owns the look, the scrolling and what opens it.
 *
 * Provides the `title` slot of `Heading` and the `close` slot of `Button` in
 * both modes. Beside the content it is not modal: it closes with the close
 * button, or with Escape while focus is inside it (an overlay inside, such as
 * a menu, handles Escape first). Changing `fullPage` while open remounts the
 * children, so state that must survive belongs to the app.
 */
export function Pane({ fullPage, dialogProps, ...props }: PaneProps) {
    if (fullPage) {
        return <FullPagePane dialogProps={dialogProps} {...props} />;
    }
    return <SidePane {...props} />;
}

type SideProps = Omit<PaneProps, "fullPage" | "dialogProps">;

function SidePane({
    isOpen,
    onOpenChange,
    size = "default",
    ref,
    className,
    children,
    onKeyDown,
    ...rest
}: SideProps) {
    const { slot } = usePanePortal();
    const nodeRef = useRef<HTMLElement | null>(null);
    const titleId = useId();

    const setRefs = useCallback(
        (node: HTMLElement | null) => {
            nodeRef.current = node;
            if (typeof ref === "function") ref(node);
            else if (ref) ref.current = node;
        },
        [ref]
    );

    const contexts = useMemo(
        () => ({
            heading: {
                slots: { [DEFAULT_SLOT]: {}, title: { id: titleId } },
            },
            button: {
                slots: {
                    [DEFAULT_SLOT]: {},
                    close: { onPress: () => onOpenChange(false) },
                },
            },
        }),
        [titleId, onOpenChange]
    );

    if (!slot) return null;

    return createPortal(
        <Transition
            nodeRef={nodeRef}
            in={isOpen}
            appear
            mountOnEnter
            unmountOnExit
            // Waits for whatever CSS transitions run, which is none with
            // reduced motion.
            addEndListener={(done: () => void) => {
                void Promise.allSettled(
                    (nodeRef.current?.getAnimations() ?? []).map(
                        (animation) => animation.finished
                    )
                ).then(done);
            }}
            // Applies the starting styles before they transition.
            onEnter={() => void nodeRef.current?.offsetWidth}
        >
            {(state) => (
                // The scope holds the pane itself, which takes the focus when it
                // opens, so closing restores focus to what opened it.
                <FocusScope restoreFocus>
                    <section
                        aria-labelledby={
                            rest["aria-label"] ? undefined : titleId
                        }
                        tabIndex={-1}
                        {...rest}
                        onKeyDown={(event) => {
                            onKeyDown?.(event);
                            if (
                                event.key === "Escape" &&
                                !event.defaultPrevented
                            ) {
                                onOpenChange(false);
                            }
                        }}
                        ref={setRefs}
                        className={clsx(styles["pane"], className)}
                        data-state={state}
                        data-size={size}
                    >
                        <FocusOnOpen nodeRef={nodeRef} />
                        <HeadingContext value={contexts.heading}>
                            <ButtonContext value={contexts.button}>
                                {children}
                            </ButtonContext>
                        </HeadingContext>
                    </section>
                </FocusScope>
            )}
        </Transition>,
        slot
    );
}

/** Moves focus to the pane when it opens, so its name is announced. */
function FocusOnOpen({
    nodeRef,
}: {
    nodeRef: { current: HTMLElement | null };
}) {
    useEffect(() => {
        nodeRef.current?.focus({ preventScroll: true });
    }, [nodeRef]);
    return null;
}

function FullPagePane({
    isOpen,
    onOpenChange,
    // Not used for a dialog.
    size: _size,
    ref,
    dialogProps,
    children,
    ...rest
}: SideProps & Pick<PaneProps, "dialogProps">) {
    const { isKeyboardDismissDisabled, ...dialog } = dialogProps ?? {};

    return (
        <ModalOverlay
            className={clsx(styles["overlay"])}
            isOpen={isOpen}
            onOpenChange={onOpenChange}
            isKeyboardDismissDisabled={isKeyboardDismissDisabled}
        >
            <Modal className={clsx(styles["modal"])}>
                <Dialog {...rest} {...dialog} ref={ref}>
                    {children}
                </Dialog>
            </Modal>
        </ModalOverlay>
    );
}
