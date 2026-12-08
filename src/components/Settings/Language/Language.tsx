import {
    Select,
    SelectItem,
    SelectList,
    SelectPopover,
    SelectTrigger,
} from "@adgytec/adgytec-web-ui-components";
import clsx from "clsx";
import { useTranslation } from "react-i18next";
import { useTSettings } from "@/hooks/translations";
import { isValidLanguageKey, supportedLanguages } from "@/i18n/languages";
import styles from "./language.module.css";

/**
 * Language selector panel allowing users to switch the active `i18next` locale.
 */
export const Language = () => {
    const { i18n } = useTranslation();
    const { t } = useTSettings();

    return (
        <div className={clsx(styles["language"])}>
            <p>{t("language.description")}</p>

            <Select
                aria-label={t("language.heading")}
                selectionMode="single"
                allowsEmptyCollection={false}
                shouldCloseOnSelect={false}
                value={i18n.resolvedLanguage}
                onChange={(key) => {
                    if (!key || !isValidLanguageKey(key)) return;

                    i18n.changeLanguage(key);
                }}
            >
                <SelectTrigger />

                <SelectPopover>
                    <SelectList
                        items={supportedLanguages}
                        dependencies={[i18n.resolvedLanguage, t]}
                    >
                        {(lang) => (
                            <SelectItem
                                id={lang.key}
                                label={t(`language.selection.${lang.key}`)}
                            />
                        )}
                    </SelectList>
                </SelectPopover>
            </Select>
        </div>
    );
};
