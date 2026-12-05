import {
    COLOR_ADGYTEC_BLUE,
    COLOR_ADGYTEC_YELLOW,
} from "@adgytec/adgytec-web-ui-components";
import { Variant } from "@material/material-color-utilities";
import type { TernaryDarkMode } from "usehooks-ts";

/**
 * Preset Material 3 seed color swatches offered in theme settings.
 */
export const colors = [
    { label: "Adgytec Yellow", value: COLOR_ADGYTEC_YELLOW },
    { label: "Adgytec Blue", value: COLOR_ADGYTEC_BLUE },

    { label: "Purple", value: "#6750a4" },
    { label: "Indigo", value: "#3949ab" },
    { label: "Royal Blue", value: "#3155a4" },
    { label: "Sky Blue", value: "#0284c7" },
    { label: "Teal", value: "#006a6a" },
    { label: "Emerald", value: "#16845b" },
    { label: "Forest Green", value: "#2e6c31" },
    { label: "Olive", value: "#556500" },
    { label: "Amber", value: "#d97706" },
    { label: "Coral", value: "#e76f51" },
    { label: "Crimson", value: "#ba1a1a" },
    { label: "Rose", value: "#ec4899" },
    { label: "Plum", value: "#713b75" },
    { label: "Slate", value: "#475569" },
];

/**
 * Available Material 3 dynamic color scheme variants mapped to display labels.
 */
export const schemes = [
    { label: "Content", value: Variant.CONTENT },
    { label: "Expressive", value: Variant.EXPRESSIVE },
    { label: "Fidelity", value: Variant.FIDELITY },
    { label: "Fruit salad", value: Variant.FRUIT_SALAD },
    { label: "Monochrome", value: Variant.MONOCHROME },
    { label: "Neutral", value: Variant.NEUTRAL },
    { label: "Rainbow", value: Variant.RAINBOW },
    { label: "Tonal spot", value: Variant.TONAL_SPOT },
    { label: "Vibrant", value: Variant.VIBRANT },
];

/**
 * Supported color mode options (`system`, `light`, `dark`).
 */
export const themes = [
    { label: "System", value: "system" },
    { label: "Light", value: "light" },
    { label: "Dark", value: "dark" },
] satisfies { label: string; value: TernaryDarkMode }[];

/**
 * Type guard verifying whether an unknown value is a Material `Variant` enum value.
 *
 * @param value - Candidate scheme identifier.
 * @returns `true` if `value` is a valid `Variant`.
 */
export const isVariant = (value: unknown): value is Variant =>
    Object.values(Variant).includes(value as Variant);
