import {
    COLOR_ADGYTEC_BLUE,
    LoadingIndicator,
    SnackbarRegion,
    ThemeProvider,
    typography,
} from "@adgytec/adgytec-web-ui-components";
import clsx from "clsx";
import { type ReactNode, Suspense, useEffect } from "react";
import { AriaI18nBridge } from "./AriaI18nBridge";
import styles from "./applicationProvider.module.css";

/**
 * Root application provider configuring snackbars, Material 3 theming,
 * body typography, Suspense loading indicator, and React Aria locale context.
 *
 * @param props.children - Application content rendered inside the providers.
 */
export const ApplicationProvider: React.FC<{ children?: ReactNode }> = ({
    children,
}) => {
    useEffect(() => {
        document.body.classList.add(clsx(typography.bodyLarge));

        return () => {
            document.body.classList.remove(clsx(typography.bodyLarge));
        };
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
                    <AriaI18nBridge>{children}</AriaI18nBridge>
                </Suspense>
            </ThemeProvider>
        </SnackbarRegion>
    );
};
