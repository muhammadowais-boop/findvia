/**
 * Gallery frames for a listing. The dataset holds one verified photo per home, so the gallery shows
 * that photo in full plus three detail framings of the same image — never another building.
 */
export const FRAMES = [
  { scale: 1, x: 0, y: 0, label: "Full view" },
  { scale: 1.7, x: 0.2, y: -0.12, label: "Detail" },
  { scale: 1.7, x: -0.22, y: 0.08, label: "Detail" },
  { scale: 1.5, x: 0, y: -0.2, label: "Detail" },
];

/** Transform for a frame inside a box of width w and height h. */
export const frameTransform = (i: number, w: number, h: number) => {
  const f = FRAMES[i];
  return [{ scale: f.scale }, { translateX: f.x * w * 0.5 }, { translateY: f.y * h * 0.5 }];
};
