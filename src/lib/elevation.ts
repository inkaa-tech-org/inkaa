export function elevation(x: number, y: number) {
  const ridge = (u: number, v: number, r: number) => Math.exp(-((x - u) ** 2 + (y - v) ** 2) / r);
  const rise =
    109 * ridge(0.24, 0.39, 0.033) +
    68 * ridge(0.01, 0.14, 0.02) +
    124 * ridge(0.78, 0.25, 0.03) +
    56 * ridge(0.95, 0.57, 0.038) +
    66 * ridge(0.35, 0.86, 0.02);
  return rise * (1 + 0.1 * Math.sin(x * 37 + y * 53) + 0.057 * Math.cos(x * 83 - y * 37));
}
