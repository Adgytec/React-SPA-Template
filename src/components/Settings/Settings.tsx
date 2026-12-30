import { SettingsSheet, SettingsTabs } from "@adgytec/adgytec-web-kit/app";
import {
    useLanguageChoice,
    useSettingsLabels,
} from "@adgytec/adgytec-web-kit/i18n";
import type { ReactNode } from "react";
import { supportedLanguageKeys } from "@/i18n/languages";

function SettingsHeadline() {
    return useSettingsLabels().heading ?? "Settings";
}

function AppSettingsTabs() {
    return (
        <SettingsTabs
            labels={useSettingsLabels()}
            language={useLanguageChoice(supportedLanguageKeys)}
        />
    );
}

/** The settings of the app, which `children`, a button, opens. */
export function Settings({ children }: { children: ReactNode }) {
    return (
        <SettingsSheet trigger={children} headline={<SettingsHeadline />}>
            <AppSettingsTabs />
        </SettingsSheet>
    );
}
