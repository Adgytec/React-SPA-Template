import {
    COLOR_ADGYTEC_BLUE,
    SnackbarRegion,
    ThemeProvider,
    typography,
} from "@adgytec/adgytec-web-ui-components";
import clsx from "clsx";
import { type ReactNode, useEffect } from "react";
import { I18nProvider } from "react-aria-components";
import { useTranslation } from "react-i18next";

/**
 * Root application provider configuring snackbars, Material 3 theming,
 * body typography, and React Aria locale context.
 *
 * @param props.children - Application content rendered inside the providers.
 */
export const ApplicationProvider: React.FC<{ children?: ReactNode }> = ({
    children,
}) => {
    const { i18n } = useTranslation();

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
                <I18nProvider locale={i18n.resolvedLanguage}>
                    {children}
                </I18nProvider>
            </ThemeProvider>
        </SnackbarRegion>
    );
};
