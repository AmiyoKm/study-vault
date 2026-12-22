import type { ReactNode } from "react";

export interface IAppPageProps {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}
