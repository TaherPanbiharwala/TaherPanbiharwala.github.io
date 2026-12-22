/** Geometry of the dot chart in the Deepfake page's results chapter, shared by the component and its slider script. */
export const COLS = 55;
export const ROWS = 40;
/** SVG units per dot, gap included. */
export const CELL = 10;

/** SVG path covering the dots from index `from` up to, not including, `to`, counted row by row from the top left. */
export function region(from: number, to: number): string {
  if (to <= from) return '';
  const box = (col: number, row: number, w: number, h: number): string =>
    w > 0 && h > 0 ? `M${col * CELL} ${row * CELL}h${w * CELL}v${h * CELL}h${-w * CELL}z` : '';
  const [firstRow, firstCol] = [Math.floor(from / COLS), from % COLS];
  const [lastRow, lastCol] = [Math.floor(to / COLS), to % COLS];
  if (firstRow === lastRow) return box(firstCol, firstRow, lastCol - firstCol, 1);
  return (
    box(firstCol, firstRow, COLS - firstCol, 1) +
    box(0, firstRow + 1, COLS, lastRow - firstRow - 1) +
    box(0, lastRow, lastCol, 1)
  );
}
