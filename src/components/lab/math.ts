export type SurfaceKey = 'bowl' | 'saddle' | 'wave' | 'hill' | 'cone' | 'plane';

export type Surface = {
  key: SurfaceKey;
  tex: string;
  f: (x: number, y: number) => number;
  fx: (x: number, y: number) => number;
  fy: (x: number, y: number) => number;
  domain: number;
  zMin: number;
  zMax: number;
};

const hillF = (x: number, y: number) => 2 * Math.exp(-(x * x + y * y) / 1.6);

export const SURFACES: Record<SurfaceKey, Surface> = {
  bowl: {
    key: 'bowl',
    tex: 'z=x^2+y^2',
    f: (x, y) => x * x + y * y,
    fx: (x, _y) => 2 * x,
    fy: (_x, y) => 2 * y,
    domain: 1.7,
    zMin: 0,
    zMax: 5.8,
  },
  saddle: {
    key: 'saddle',
    tex: 'z=x^2-y^2',
    f: (x, y) => x * x - y * y,
    fx: (x, _y) => 2 * x,
    fy: (_x, y) => -2 * y,
    domain: 1.7,
    zMin: -2.9,
    zMax: 2.9,
  },
  wave: {
    key: 'wave',
    tex: 'z=sin(x)cos(y)',
    f: (x, y) => Math.sin(x) * Math.cos(y),
    fx: (x, y) => Math.cos(x) * Math.cos(y),
    fy: (x, y) => -Math.sin(x) * Math.sin(y),
    domain: 2.6,
    zMin: -1,
    zMax: 1,
  },
  hill: {
    key: 'hill',
    tex: 'z=2exp(-(x^2+y^2)/1.6)',
    f: hillF,
    fx: (x, y) => -2.5 * x * hillF(x, y),
    fy: (x, y) => -2.5 * y * hillF(x, y),
    domain: 1.9,
    zMin: 0,
    zMax: 2,
  },
  cone: {
    key: 'cone',
    tex: 'z=sqrt(x^2+y^2)',
    f: (x, y) => Math.hypot(x, y),
    fx: (x, y) => (Math.hypot(x, y) < 1e-6 ? NaN : x / Math.hypot(x, y)),
    fy: (x, y) => (Math.hypot(x, y) < 1e-6 ? NaN : y / Math.hypot(x, y)),
    domain: 1.7,
    zMin: 0,
    zMax: 2.4,
  },
  plane: {
    key: 'plane',
    tex: 'z=0.8x+0.4y',
    f: (x, y) => 0.8 * x + 0.4 * y,
    fx: () => 0.8,
    fy: () => 0.4,
    domain: 1.8,
    zMin: -2.2,
    zMax: 2.2,
  },
};

export function partialX(f: (x: number, y: number) => number, x: number, y: number, h = 1e-5) {
  return (f(x + h, y) - f(x - h, y)) / (2 * h);
}

export function partialY(f: (x: number, y: number) => number, x: number, y: number, h = 1e-5) {
  return (f(x, y + h) - f(x, y - h)) / (2 * h);
}

export function fmt(n: number, digits = 2) {
  if (!Number.isFinite(n)) return '--';
  if (Math.abs(n) < 1e-9) return '0';
  const s = n.toFixed(digits);
  return s.replace(/\.0+$/, '');
}

export function clamp(v: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, v));
}
