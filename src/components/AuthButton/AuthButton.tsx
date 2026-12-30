import {
    getIdToken,
    signInWithRedirect,
    signOutWithRedirect,
} from "@adgytec/adgytec-web-kit/auth";
import { handleErrors } from "@adgytec/adgytec-web-kit/forms";
import {
    Button,
    type ButtonProps,
    useSnackbarQueue,
} from "@adgytec/adgytec-web-ui-components";
import { AuthError } from "aws-amplify/auth";
import { useState } from "react";
import { useCopyToClipboard } from "usehooks-ts";

type AsyncAuthButtonProps = Omit<ButtonProps, "isPending" | "onPress"> & {
    action: () => Promise<void>;
    snackbarQueue?: ReturnType<typeof useSnackbarQueue>;
};

function AsyncAuthButton({
    action,
    color = "filled",
    children,
    snackbarQueue: externalSnackbarQueue,
    ...props
}: AsyncAuthButtonProps) {
    const [isPending, setIsPending] = useState(false);
    const defaultSnackbarQueue = useSnackbarQueue();
    const snackbarQueue = externalSnackbarQueue ?? defaultSnackbarQueue;

    const handlePress = async () => {
        setIsPending(true);
        try {
            await action();
        } catch (error) {
            if (error instanceof AuthError) {
                snackbarQueue.add({
                    supportingText: error.message,
                });
                return;
            }

            handleErrors(error, { snackbarQueue });
        } finally {
            setIsPending(false);
        }
    };

    return (
        <Button
            {...props}
            color={color}
            isPending={isPending}
            onPress={handlePress}
        >
            {children}
        </Button>
    );
}

/**
 * Button triggering the Cognito Managed Login redirect sign-in flow.
 */
export function SignInButton({
    children = "Sign In",
    ...props
}: Omit<ButtonProps, "isPending" | "onPress">) {
    return (
        <AsyncAuthButton {...props} action={() => signInWithRedirect()}>
            {children}
        </AsyncAuthButton>
    );
}

/**
 * Button triggering the Cognito OAuth redirect sign-out flow.
 */
export function SignOutButton({
    children = "Sign Out",
    color = "outlined",
    ...props
}: Omit<ButtonProps, "isPending" | "onPress">) {
    return (
        <AsyncAuthButton
            {...props}
            color={color}
            action={() => signOutWithRedirect()}
        >
            {children}
        </AsyncAuthButton>
    );
}

/**
 * Button fetching the current Cognito ID token and copying it to the clipboard.
 */
export function CopyIdTokenButton({
    children = "Copy ID Token",
    color = "tonal",
    ...props
}: Omit<ButtonProps, "isPending" | "onPress">) {
    const [, copyToClipboard] = useCopyToClipboard();
    const snackbarQueue = useSnackbarQueue();

    const handleCopyIdToken = async () => {
        const idToken = await getIdToken();
        if (!idToken) {
            snackbarQueue.add({
                supportingText: "No ID token available.",
            });
            return;
        }

        const copied = await copyToClipboard(idToken);
        snackbarQueue.add({
            supportingText: copied
                ? "ID token copied."
                : "Failed to copy ID token.",
        });
    };

    return (
        <AsyncAuthButton
            {...props}
            color={color}
            snackbarQueue={snackbarQueue}
            action={handleCopyIdToken}
        >
            {children}
        </AsyncAuthButton>
    );
}
