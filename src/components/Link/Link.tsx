import {
    ListItem,
    LinkButton as M3LinkButton,
    LinkIconButton as M3LinkIconButton,
    NavigationLink as M3NavigationLink,
    MenuItem,
    SelectItem,
} from "@adgytec/adgytec-web-ui-components";
import { createLink } from "@tanstack/react-router";
import { Link as AriaLink } from "react-aria-components";

/** TanStack Router-integrated React Aria `Link`. */
export const Link = createLink(AriaLink);
/** TanStack Router-integrated M3 `MenuItem` link. */
export const MenuItemLink = createLink(MenuItem);
/** TanStack Router-integrated M3 `SelectItem` link. */
export const SelectItemLink = createLink(SelectItem);
/** TanStack Router-integrated M3 `ListItem` link. */
export const ListItemLink = createLink(ListItem);
/** TanStack Router-integrated M3 `NavigationLink`. */
export const NavigationLink = createLink(M3NavigationLink);
/** TanStack Router-integrated M3 `LinkButton`. */
export const LinkButton = createLink(M3LinkButton);
/** TanStack Router-integrated M3 `LinkIconButton`. */
export const LinkIconButton = createLink(M3LinkIconButton);
