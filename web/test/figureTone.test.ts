import { describe, expect, it } from 'vitest';
import { isPaperFigure, onPaper } from '../src/lib/figureTone';

/** A 20 x 20 picture; `ink(x, y)` says where it is dark. */
const picture = (ink: (x: number, y: number) => boolean) => {
  const d = new Uint8ClampedArray(20 * 20 * 4);
  for (let y = 0; y < 20; y++) for (let x = 0; x < 20; x++) d.set(ink(x, y) ? [30, 40, 90, 255] : [255, 255, 255, 255], (y * 20 + x) * 4);
  return d;
};

describe('isPaperFigure', () => {
  it('is true for ink on white, also when text touches one edge', () => {
    expect(isPaperFigure(picture((x, y) => x > 5 && x < 12 && y > 5 && y < 12))).toBe(true);
    expect(isPaperFigure(picture((_, y) => y === 19))).toBe(true);
  });
  it('is false for a photo, a dark ground and artwork that fills a white frame', () => {
    expect(isPaperFigure(picture(() => true))).toBe(false);
    expect(isPaperFigure(picture((x, y) => x === 0 || y === 0 || x === 19 || y === 19))).toBe(false);
    expect(isPaperFigure(picture((x, y) => x > 1 && x < 18 && y > 1 && y < 18))).toBe(false);
  });
});

it('a picture that did not load is not on paper', () => expect(onPaper(new Image())).toBe(false));
