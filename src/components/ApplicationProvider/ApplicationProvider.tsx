import {
    COLOR_ADGYTEC_BLUE,
    LoadingIndicator,
    SnackbarRegion,
    ThemeProvider,
    typography,
} from "@adgytec/adgytec-web-ui-components";
import { useQueryClient } from "@tanstack/react-query";
import { Hub } from "aws-amplify/utils";
import clsx from "clsx";
import { type ReactNode, Suspense, useCallback, useEffect } from "react";
import { RouterProvider } from "react-aria-components";
import { router } from "@/integrations/tanstack-router/router";
import { AriaI18nBridge } from "./AriaI18nBridge";
import styles from "./applicationProvider.module.css";

/**
 * Root application provider configuring snackbars, Material 3 theming,
 * body typography, Amplify auth Hub listener, Suspense loading indicator,
 * and React Aria locale context.
 *
 * @param props.children - Application content rendered inside the providers.
 */
export const ApplicationProvider: React.FC<{ children?: ReactNode }> = ({
    children,
}) => {
    const queryClient = useQueryClient();

    useEffect(() => {
        document.body.classList.add(clsx(typography.bodyLarge));

        return () => {
            document.body.classList.remove(clsx(typography.bodyLarge));
        };
    }, []);

    useEffect(() => {
        const stopListening = Hub.listen("auth", ({ payload }) => {
            switch (payload.event) {
                case "signedIn":
                case "signedOut":
                    queryClient.clear();
                    void router.invalidate();
                    break;
                case "signInWithRedirect":
                case "signInWithRedirect_failure":
                case "tokenRefresh":
                case "tokenRefresh_failure":
                case "customOAuthState":
                    break;
            }
        });

        return () => {
            stopListening();
        };
    }, [queryClient]);

    // React Aria interactive collection items (e.g. ListBoxItem) strip DOM onClick handlers
    // and delegate link navigation through React Aria's RouterContext instead.
    const handleAriaNavigate = useCallback((href: string) => {
        void router.navigate({ href });
    }, []);

    return (
        <SnackbarRegion>
            <ThemeProvider
                themeOptions={{
                    defaultSourceColor: COLOR_ADGYTEC_BLUE,
                }}
            >
                <Suspense
                    fallback={
                        <div className={clsx(styles["loading-fallback"])}>
                            <LoadingIndicator containment="contained" />
                        </div>
                    }
                >
                    <RouterProvider navigate={handleAriaNavigate}>
                        <AriaI18nBridge>{children}</AriaI18nBridge>
                    </RouterProvider>
                </Suspense>
            </ThemeProvider>
        </SnackbarRegion>
    );
};
