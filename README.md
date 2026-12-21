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

## Side pane

`src/components/Pane` and `src/components/PaneFrame` hold a side pane that is opened by the application's own state, normally a search param, like a dialog is. Only one pane is open at a time. The code is the same in every app apart from `"use client"` in Next.js; opening is the app's concern, so no router code is included. The pane is beside the page when its content area is at least 840px wide, otherwise a full-page React Aria dialog.

- `PanePortal` wraps the page content in the app's layout. It measures the content area and gives the pane its place. Panes must be rendered inside it.
- `Pane` is the generic part: animation, the dialog when full page, and the `title` and `close` slots (`<Heading slot="title">`, `<Button slot="close">`). It has no design of its own.
- `PaneHost` and `SidePane` (`PaneFrame`) are the application's design: a Material 3 standard side sheet or a full page with an app bar. Change them for the app; they are not a library.
- Values are `undefined` while the pane is closed. `PaneHost` keeps the last value while the pane animates out and fades the content when the value changes while it stays open.

```tsx
// In the page that has the pane. `pane` comes from the app's search params.
<PaneHost value={pane} onClose={clearPane}>
    {(pane) => <NewItemPane {...pane} />}
</PaneHost>

// In NewItemPane. `useClosePane()` closes it, for example after saving.
<SidePane title={t("new.title")} closeLabel={t("close")}>
    {content}
</SidePane>
```

Open it with a link to the page that changes the search (`search={(previous) => ({ ...previous, pane: "new" })}`) and close it by clearing the param (`navigate({ to: ".", search: (previous) => ({ ...previous, pane: undefined }), replace: true })`). Add `pane` to the route's `validateSearch`. If TypeScript rejects `previous` because of other routes' search, give the link a `from`.
