/**
 * Whether a paper's figure is ink on light paper. Those are shown inverted on the dark page; photos, screenshots and
 * figures on a dark ground stay as they are. Decided from the picture's own pixels, scaled down to SIDE x SIDE.
 */
const SIDE = 96;
const isWhite = (d: Uint8ClampedArray, i: number) => d[i] > 200 && d[i + 1] > 200 && d[i + 2] > 200;

/** `rgba` is a square picture drawn over white, so transparent parts count as paper. */
export function isPaperFigure(rgba: Uint8ClampedArray): boolean {
  const side = Math.sqrt(rgba.length / 4);
  let edge = 0, edgeWhite = 0, white = 0;
  for (let y = 0; y < side; y++)
    for (let x = 0; x < side; x++) {
      const w = isWhite(rgba, (y * side + x) * 4);
      if (w) white++;
      if (x === 0 || y === 0 || x === side - 1 || y === side - 1) {
        edge++;
        if (w) edgeWhite++;
      }
    }
  // Over the 113 figures of the stored summaries: 57% white and more on paper, 51% and less for photos and artwork.
  return edgeWhite >= edge * 0.5 && white >= side * side * 0.54;
}

/** Reads a loaded picture; false when its pixels cannot be read. */
export function onPaper(img: HTMLImageElement): boolean {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIDE;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx || !img.naturalWidth) return false;
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, SIDE, SIDE);
  // Averages the pixels; the default scaling picks single ones and gives a different answer from canvas to canvas.
  ctx.imageSmoothingQuality = 'high';
  try {
    ctx.drawImage(img, 0, 0, SIDE, SIDE);
    return isPaperFigure(ctx.getImageData(0, 0, SIDE, SIDE).data);
  } catch {
    return false;
  }
}
