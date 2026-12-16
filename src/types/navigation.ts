import type { ReactNode } from "react";

export type NavItem = {
  name: string;
  key?: string;
  icon: ReactNode;
  path?: string;
  new?: boolean;
  target?: string;
  subItems?: {
    name: string;
    key?: string;
    path: string;
    pro?: boolean;
    new?: boolean;
    target?: string;
  }[];
};
