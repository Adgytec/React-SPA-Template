import "aws-amplify/auth/enable-oauth-listener";
import { Amplify, createConfigurationBuilder } from "aws-amplify";
import { env } from "@/env";

const config = createConfigurationBuilder()
    .auth({
        Cognito: {
            userPoolId: env.VITE_COGNITO_USER_POOL_ID,
            userPoolClientId: env.VITE_COGNITO_USER_POOL_CLIENT_ID,
            loginWith: {
                oauth: {
                    domain: env.VITE_COGNITO_DOMAIN,
                    scopes: ["openid", "email"],
                    redirectSignIn: [env.VITE_COGNITO_REDIRECT_SIGN_IN],
                    redirectSignOut: [env.VITE_COGNITO_REDIRECT_SIGN_OUT],
                    responseType: "code",
                },
            },
        },
    })
    .build();

Amplify.configure(config);
