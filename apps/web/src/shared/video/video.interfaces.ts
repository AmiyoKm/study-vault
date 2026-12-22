export interface IVideoTarget {
  video?: string | undefined;
  time?: number | undefined;
}

export interface IVideoProgress {
  fileName: string;
  resumeSeconds: number;
  durationSeconds: number;
}
