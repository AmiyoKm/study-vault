import type { ReactNode } from "react";
import type { ExtraProps } from "streamdown";

import type { IVideoTarget } from "@/shared/video/video.interfaces.ts";

export interface IChatLinkProps extends ExtraProps {
  href?: string | undefined;
  children?: ReactNode;
}

export interface IItemLink {
  params: { slug: string };
  search: IVideoTarget;
  hash: string;
}
