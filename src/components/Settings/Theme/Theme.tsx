import {
    CenteredSlider,
    ColorField,
    ColorSwatch,
    ColorSwatchPicker,
    ColorSwatchPickerItem,
    ConnectedButton,
    ConnectedButtonGroup,
    FieldNode,
    Select,
    SelectItem,
    SelectList,
    SelectPopover,
    SelectTrigger,
    typography,
    useTheme,
} from "@adgytec/adgytec-web-ui-components";
import clsx from "clsx";
import { Heading as AriaHeading, ColorPicker } from "react-aria-components";
import type { TernaryDarkMode } from "usehooks-ts";
import { useTSettings } from "@/hooks/translations";
import { colors, isVariant, schemes, themes } from "./theme";
import styles from "./theme.module.css";

const Heading: React.FC<React.ComponentPropsWithRef<typeof AriaHeading>> = ({
    level = 3,
    className,
    ...props
}) => {
    return (
        <AriaHeading
            {...props}
            level={level}
            className={clsx(typography.titleMedium, className)}
        />
    );
};

/**
 * Theme customization panel exposing mode, Material 3 scheme variant, source color,
 * and contrast level controls via `useTheme`.
 */
export const Theme = () => {
    const {
        sourceColor: { setValue: setColor, value: color },
        contrast: { setValue: setContrast, value: contrast },
        scheme: { setValue: setVariant, value: variant },
        ternaryDarkMode: { ternaryDarkMode, setTernaryDarkMode },
    } = useTheme();
    const { t } = useTSettings();

    return (
        <div className={clsx(styles["theme"])}>
            <p>{t("theme.description")}</p>

            <div className={clsx(styles["theme-item"])}>
                <Heading>{t("theme.mode.heading")}</Heading>

                <ConnectedButtonGroup
                    aria-label={t("theme.mode.heading")}
                    selectionMode="single"
                    color="tonal"
                    selectedKeys={new Set([ternaryDarkMode])}
                    onSelectionChange={(keys) => {
                        if (keys.size > 0) {
                            setTernaryDarkMode([...keys][0] as TernaryDarkMode);
                        }
                    }}
                >
                    {themes.map((theme) => (
                        <ConnectedButton key={theme.value} id={theme.value}>
                            {t(`theme.mode.${theme.value}`)}
                        </ConnectedButton>
                    ))}
                </ConnectedButtonGroup>
            </div>

            <div className={clsx(styles["theme-item"])}>
                <Heading>{t("theme.variant")}</Heading>

                <Select
                    aria-label={t("theme.variant")}
                    shouldCloseOnSelect={false}
                    value={variant}
                    onChange={(key) => {
                        if (key === null || !isVariant(key)) return;
                        setVariant(key);
                    }}
                >
                    <SelectTrigger variant="outlined" />
                    <SelectPopover>
                        <SelectList items={schemes}>
                            {(scheme) => (
                                <SelectItem
                                    key={scheme.value}
                                    id={scheme.value}
                                    label={scheme.label}
                                />
                            )}
                        </SelectList>
                    </SelectPopover>
                </Select>
            </div>

            <div className={clsx(styles["theme-item"])}>
                <Heading>{t("theme.colors")}</Heading>

                <ColorPicker
                    value={color}
                    onChange={(newColor) => setColor(newColor.toString("hex"))}
                >
                    <ColorSwatchPicker
                        size="medium"
                        shape="round"
                        aria-label="Theme source color"
                        style={{ flexWrap: "wrap", justifyContent: "center" }}
                    >
                        {colors.map((c) => (
                            <ColorSwatchPickerItem
                                key={c.value}
                                color={c.value}
                                aria-label={c.label}
                            >
                                <ColorSwatch />
                            </ColorSwatchPickerItem>
                        ))}
                    </ColorSwatchPicker>

                    <ColorField
                        variant="outlined"
                        aria-label={t("theme.customColor")}
                        leading={
                            <FieldNode>
                                <ColorSwatch shape="square" />
                            </FieldNode>
                        }
                    />
                </ColorPicker>
            </div>

            <div className={clsx(styles["theme-item"])}>
                <Heading>{t("theme.contrast")}</Heading>

                <CenteredSlider
                    aria-label={t("theme.contrast")}
                    value={contrast}
                    onChange={setContrast}
                    minValue={-1}
                    maxValue={1}
                    step={0.5}
                    size="extra-small"
                    showInBetweenSteps
                />
            </div>
        </div>
    );
};
