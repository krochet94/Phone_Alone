// Each phone is shown in its own coloured "room" (renders in public/images/rooms,
// made by design/blender). Products added in the admin have no room colours and
// get the neutral default.
const DEFAULT_ROOM = { wall: "#3A3052", floor: "#211A33" };
const INK = "#211A33";

const channel = (v) => {
  const c = v / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};

export function luminance(hex) {
  const n = parseInt(hex.slice(1), 16);
  return 0.2126 * channel(n >> 16) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255);
}

// White text if it reaches WCAG AA (4.5:1) on the colour, otherwise ink.
export function textOn(hex) {
  return 1.05 / (luminance(hex) + 0.05) >= 4.5 ? "#fff" : INK;
}

const isHex = (v) => typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v);

export function roomStyle(product) {
  const room = isHex(product?.room?.wall) && isHex(product?.room?.floor) ? product.room : DEFAULT_ROOM;
  return { "--wall": room.wall, "--floor": room.floor, "--on-floor": textOn(room.floor) };
}
