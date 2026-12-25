import type { ModuleId } from "./types";

export interface NavItem {
  href: string;
  label: string;
  module?: ModuleId;
}

export const NAV: NavItem[] = [
  { href: "/", label: "Dashboard" },
  { href: "/settings", label: "Settings" },
];
