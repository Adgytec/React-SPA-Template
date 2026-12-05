/**
 * Supported application locales along with their default fallback region codes.
 */
export const supportedLanguages = [
    {
        key: "en",
        defaultRegion: "GB",
    },
    {
        key: "fr",
        defaultRegion: "FR",
    },
] as const;

/**
 * Union of supported BCP 47 base language keys.
 */
export type SupportedLanguage = (typeof supportedLanguages)[number]["key"];

/**
 * Readonly list of supported language keys derived from {@link supportedLanguages}.
 */
export const supportedLanguageKeys = supportedLanguages.map(
    (language) => language.key
) as readonly SupportedLanguage[];

/**
 * Default fallback language key used when no supported locale is detected.
 */
export const defaultLanguage: SupportedLanguage = "fr";

/**
 * Type guard verifying whether an unknown value is a supported language key.
 *
 * @param language - Candidate language identifier to validate.
 * @returns `true` if `language` is in {@link supportedLanguageKeys}.
 */
export function isValidLanguageKey(
    language: unknown
): language is SupportedLanguage {
    return (
        typeof language === "string" &&
        supportedLanguageKeys.includes(language as SupportedLanguage)
    );
}
