// 360° strips: public/images/spin/<id>.webp, 12 frames side by side
// (design/blender/spin.py). Only seeded phones have one.
export const FRAMES = 12;

export const hasSpin = (product) => Boolean(product?.images?.[0]?.url?.startsWith("/images/rooms/"));

export const spinUrl = (id) => `/images/spin/${encodeURIComponent(id)}.webp`;

// Wraps any whole number into 0..FRAMES-1.
export const wrapFrame = (n) => ((n % FRAMES) + FRAMES) % FRAMES;

// CSS background-position for a frame of the strip.
export const framePosition = (frame) => `${(wrapFrame(frame) / (FRAMES - 1)) * 100}% 0`;
