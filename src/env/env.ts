import z from "zod";

const EnvSchema = z.object({
    VITE_ADGYTEC_FLOW_ENDPOINT: z.url(),
    VITE_CLIENT_ID: z.uuid(),
    VITE_TRANSLATION_CDN: z.url(),
    VITE_TRANSLATION_TYPES: z.url(),
    VITE_COGNITO_USER_POOL_ID: z.string().min(1),
    VITE_COGNITO_USER_POOL_CLIENT_ID: z.string().min(1),
    VITE_COGNITO_DOMAIN: z
        .string()
        .min(1)
        .refine((domain) => !/^https?:\/\//i.test(domain), {
            message: "VITE_COGNITO_DOMAIN must be a hostname without protocol.",
        }),
    VITE_COGNITO_REDIRECT_SIGN_IN: z.url(),
    VITE_COGNITO_REDIRECT_SIGN_OUT: z.url(),
});

/**
 * Validated runtime environment variables parsed from `import.meta.env`.
 * Throws at startup if any required variable is missing or malformed.
 */
export const env = EnvSchema.parse(import.meta.env);
