import {
    ModalOverlay,
    SideSheet,
    SideSheetModal,
    Tab,
    TabList,
    TabPanel,
    TabPanels,
    Tabs,
} from "@adgytec/adgytec-web-ui-components";
import { Languages, SwatchBook } from "lucide-react";
import { useMemo } from "react";
import { DialogTrigger } from "react-aria-components";
import { useTSettings } from "@/hooks/translations";
import { Language } from "../Language";
import { Theme } from "../Theme";
import type { SettingsProps } from "./types";

/**
 * Settings side sheet dialog containing tabbed theme and language controls.
 *
 * @param props.children - Trigger element wrapped by React Aria `DialogTrigger`.
 */
export const Settings: React.FC<SettingsProps> = ({ children }) => {
    const { t: tSettings } = useTSettings();
    const ids = useMemo(() => {
        return {
            theme: "theme",
            language: "language",
        };
    }, []);

    return (
        <DialogTrigger>
            {children}
            <ModalOverlay isDismissable>
                <SideSheetModal alignment="end" layout="detached">
                    <SideSheet headline={tSettings("heading")}>
                        <Tabs>
                            <TabList
                                aria-label={tSettings("heading")}
                                style={{
                                    scrollbarWidth: "none",
                                }}
                            >
                                <Tab
                                    id={ids.theme}
                                    label={tSettings("theme.heading")}
                                    icon={SwatchBook}
                                />

                                <Tab
                                    id={ids.language}
                                    label={tSettings("language.heading")}
                                    icon={Languages}
                                />
                            </TabList>

                            <TabPanels>
                                <TabPanel id={ids.theme}>
                                    <Theme />
                                </TabPanel>

                                <TabPanel id={ids.language}>
                                    <Language />
                                </TabPanel>
                            </TabPanels>
                        </Tabs>
                    </SideSheet>
                </SideSheetModal>
            </ModalOverlay>
        </DialogTrigger>
    );
};
