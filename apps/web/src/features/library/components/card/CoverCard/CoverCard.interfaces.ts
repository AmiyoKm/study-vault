import type { ReactNode } from "react";

import type { IVideoTarget } from "@/shared/video/video.interfaces.ts";

export interface ICoverCardProps {
  slug: string;
  target?: IVideoTarget;
  topic: string;
  seed: string;
  title: string;
  note: string;
  badge?: ReactNode;
  children?: ReactNode;
}
