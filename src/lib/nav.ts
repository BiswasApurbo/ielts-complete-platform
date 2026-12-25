import type { ModuleId } from "./types";

export interface NavItem {
  href: string;
  label: string;
  module?: ModuleId;
}

export const NAV: NavItem[] = [
  { href: "/", label: "Dashboard" },
  { href: "/plan", label: "Study plan" },
  { href: "/reading", label: "Reading", module: "reading" },
  { href: "/listening", label: "Listening", module: "listening" },
  { href: "/writing", label: "Writing", module: "writing" },
  { href: "/speaking", label: "Speaking", module: "speaking" },
  { href: "/vocabulary", label: "Vocabulary" },
  { href: "/analytics", label: "Progress" },
  { href: "/settings", label: "Settings" },
];
