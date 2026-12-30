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

## Shared parts

`@adgytec/adgytec-web-kit` has what Adgytec apps share: signing in, requests to the API, forms and errors, uploads, panes, settings, and also the scaffold, sign-in page, lists and breadcrumbs that this template does not use yet. Look there before writing a new one. `src/integrations/amplify` sets it up.

Its components take their texts as `labels`. The components in `src/components` with the same names, such as `SidePane` and `Settings`, add the translated ones, so import those where they exist.

## Side pane

A side pane is opened by the application's own state, normally a search param, like a dialog is. Only one pane is open at a time. It is beside the page when its content area is at least 840px wide, otherwise a full page.

- `PanePortal` wraps the page content in the app's layout, and panes must be rendered inside it. The kit's `Scaffold` already has one.
- Values are `undefined` while the pane is closed. `PaneHost` keeps the last value while the pane animates out.

```tsx
// In the page that has the pane. `pane` comes from the app's search params.
<PaneHost value={pane} onClose={clearPane}>
    {(pane) => <NewItemPane {...pane} />}
</PaneHost>

// In NewItemPane. `useClosePane()` closes it, for example after saving.
<SidePane title={t("new.title")}>{content}</SidePane>
```

Open it with a link to the page that changes the search (`search={(previous) => ({ ...previous, pane: "new" })}`) and close it by clearing the param (`navigate({ to: ".", search: (previous) => ({ ...previous, pane: undefined }), replace: true })`). Add `pane` to the route's `validateSearch`. If TypeScript rejects `previous` because of other routes' search, give the link a `from`.
