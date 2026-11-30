import React, {useEffect, useMemo, useRef, useState} from 'react';
import shell from './lab/lab.module.css';
import styles from './GradientLab.module.css';

type Pt = {x: number; y: number};
type RampStop = {at: number; rgb: [number, number, number]};
type Palette = {
  ink: string;
  inkSoft: string;
  muted: string;
  surface: string;
  surface2: string;
  lineStrong: string;
  teal: string;
  amber: string;
  heatLow: [number, number, number];
  heatHigh: [number, number, number];
  dark: boolean;
};

const INITIAL_POINT: Pt = {x: 1.2, y: 0.8};
const INITIAL_THETA = 35;
const STEP = 0.18;
const WORLD = 2.2;
const WORLD_RANGE = 4.4;
const FONT_STACK =
  '"Inter", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", system-ui, sans-serif';

const LIGHT_RAMP: RampStop[] = [
  {at: 0, rgb: [238, 242, 255]},
  {at: 0.42, rgb: [199, 210, 254]},
  {at: 0.7, rgb: [253, 230, 138]},
  {at: 1, rgb: [251, 191, 36]},
];

const DARK_RAMP: RampStop[] = [
  {at: 0, rgb: [20, 24, 39]},
  {at: 0.42, rgb: [45, 42, 78]},
  {at: 0.7, rgb: [120, 53, 15]},
  {at: 1, rgb: [180, 83, 9]},
];

const fAt = (x: number, y: number) => 4 - x * x - 2 * y * y;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

function fmt2(n: number): string {
  if (!Number.isFinite(n)) return '--';
  const s = n.toFixed(2);
  return s === '-0.00' ? '0.00' : s;
}

function normAngle(deg: number): number {
  const m = deg % 360;
  return m < 0 ? m + 360 : m;
}

function angleDiff(a: number, b: number): number {
  const d = Math.abs(normAngle(a) - normAngle(b));
  return Math.min(d, 360 - d);
}

function parseHex(hex: string): [number, number, number] {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return [128, 128, 128];
  const raw =
    m[1].length === 3
      ? m[1]
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : m[1];
  return [
    parseInt(raw.slice(0, 2), 16),
    parseInt(raw.slice(2, 4), 16),
    parseInt(raw.slice(4, 6), 16),
  ];
}

function rampColor(t: number, dark: boolean): [number, number, number] {
  const stops = dark ? DARK_RAMP : LIGHT_RAMP;
  const v = clamp(t, 0, 1);
  for (let i = 1; i < stops.length; i += 1) {
    const b = stops[i];
    if (v <= b.at) {
      const a = stops[i - 1];
      const span = b.at - a.at || 1;
      const u = (v - a.at) / span;
      return [
        Math.round(a.rgb[0] + (b.rgb[0] - a.rgb[0]) * u),
        Math.round(a.rgb[1] + (b.rgb[1] - a.rgb[1]) * u),
        Math.round(a.rgb[2] + (b.rgb[2] - a.rgb[2]) * u),
      ];
    }
  }
  return stops[stops.length - 1].rgb;
}

function buildHeat(
  width: number,
  height: number,
  dpr: number,
  geom: {ox: number; oy: number; scale: number},
  dark: boolean,
  low: [number, number, number],
  high: [number, number, number],
): HTMLCanvasElement | null {
  const iw = Math.max(1, Math.round(width * dpr));
  const ih = Math.max(1, Math.round(height * dpr));
  const off = document.createElement('canvas');
  off.width = iw;
  off.height = ih;
  const ctx = off.getContext('2d');
  if (!ctx) return null;
  const img = ctx.createImageData(iw, ih);
  const data = img.data;
  const [lr, lg, lb] = low;
  const [hr, hg, hb] = high;
  for (let py = 0; py < ih; py += 1) {
    const wy = 2.2 - (py / dpr - geom.oy) / geom.scale;
    const row = py * iw * 4;
    for (let px = 0; px < iw; px += 1) {
      const wx = (px / dpr - geom.ox) / geom.scale - 2.2;
      const t = clamp((fAt(wx, wy) + 8) / 12, 0, 1);
      const idx = row + px * 4;
      const [r, g, b] = rampColor(t, dark);
      data[idx] = r;
      data[idx + 1] = g;
      data[idx + 2] = b;
      data[idx + 3] = 255;
    }
  }
  void lr;
  void lg;
  void lb;
  void hr;
  void hg;
  void hb;
  ctx.putImageData(img, 0, 0);
  return off;
}

function arrow(
  ctx: CanvasRenderingContext2D,
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
  width: number,
  head: number,
) {
  const dx = toX - fromX;
  const dy = toY - fromY;
  const len = Math.hypot(dx, dy);
  if (len < 0.6) return;
  const angle = Math.atan2(dy, dx);
  const h = Math.min(head, len * 0.55);
  const baseX = toX - Math.cos(angle) * h * 0.9;
  const baseY = toY - Math.sin(angle) * h * 0.9;
  ctx.beginPath();
  ctx.moveTo(fromX, fromY);
  ctx.lineTo(baseX, baseY);
  ctx.lineWidth = width;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(toX, toY);
  ctx.lineTo(toX - Math.cos(angle - 0.46) * h, toY - Math.sin(angle - 0.46) * h);
  ctx.lineTo(toX - Math.cos(angle + 0.46) * h, toY - Math.sin(angle + 0.46) * h);
  ctx.closePath();
  ctx.fill();
}

function haloText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string,
  halo: string,
  font: string,
) {
  ctx.save();
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 3.4;
  ctx.strokeStyle = halo;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}

function readPalette(wrap: HTMLElement): Palette {
  const attr = document.documentElement.getAttribute('data-theme');
  const dark =
    attr === 'dark' ||
    (attr !== 'light' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);
  const root = getComputedStyle(document.documentElement);
  const local = getComputedStyle(wrap);
  const get = (name: string, fallback: string) => root.getPropertyValue(name).trim() || fallback;
  const getLocal = (name: string, fallback: string) =>
    local.getPropertyValue(name).trim() || fallback;
  return {
    ink: get('--dsh-ink', dark ? '#e9eaf4' : '#191a2e'),
    inkSoft: get('--dsh-ink-soft', dark ? '#b8bcd0' : '#4b5064'),
    muted: get('--dsh-muted', dark ? '#9297ad' : '#6f748a'),
    surface: get('--dsh-surface', dark ? '#141827' : '#ffffff'),
    surface2: get('--dsh-surface-2', dark ? '#1a1f31' : '#f4f4fb'),
    lineStrong: get('--dsh-line-strong', dark ? '#3a4059' : '#cfd0e2'),
    teal: get('--dsh-teal', dark ? '#5eead4' : '#0f766e'),
    amber: get('--dsh-amber', dark ? '#fbbf24' : '#b45309'),
    heatLow: parseHex(getLocal('--grad-heat-low', dark ? '#141827' : '#eef2ff')),
    heatHigh: parseHex(getLocal('--grad-heat-high', dark ? '#b45309' : '#fbbf24')),
    dark,
  };
}

export default function GradientLab() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const geomRef = useRef<{
    w: number;
    h: number;
    ox: number;
    oy: number;
    scale: number;
    plot: number;
  } | null>(null);
  const heatRef = useRef<{key: string; canvas: HTMLCanvasElement} | null>(null);
  const draggingRef = useRef(false);

  const [point, setPoint] = useState<Pt>({...INITIAL_POINT});
  const [theta, setTheta] = useState(INITIAL_THETA);
  const [showField, setShowField] = useState(false);
  const [trail, setTrail] = useState<Pt[]>([{...INITIAL_POINT}]);
  const [size, setSize] = useState({w: 560, h: 440, dpr: 1});
  const [themeVersion, setThemeVersion] = useState(0);
  const [failed, setFailed] = useState(false);

  const gx = -2 * point.x;
  const gy = -4 * point.y;
  const gradNorm = Math.hypot(gx, gy);
  const rad = (theta * Math.PI) / 180;
  const ux = Math.cos(rad);
  const uy = Math.sin(rad);
  const dirDeriv = gx * ux + gy * uy;
  const fValue = fAt(point.x, point.y);
  const gradientDeg = normAngle((Math.atan2(gy, gx) * 180) / Math.PI);
  const perpendicularDeg = normAngle(gradientDeg + 90);

  const verdict = useMemo<{
    key: 'up' | 'down' | 'level' | 'peak';
    label: string;
    text: string;
  }>(() => {
    if (gradNorm < 0.01) {
      return {
        key: 'peak',
        label: '峰顶',
        text: '梯度为零，这里已经到最高点；任何方向的瞬时坡度都是 0。',
      };
    }
    if (dirDeriv > 0.01) {
      return {key: 'up', label: '上坡', text: '沿 u 迈出一小步，函数值上升；u 与梯度成锐角。'};
    }
    if (dirDeriv < -0.01) {
      return {key: 'down', label: '下坡', text: '沿 u 迈出一小步，函数值下降；u 与梯度成钝角。'};
    }
    return {
      key: 'level',
      label: '恰好沿等高线',
      text: 'u 与梯度垂直，瞬时高度不变；此时走的正是等高线的切线。',
    };
  }, [dirDeriv, gradNorm]);

  const aligned = gradNorm > 0.01 && angleDiff(theta, gradientDeg) < 0.6;
  const perpendicular = gradNorm > 0.01 && angleDiff(theta, perpendicularDeg) < 0.6;
  const alongX = angleDiff(theta, 0) < 0.6;
  const alongY = angleDiff(theta, 90) < 0.6;

  const chart = useMemo(() => {
    const amplitude = Math.max(gradNorm, 0.001);
    const yMax = Math.max(amplitude * 1.16, 0.6);
    const left = 38;
    const right = 328;
    const top = 16;
    const bottom = 126;
    const zeroY = (top + bottom) / 2;
    const xAt = (deg: number) => left + (clamp(deg, 0, 360) / 360) * (right - left);
    const yAt = (val: number) => zeroY - (val / yMax) * ((bottom - top) / 2);
    const parts: string[] = [];
    for (let deg = 0; deg <= 360; deg += 3) {
      const val = amplitude * Math.cos(((deg - gradientDeg) * Math.PI) / 180);
      parts.push(`${deg === 0 ? 'M' : 'L'}${xAt(deg).toFixed(2)} ${yAt(val).toFixed(2)}`);
    }
    return {
      left,
      right,
      top,
      bottom,
      zeroY,
      xAt,
      yAt,
      curveD: parts.join(' '),
      pointX: xAt(theta),
      pointY: yAt(dirDeriv),
      gradX: xAt(gradientDeg),
      amp: amplitude,
      ticks: [0, 90, 180, 270, 360],
    };
  }, [gradNorm, gradientDeg, theta, dirDeriv]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const measure = () => {
      const rect = wrap.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1) return;
      const dpr = Math.min(2.5, Math.max(1, window.devicePixelRatio || 1));
      setSize((prev) =>
        Math.abs(prev.w - rect.width) < 0.5 &&
        Math.abs(prev.h - rect.height) < 0.5 &&
        Math.abs(prev.dpr - dpr) < 0.01
          ? prev
          : {w: rect.width, h: rect.height, dpr},
      );
    };
    measure();
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    ro?.observe(wrap);
    window.addEventListener('resize', measure);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  useEffect(() => {
    const observer = new MutationObserver(() => setThemeVersion((v) => v + 1));
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const w = size.w;
    const h = size.h;
    if (w < 20 || h < 20) return;
    const dpr = size.dpr;
    const iw = Math.round(w * dpr);
    const ih = Math.round(h * dpr);
    if (canvas.width !== iw) canvas.width = iw;
    if (canvas.height !== ih) canvas.height = ih;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setFailed(true);
      return;
    }
    setFailed(false);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const palette = readPalette(wrap);
    const pad = Math.max(18, Math.min(30, Math.min(w, h) * 0.065));
    const plot = Math.min(w, h) - pad * 2;
    const scale = plot / WORLD_RANGE;
    const ox = (w - plot) / 2;
    const oy = (h - plot) / 2;
    geomRef.current = {w, h, ox, oy, scale, plot};

    const sx = (x: number) => ox + (x + WORLD) * scale;
    const sy = (y: number) => oy + (WORLD - y) * scale;
    const base = Math.max(0.82, Math.min(1.16, plot / 320));
    const fs = (n: number) => n * base;

    const bx = sx(-2);
    const by = sy(2);
    const side = 4 * scale;

    const heatKey = `${iw}x${ih}:${palette.dark ? 'd' : 'l'}`;
    if (!heatRef.current || heatRef.current.key !== heatKey) {
      const heat = buildHeat(w, h, dpr, {ox, oy, scale}, palette.dark, palette.heatLow, palette.heatHigh);
      if (heat) heatRef.current = {key: heatKey, canvas: heat};
    }

    ctx.save();
    ctx.beginPath();
    ctx.rect(bx, by, side, side);
    ctx.clip();

    if (heatRef.current) {
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(heatRef.current.canvas, 0, 0);
      ctx.restore();
    }

    ctx.globalAlpha = 0.55;
    ctx.strokeStyle = palette.ink;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(sx(-2.2), sy(0));
    ctx.lineTo(sx(2.2), sy(0));
    ctx.moveTo(sx(0), sy(-2.2));
    ctx.lineTo(sx(0), sy(2.2));
    ctx.stroke();
    ctx.globalAlpha = 1;

    for (let c = -4; c <= 3.5001; c += 0.5) {
      const r2 = 4 - c;
      if (r2 <= 0.01) continue;
      const a = Math.sqrt(r2) * scale;
      const b = Math.sqrt(r2 / 2) * scale;
      const whole = Math.abs(c - Math.round(c)) < 0.001;
      ctx.beginPath();
      ctx.ellipse(sx(0), sy(0), a, b, 0, 0, Math.PI * 2);
      ctx.globalAlpha = whole ? 0.46 : 0.24;
      ctx.strokeStyle = palette.dark ? '#eef0ff' : '#191a2e';
      ctx.lineWidth = whole ? Math.max(0.9, 1.05 * base) : Math.max(0.7, 0.8 * base);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    if (showField) {
      const gmax = Math.sqrt(80);
      for (let iy = 0; iy < 7; iy += 1) {
        for (let ix = 0; ix < 7; ix += 1) {
          const wx = -1.8 + ix * 0.6;
          const wy = -1.8 + iy * 0.6;
          const gxv = -2 * wx;
          const gyv = -4 * wy;
          const mag = Math.hypot(gxv, gyv);
          if (mag < 0.05) continue;
          const len = 7 + 7 * Math.min(1, mag / gmax);
          const dxs = gxv / mag;
          const dys = -gyv / mag;
          ctx.globalAlpha = palette.dark ? 0.34 : 0.28;
          ctx.strokeStyle = palette.teal;
          ctx.fillStyle = palette.teal;
          arrow(
            ctx,
            sx(wx) - (dxs * len) / 2,
            sy(wy) - (dys * len) / 2,
            sx(wx) + (dxs * len) / 2,
            sy(wy) + (dys * len) / 2,
            1,
            Math.max(2.6, len * 0.34),
          );
        }
      }
      ctx.globalAlpha = 1;
    }

    if (gradNorm > 0.01) {
      const tanX = gy / gradNorm;
      const tanYScreen = gx / gradNorm;
      const tangentLen = 62 * base;
      const pxScreen = sx(point.x);
      const pyScreen = sy(point.y);
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = palette.inkSoft;
      ctx.globalAlpha = 0.62;
      ctx.lineWidth = Math.max(0.9, 1.2 * base);
      ctx.beginPath();
      ctx.moveTo(pxScreen - tanX * tangentLen, pyScreen - tanYScreen * tangentLen);
      ctx.lineTo(pxScreen + tanX * tangentLen, pyScreen + tanYScreen * tangentLen);
      ctx.stroke();
      ctx.restore();
    }

    if (trail.length > 1) {
      ctx.save();
      ctx.beginPath();
      trail.forEach((pt, i) => {
        if (i === 0) ctx.moveTo(sx(pt.x), sy(pt.y));
        else ctx.lineTo(sx(pt.x), sy(pt.y));
      });
      ctx.strokeStyle = palette.surface;
      ctx.globalAlpha = 0.75;
      ctx.lineWidth = 4.6 * base;
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = palette.teal;
      ctx.lineWidth = 2 * base;
      ctx.stroke();
      for (let i = 1; i < trail.length; i += 1) {
        ctx.beginPath();
        ctx.arc(sx(trail[i].x), sy(trail[i].y), Math.max(1.6, 2.2 * base), 0, Math.PI * 2);
        ctx.fillStyle = palette.teal;
        ctx.fill();
      }
      ctx.restore();
    }

    [3, 1, -1, -3].forEach((c) => {
      const b = Math.sqrt((4 - c) / 2);
      haloText(
        ctx,
        `f=${c}`,
        sx(0),
        sy(b) - 8 * base,
        palette.dark ? palette.inkSoft : palette.muted,
        palette.surface2,
        `600 ${fs(9)}px ${FONT_STACK}`,
      );
    });
    haloText(
      ctx,
      'f=4',
      sx(0) + 20 * base,
      sy(0),
      palette.dark ? palette.inkSoft : palette.muted,
      palette.surface2,
      `600 ${fs(9)}px ${FONT_STACK}`,
    );

    ctx.restore();

    ctx.strokeStyle = palette.lineStrong;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.85;
    ctx.strokeRect(bx, by, side, side);
    ctx.globalAlpha = 1;

    const px = sx(point.x);
    const py = sy(point.y);
    const uxScreen = Math.cos(rad);
    const uyScreen = -Math.sin(rad);
    const uLen = 70 * base;
    const gradientLen = 20 + 60 * Math.min(1, gradNorm / Math.sqrt(80));
    const gUnitX = gx / (gradNorm || 1);
    const gUnitYScreen = -gy / (gradNorm || 1);

    if (gradNorm > 0.01) {
      const gx2 = px + gUnitX * gradientLen * base;
      const gy2 = py + gUnitYScreen * gradientLen * base;

      ctx.save();
      ctx.strokeStyle = palette.surface;
      ctx.fillStyle = palette.surface;
      ctx.globalAlpha = 0.92;
      arrow(ctx, px, py, gx2, gy2, 6.2 * base, 10.5 * base);
      ctx.restore();

      ctx.globalAlpha = 1;
      ctx.strokeStyle = palette.teal;
      ctx.fillStyle = palette.teal;
      arrow(ctx, px, py, gx2, gy2, 3.1 * base, 9 * base);

      haloText(
        ctx,
        '∇f',
        clamp(gx2 + gUnitX * 14, 14, w - 14),
        clamp(gy2 + gUnitYScreen * 14, 13, h - 13),
        palette.teal,
        palette.surface2,
        `700 ${fs(11.5)}px ${FONT_STACK}`,
      );
    }

    const ux2 = px + uxScreen * uLen;
    const uy2 = py + uyScreen * uLen;
    ctx.strokeStyle = palette.amber;
    ctx.fillStyle = palette.amber;
    arrow(ctx, px, py, ux2, uy2, 2.1 * base, 8.8 * base);

    haloText(
      ctx,
      'u',
      clamp(ux2 + uxScreen * 12, 10, w - 10),
      clamp(uy2 + uyScreen * 12, 10, h - 10),
      palette.amber,
      palette.surface2,
      `700 ${fs(11)}px ${FONT_STACK}`,
    );

    const normalX = -uyScreen;
    const normalY = uxScreen;
    const dTagX = px + uxScreen * uLen * 0.58 + normalX * 17;
    const dTagY = py + uyScreen * uLen * 0.58 + normalY * 17;
    haloText(
      ctx,
      `Dᵤf = ${fmt2(dirDeriv)}`,
      clamp(dTagX, 44, w - 44),
      clamp(dTagY, 12, h - 12),
      palette.amber,
      palette.surface2,
      `650 ${fs(9.6)}px ${FONT_STACK}`,
    );

    ctx.beginPath();
    ctx.arc(px, py, Math.max(4, 5.2 * base), 0, Math.PI * 2);
    ctx.fillStyle = palette.teal;
    ctx.fill();
    ctx.lineWidth = Math.max(1.8, 2.2 * base);
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();

    haloText(
      ctx,
      'P',
      clamp(px + 10 * base, 8, w - 8),
      clamp(py - 12 * base, 8, h - 8),
      palette.ink,
      palette.surface2,
      `700 ${fs(10.5)}px ${FONT_STACK}`,
    );

    if (gradNorm < 0.01) {
      haloText(
        ctx,
        '∇f = 0',
        px,
        py + 18 * base,
        palette.inkSoft,
        palette.surface2,
        `600 ${fs(9)}px ${FONT_STACK}`,
      );
    }
  }, [point, theta, trail, showField, size, themeVersion]);

  const hitPoint = (event: React.PointerEvent<HTMLCanvasElement>): Pt | null => {
    const canvas = canvasRef.current;
    const g = geomRef.current;
    if (!canvas || !g) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) return null;
    const px = ((event.clientX - rect.left) / rect.width) * g.w;
    const py = ((event.clientY - rect.top) / rect.height) * g.h;
    if (px < g.ox || px > g.ox + g.plot || py < g.oy || py > g.oy + g.plot) return null;
    return {
      x: clamp((px - g.ox) / g.scale - WORLD, -2, 2),
      y: clamp(WORLD - (py - g.oy) / g.scale, -2, 2),
    };
  };

  const commitPoint = (next: Pt | null) => {
    if (!next) return;
    setPoint({x: Math.round(next.x * 100) / 100, y: Math.round(next.y * 100) / 100});
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const next = hitPoint(event);
    if (!next) return;
    event.preventDefault();
    draggingRef.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    commitPoint(next);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!draggingRef.current) return;
    commitPoint(hitPoint(event));
  };

  const endDrag = (event: React.PointerEvent<HTMLCanvasElement>) => {
    draggingRef.current = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const handleWalk = () => {
    let cursor: Pt = {...point};
    const nextPoints: Pt[] = [];
    for (let i = 0; i < 5; i += 1) {
      const g: [number, number] = [-2 * cursor.x, -4 * cursor.y];
      const mag = Math.hypot(g[0], g[1]);
      if (mag < 0.001) break;
      cursor = {
        x: clamp(cursor.x + (STEP * g[0]) / mag, -2, 2),
        y: clamp(cursor.y + (STEP * g[1]) / mag, -2, 2),
      };
      nextPoints.push(cursor);
    }
    if (nextPoints.length === 0) return;
    setPoint(cursor);
    setTrail((prev) => [...prev, ...nextPoints]);
  };

  const resetPath = () => {
    setPoint({...INITIAL_POINT});
    setTrail([{...INITIAL_POINT}]);
    setTheta(INITIAL_THETA);
  };

  const setAngle = (value: number) => setTheta(normAngle(value));

  return (
    <section className={shell.lab} aria-label="梯度罗盘交互实验">
      <header className={shell.head}>
        <div className={shell.kicker}>INTERACTIVE · 梯度</div>
        <h3 className={shell.title}>梯度罗盘</h3>
        <p className={shell.subtitle}>
          在 P 点选一个方向 u，看方向导数怎样随角度变化；再按一下，让梯度带你上山。
        </p>
      </header>

      <div className={shell.body}>
        <div className={styles.layout}>
          <div className={styles.plotColumn}>
            <div ref={wrapRef} className={`${shell.canvasWrap} ${styles.plotFrame}`}>
              <canvas
                ref={canvasRef}
                className={styles.canvas}
                style={{
                  width: '100%',
                  height: '100%',
                  display: 'block',
                  cursor: 'crosshair',
                  touchAction: 'none',
                }}
                role="img"
                aria-label={`梯度罗盘：点 P 位于 (${fmt2(point.x)}, ${fmt2(point.y)})，可以点击或拖动改变；琥珀色箭头表示方向 u，角度 ${fmt2(theta)} 度。`}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
              >
                梯度罗盘画布
              </canvas>
              {failed ? (
                <div className={styles.canvasError}>当前浏览器没有可用的 2D 画布。</div>
              ) : null}
            </div>

            <p className={shell.hint}>
              <span>点画布换 P</span>
              <span>拖角度滑块转 u</span>
              <span>按「沿梯度走 5 步」看最速上升路线</span>
            </p>

            <div className={shell.legend}>
              <span>
                <i className={`${shell.dot} ${styles.dotGradient}`} />
                梯度 ∇f
              </span>
              <span>
                <i className={`${shell.dot} ${styles.dotU}`} />
                方向 u
              </span>
              <span>
                <i className={`${shell.dot} ${styles.dotContour}`} />
                等高线
              </span>
              <span>
                <i className={`${shell.dot} ${styles.dotTrail}`} />
                上山路径
              </span>
            </div>
          </div>

          <aside className={styles.panel}>
            <div className={styles.valueCard}>
              <div className={styles.cardHead}>
                <strong>P 点读数</strong>
                <code>f = 4 − x² − 2y²</code>
              </div>
              <dl className={styles.valueList}>
                <div className={styles.valueRow}>
                  <dt>f(P)</dt>
                  <dd>{fmt2(fValue)}</dd>
                </div>
                <div className={styles.valueRow}>
                  <dt>|∇f(P)|</dt>
                  <dd>{fmt2(gradNorm)}</dd>
                </div>
                <div className={`${styles.valueRow} ${styles.valueWide}`}>
                  <dt>∇f(P)</dt>
                  <dd>
                    ({fmt2(gx)}, {fmt2(gy)})
                  </dd>
                </div>
                <div className={styles.valueRow}>
                  <dt>∂f/∂x</dt>
                  <dd>{fmt2(gx)}</dd>
                </div>
                <div className={styles.valueRow}>
                  <dt>∂f/∂y</dt>
                  <dd>{fmt2(gy)}</dd>
                </div>
              </dl>
            </div>

            <div className={styles.angleCard}>
              <div className={styles.cardHead}>
                <strong>方向 u 的角度</strong>
                <span className={styles.angleValue}>θ = {fmt2(theta)}°</span>
              </div>
              <input
                aria-label="方向 u 的角度"
                className={shell.range}
                type="range"
                min={0}
                max={360}
                step={1}
                value={theta}
                onChange={(event) => setTheta(Number(event.target.value))}
              />
              <div className={shell.pillRow}>
                <button
                  type="button"
                  className={`${shell.pill} ${alongX ? shell.pillActive : ''}`}
                  onClick={() => setAngle(0)}
                >
                  沿 +x
                </button>
                <button
                  type="button"
                  className={`${shell.pill} ${alongY ? shell.pillActive : ''}`}
                  onClick={() => setAngle(90)}
                >
                  沿 +y
                </button>
                <button
                  type="button"
                  className={`${shell.pill} ${aligned ? shell.pillActive : ''}`}
                  onClick={() => setAngle(gradientDeg)}
                >
                  对齐梯度
                </button>
                <button
                  type="button"
                  className={`${shell.pill} ${perpendicular ? shell.pillActive : ''}`}
                  onClick={() => setAngle(perpendicularDeg)}
                >
                  垂直梯度
                </button>
              </div>
              <p className={styles.angleMeta}>
                {gradNorm < 0.01
                  ? '∇f = 0，梯度方向无定义。'
                  : `梯度方向 α = ${fmt2(gradientDeg)}°（θ 从 +x 轴逆时针量，屏幕 y 轴朝下）`}
              </p>
            </div>

            <div className={styles.resultCard}>
              <div className={styles.resultTop}>
                <div>
                  <div className={styles.resultLabel}>方向导数 Dᵤf</div>
                  <div className={styles.resultValue}>{fmt2(dirDeriv)}</div>
                </div>
                <div className={styles.resultBadge}>{fmt2(gradNorm)}</div>
              </div>
              <div className={styles.resultFormula}>
                Dᵤf = ∇f · u = g<sub>x</sub>cosθ + g<sub>y</sub>sinθ
              </div>
              <div className={`${styles.verdict} ${styles[verdict.key]}`}>
                <b>{verdict.label}</b>
                <span>{verdict.text}</span>
              </div>
              <div className={styles.unitVector}>
                u = (cosθ, sinθ) = ({fmt2(ux)}, {fmt2(uy)})
              </div>
            </div>

            <div className={styles.chartCard}>
              <div className={styles.chartHead}>
                <strong>方向导数随角度变化</strong>
                <code>Dᵤf = |∇f| cos(θ − α)</code>
              </div>
              <svg
                className={styles.chartSvg}
                viewBox="0 0 340 150"
                role="img"
                aria-label={`方向导数随角度变化的余弦曲线，当前角度 ${fmt2(
                  theta,
                )} 度，方向导数 ${fmt2(dirDeriv)}。`}
              >
                <line
                  x1={chart.left}
                  x2={chart.right}
                  y1={chart.bottom}
                  y2={chart.bottom}
                  className={styles.axis}
                />
                <line
                  x1={chart.left}
                  x2={chart.left}
                  y1={chart.top}
                  y2={chart.bottom}
                  className={styles.axis}
                />

                {chart.ticks.map((tick) => (
                  <g key={tick}>
                    <line
                      x1={chart.xAt(tick)}
                      x2={chart.xAt(tick)}
                      y1={chart.bottom}
                      y2={chart.bottom + 3}
                      className={styles.axis}
                    />
                    <text
                      x={chart.xAt(tick)}
                      y={chart.bottom + 12}
                      textAnchor="middle"
                      className={styles.tickText}
                    >
                      {tick}
                    </text>
                  </g>
                ))}
                <text x={chart.right + 2} y={chart.bottom - 5} className={styles.axisTitle}>
                  θ°
                </text>
                <text x={6} y={chart.zeroY - 4} className={styles.axisTitle}>
                  Dᵤf
                </text>

                <line
                  x1={chart.left}
                  x2={chart.right}
                  y1={chart.zeroY}
                  y2={chart.zeroY}
                  className={styles.zeroLine}
                />
                <text
                  x={chart.left - 4}
                  y={chart.zeroY + 3}
                  textAnchor="end"
                  className={styles.zeroText}
                >
                  0
                </text>
                <text
                  x={chart.left - 4}
                  y={chart.yAt(chart.amp) + 3}
                  textAnchor="end"
                  className={styles.tickText}
                >
                  {fmt2(chart.amp)}
                </text>

                <line
                  x1={chart.gradX}
                  x2={chart.gradX}
                  y1={chart.top}
                  y2={chart.bottom}
                  className={styles.gradLine}
                />
                <text x={chart.gradX + 3} y={chart.top + 7} className={styles.gradText}>
                  梯度方向
                </text>

                <path d={chart.curveD} className={styles.curve} />
                <line
                  x1={chart.pointX}
                  x2={chart.pointX}
                  y1={chart.zeroY}
                  y2={chart.pointY}
                  className={styles.dropLine}
                />
                <circle cx={chart.pointX} cy={chart.pointY} r={4} className={styles.currentPoint} />
                <text
                  x={chart.pointX}
                  y={chart.pointY - 8}
                  textAnchor="middle"
                  className={styles.currentText}
                >
                  {fmt2(dirDeriv)}
                </text>
              </svg>
            </div>

            <div className={shell.buttonRow}>
              <button type="button" className={shell.button} onClick={handleWalk}>
                沿梯度走 5 步
              </button>
              <button
                type="button"
                className={`${shell.button} ${shell.ghost}`}
                onClick={resetPath}
              >
                重置路径
              </button>
            </div>

            <label className={styles.fieldToggle}>
              <input
                type="checkbox"
                checked={showField}
                onChange={(event) => setShowField(event.target.checked)}
              />
              <span>显示梯度场（7 × 7，默认关闭）</span>
            </label>
          </aside>
        </div>

        <div className={shell.readouts}>
          <div className={shell.readout}>
            <div className={shell.readoutK}>方向导数 Dᵤf</div>
            <div
              className={`${shell.readoutV} ${
                dirDeriv > 0.01 ? shell.teal : dirDeriv < -0.01 ? shell.amber : ''
              }`}
            >
              {fmt2(dirDeriv)}
            </div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>梯度模 |∇f|</div>
            <div className={shell.readoutV}>{fmt2(gradNorm)}</div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>角度 θ</div>
            <div className={shell.readoutV}>{fmt2(theta)}°</div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>路径点数</div>
            <div className={shell.readoutV}>{trail.length}</div>
          </div>
        </div>

        <div className={shell.note}>
          梯度 = (f<sub>x</sub>, f<sub>y</sub>) 是把两个偏导装进一个箭头；它指向函数上升最快的方向，长度就是那个最快的变化率。
          当 u 取梯度方向时 D<sub>u</sub>f = |∇f|；当 u 与梯度垂直时 D<sub>u</sub>f = 0（沿等高线走，高度瞬间不变）。
        </div>
      </div>
    </section>
  );
}
