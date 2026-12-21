import { createContext, use } from "react";

export const PaneHostContext = createContext<{ close: () => void }>({
    close: () => undefined,
});

/** Closes the pane the caller is in, by clearing what opens it. */
export function useClosePane() {
    return use(PaneHostContext).close;
}
