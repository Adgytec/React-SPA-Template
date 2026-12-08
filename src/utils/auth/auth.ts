import {
    signInWithRedirect as amplifySignInWithRedirect,
    type FetchAuthSessionOptions,
    fetchAuthSession,
    type SignInWithRedirectInput,
    type SignOutInput,
    signOut,
} from "aws-amplify/auth";
import i18n from "@/i18n/i18n";

/**
 * Initiates the Cognito Managed Login OAuth redirect sign-in flow,
 * defaulting `options.lang` to the active `i18next` language.
 *
 * @param input - Optional Amplify `signInWithRedirect` parameters.
 */
export async function signInWithRedirect(
    input?: SignInWithRedirectInput
): Promise<void> {
    const lang = input?.options?.lang ?? i18n.resolvedLanguage ?? i18n.language;

    await amplifySignInWithRedirect({
        ...input,
        options: {
            ...input?.options,
            lang,
        },
    });
}

/**
 * Signs out the current user and triggers the Cognito OAuth logout redirect.
 *
 * @param input - Optional Amplify `signOut` parameters (such as `global` or `oauth.redirectUrl`).
 */
export async function signOutWithRedirect(input?: SignOutInput): Promise<void> {
    await signOut(input);
}

async function getSessionToken(
    tokenKey: "idToken" | "accessToken",
    options?: FetchAuthSessionOptions
): Promise<string | undefined> {
    const session = await fetchAuthSession(options);
    return session.tokens?.[tokenKey]?.toString();
}

/**
 * Fetches the current Cognito ID token as a raw JWT string.
 *
 * @param options - Optional Amplify `fetchAuthSession` options (such as `forceRefresh`).
 * @returns The serialized ID token string, or `undefined` when unauthenticated or unavailable.
 */
export function getIdToken(
    options?: FetchAuthSessionOptions
): Promise<string | undefined> {
    return getSessionToken("idToken", options);
}

/**
 * Fetches the current Cognito access token as a raw JWT string.
 *
 * @param options - Optional Amplify `fetchAuthSession` options (such as `forceRefresh`).
 * @returns The serialized access token string, or `undefined` when unauthenticated or unavailable.
 */
export function getAccessToken(
    options?: FetchAuthSessionOptions
): Promise<string | undefined> {
    return getSessionToken("accessToken", options);
}
