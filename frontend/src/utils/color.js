// Returns dark or light text, whichever is readable on the given background.
export const getContrastColor = (hex, dark = "#0F172A", light = "#FFFFFF") => {
  const match = /^#?([0-9a-f]{6})$/i.exec(String(hex || ""));

  if (!match) return light;

  const n = parseInt(match[1], 16);

  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });

  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;

  return luminance > 0.179 ? dark : light;
};