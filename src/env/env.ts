import z from "zod";

const EnvSchema = z.object({
    VITE_ADGYTEC_FLOW_ENDPOINT: z.url(),
    VITE_CLIENT_ID: z.uuid(),
    VITE_TRANSLATION_CDN: z.url(),
    VITE_TRANSLATION_TYPES: z.url(),
});

/**
 * Validated runtime environment variables parsed from `import.meta.env`.
 * Throws at startup if any required variable is missing or malformed.
 */
export const env = EnvSchema.parse(import.meta.env);
