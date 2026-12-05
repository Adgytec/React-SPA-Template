import type { ReactNode } from "react";
import { I18nProvider } from "react-aria-components";
import { useTranslation } from "react-i18next";

/**
 * Bridges the active `i18next` locale into React Aria's `I18nProvider`.
 * Rendered inside a `<Suspense>` boundary since `useTranslation()` suspends
 * while the initial translation namespace is loading.
 *
 * @param props.children - Descendant React nodes receiving the resolved locale.
 */
export const AriaI18nBridge: React.FC<{ children?: ReactNode }> = ({
    children,
}) => {
    const { i18n } = useTranslation();

    return (
        <I18nProvider locale={i18n.resolvedLanguage}>{children}</I18nProvider>
    );
};
