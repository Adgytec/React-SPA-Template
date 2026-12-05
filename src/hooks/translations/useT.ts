import { useTranslation } from "react-i18next";

/**
 * Translation hook scoped to the `common/settings` namespace.
 */
export const useTSettings = () => useTranslation("common/settings");

/**
 * Translation hook scoped to the `common/errors/base` namespace.
 */
export const useTCommonErrors = () => useTranslation("common/errors/base");

/**
 * Translation hook scoped to the `common/errors/forms` namespace.
 */
export const useTFormErrors = () => useTranslation("common/errors/forms");
