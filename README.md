# React SPA Setup

Requires these env variable setup

API endpoint

- VITE_ADGYTEC_FLOW_ENDPOINT

Dev server tls config

- VITE_HOST
- VITE_PORT
- VITE_DEV_TLS
- VITE_TLS_KEY
- VITE_TLS_CERT

Translations CDN config

- VITE_TRANSLATION_CDN=https://cdn.jsdelivr.net/gh/Adgytec/translations@main/src/{{lng}}/{{ns}}.json
- VITE_TRANSLATION_TYPES=https://cdn.jsdelivr.net/gh/Adgytec/translations@main/types/i18n.d.ts

Amplify auth config

- VITE_COGNITO_USER_POOL_ID
- VITE_COGNITO_USER_POOL_CLIENT_ID
- VITE_COGNITO_DOMAIN
- VITE_COGNITO_REDIRECT_SIGN_IN
- VITE_COGNITO_REDIRECT_SIGN_OUT
