export interface ICoverShape {
  x: number;
  y: number;
  width: number;
  height: number;
  radius: number;
  opacity: number;
}

export interface ICoverGrid {
  columns: number;
  rows: number;
  left: number;
  top: number;
  stepX: number;
  stepY: number;
  width: number;
  height: number;
  radius: number;
}

export interface ISpread {
  min: number;
  span: number;
}

export interface ILogRow {
  written: number;
  offset: number;
}
