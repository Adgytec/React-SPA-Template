import { createFormatters } from "@adgytec/adgytec-web-utils";
import { defaultLanguage, supportedLanguages } from "./languages";

/** The formatters of the app, for its languages. */
export const { number, currency, datetime, fileSize, qualifiedLngFor } =
    createFormatters({ languages: supportedLanguages, defaultLanguage });
