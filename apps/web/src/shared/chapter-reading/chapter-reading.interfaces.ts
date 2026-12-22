export interface ISectionHeading {
  id: string;
  getBoundingClientRect: () => { top: number };
}

export interface ISectionDocument {
  defaultView: { innerHeight: number } | null;
  querySelectorAll: (selector: string) => Iterable<ISectionHeading>;
}
