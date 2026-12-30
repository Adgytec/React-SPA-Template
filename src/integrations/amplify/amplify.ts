import { configureAPI, configureAuth } from "@adgytec/adgytec-web-kit/auth";
import { env } from "@/env";
import i18n from "@/i18n/i18n";

configureAPI({ endpoint: env.VITE_ADGYTEC_FLOW_ENDPOINT });

configureAuth({
    userPoolId: env.VITE_COGNITO_USER_POOL_ID,
    userPoolClientId: env.VITE_COGNITO_USER_POOL_CLIENT_ID,
    domain: env.VITE_COGNITO_DOMAIN,
    redirectSignIn: env.VITE_COGNITO_REDIRECT_SIGN_IN,
    redirectSignOut: env.VITE_COGNITO_REDIRECT_SIGN_OUT,
    getLanguage: () => i18n.resolvedLanguage ?? i18n.language,
});
