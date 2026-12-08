import { RouterProvider } from "@tanstack/react-router";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import "aws-amplify/auth/enable-oauth-listener";
import "@/i18n/i18n.ts";
import "@/integrations/amplify/amplify.ts";

// styles
import "@adgytec/adgytec-web-ui-components/styles/core.css";
import "@/styles/main.css";

import { ApplicationProvider } from "./components/ApplicationProvider/ApplicationProvider";
import * as TanStackQueryProvider from "./integrations/tanstack-query/root-provider";
import {
    router,
    TanStackQueryProviderContext,
} from "./integrations/tanstack-router/router";

export { router };

const rootElement = document.getElementById("root");

if (!rootElement) {
    throw new Error("Root element not found");
}

createRoot(rootElement).render(
    <StrictMode>
        <TanStackQueryProvider.Provider {...TanStackQueryProviderContext}>
            <ApplicationProvider>
                <RouterProvider router={router} />
            </ApplicationProvider>
        </TanStackQueryProvider.Provider>
    </StrictMode>
);
