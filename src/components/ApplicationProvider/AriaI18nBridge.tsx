import type { ReactNode } from "react";
import { I18nProvider } from "react-aria-components";
import { useTranslation } from "react-i18next";
import { qualifiedLngFor } from "@/i18n/formatters";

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
    const locale = i18n.resolvedLanguage
        ? qualifiedLngFor(i18n.resolvedLanguage)
        : undefined;

    return <I18nProvider locale={locale}>{children}</I18nProvider>;
};
