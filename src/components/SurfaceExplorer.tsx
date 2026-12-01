import { useEffect, useMemo, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { SURFACES, clamp, fmt } from './lab/math';
import type { SurfaceKey } from './lab/math';
// @ts-ignore -- CSS Modules 由构建器解析，本文件不引入全局 *.module.css 声明
import shell from './lab/lab.module.css';
// @ts-ignore -- 同上
import styles from './SurfaceExplorer.module.css';

const SURFACE_ORDER: SurfaceKey[] = ['bowl', 'saddle', 'wave', 'hill', 'cone', 'plane'];

const SURFACE_NAME: Record<SurfaceKey, string> = {
  bowl: '碗面 z=x²+y²',
  saddle: '马鞍面 z=x²−y²',
  wave: '波浪面 z=sin x·cos y',
  hill: '小山丘 z=2e^(−(x²+y²)/1.6)',
  cone: '圆锥面 z=√(x²+y²)',
  plane: '斜面 z=0.8x+0.4y',
};

const AZ0 = 0.72;
const EL0 = 0.5;
const EL_MIN = 0.1;
const EL_MAX = 1.35;

const WIRE_N = 16;
const WIRE_SAMPLES = 24;
const CUT_SAMPLES = 90;

const TANGENT_HALF = 0.3;
const PLANE_HALF = 0.55;

type Rgb = [number, number, number];

type Drag =
  | { mode: 'rot'; x: number; y: number }
  | {
      mode: 'p';
      x: number;
      y: number;
      nx: number;
      ny: number;
      cosA: number;
      sinA: number;
      sinE: number;
      scale: number;
    };

function hexToRgb(hex: string): Rgb {
  const raw = hex.trim().replace('#', '');
  if (raw.length !== 3 && raw.length !== 6) return [15, 118, 110];
  const full = raw.length === 3 ? raw.split('').map((c) => c + c).join('') : raw;
  const n = Number.parseInt(full, 16);
  if (!Number.isFinite(n)) return [15, 118, 110];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function mixRgb(a: Rgb, b: Rgb, t: number): string {
  const k = clamp(t, 0, 1);
  const r = Math.round(a[0] + (b[0] - a[0]) * k);
  const g = Math.round(a[1] + (b[1] - a[1]) * k);
  const bl = Math.round(a[2] + (b[2] - a[2]) * k);
  return `rgb(${r}, ${g}, ${bl})`;
}

function shade(hex: string, amount: number): string {
  if (!hex.startsWith('#')) return hex;
  const [r, g, b] = hexToRgb(hex);
  const f = (v: number) =>
    Math.max(0, Math.min(255, Math.round(amount < 0 ? v * (1 + amount) : v + (255 - v) * amount)));
  return `rgb(${f(r)}, ${f(g)}, ${f(b)})`;
}

const snapValue = (v: number) => {
  const rounded = Math.round(v / 0.05) * 0.05;
  return Math.abs(rounded) < 1e-9 ? 0 : Number(rounded.toFixed(2));
};

export default function SurfaceExplorer({ initial = 'saddle' }: { initial?: SurfaceKey }) {
  const [surface, setSurface] = useState<SurfaceKey>(initial);
  const surf = SURFACES[surface];
  const d = surf.domain;
  const rmax = useMemo(() => Math.max(0.05, Math.round((0.85 * d) / 0.05) * 0.05), [d]);

  const [x0, setX0] = useState(0.6);
  const [y0, setY0] = useState(-0.45);
  const [showPlane, setShowPlane] = useState(true);
  const [onlySlices, setOnlySlices] = useState(false);
  const [az, setAz] = useState(AZ0);
  const [el, setEl] = useState(EL0);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [size, setSize] = useState({ w: 0, h: 440 });

  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const hitRef = useRef<{ x: number; y: number } | null>(null);
  const geomRef = useRef<{ scale: number; cosA: number; sinA: number; sinE: number } | null>(null);
  const dragRef = useRef<Drag | null>(null);

  const z0 = surf.f(x0, y0);
  const fx = surf.fx(x0, y0);
  const fy = surf.fy(x0, y0);
  const singular = !Number.isFinite(fx) || !Number.isFinite(fy);

  const show = (n: number) => (Number.isFinite(n) ? fmt(n) : '不存在');

  // 主题：data-theme 变化后重画（Canvas 读不到 CSS 变量的实时变化）
  useEffect(() => {
    const root = document.documentElement;
    const read = () => {
      const attr = root.dataset.theme;
      if (attr === 'dark' || attr === 'light') {
        setTheme(attr);
        return;
      }
      setTheme(window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    };
    read();
    const observer = new MutationObserver(read);
    observer.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    if (typeof mq.addEventListener === 'function') mq.addEventListener('change', read);
    return () => {
      observer.disconnect();
      if (typeof mq.removeEventListener === 'function') mq.removeEventListener('change', read);
    };
  }, []);

  // 响应式尺寸：宽度取容器，高度桌面 440 / 窄屏 360
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const apply = () => {
      const w = Math.max(220, Math.round(wrap.clientWidth));
      const h = w < 560 ? 360 : 440;
      setSize((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
    };
    apply();
    const ro = new ResizeObserver(apply)
    ro.observe(wrap);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const { w, h } = size;
    if (!canvas || w < 2 || h < 2) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const pxW = Math.round(w * dpr);
    const pxH = Math.round(h * dpr);
    if (canvas.width !== pxW || canvas.height !== pxH) {
      canvas.width = pxW;
      canvas.height = pxH;
    }
    canvas.style.height = `${h}px`;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const rootStyle = getComputedStyle(document.documentElement);
    const css = (name: string, fallback: string) => rootStyle.getPropertyValue(name).trim() || fallback;

    const inkColor = css('--dsh-ink', '#191a2e');
    const mutedColor = css('--dsh-muted', '#6f748a');
    const gridColor = css('--dsh-line-strong', '#cfd0e2');
    const xColor = css('--dsh-x', '#dc2626');
    const yColor = css('--dsh-y', '#2563eb');
    const tealColor = css('--dsh-teal', '#0f766e');
    const brandColor = css('--dsh-brand', '#0f766e');
    const baseColor = css('--dsh-surface-2', '#f4f4fb');

    const rampLow = hexToRgb(theme === 'dark' ? '#67e8f9' : '#38bdf8');
    const rampHigh = hexToRgb(theme === 'dark' ? '#5eead4' : '#115e59');
    const ramp: string[] = [];
    for (let i = 0; i <= 32; i += 1) ramp.push(mixRgb(rampLow, rampHigh, i / 32));

    const zRange = Math.max(1e-6, surf.zMax - surf.zMin);
    const nzOf = (z: number) => ((z - surf.zMin) / zRange) * 2 - 1;

    const cosA = Math.cos(az);
    const sinA = Math.sin(az);
    const cosE = Math.cos(el);
    const sinE = Math.sin(el);

    // 正交投影：x 向右前、y 向右后、z 向上
    const sX = (nx: number, ny: number) => nx * cosA + ny * sinA;
    const sY = (nx: number, ny: number, nz: number) => sinE * (nx * sinA - ny * cosA) - cosE * nz;
    const sD = (nx: number, ny: number, nz: number) => nx * sinA * cosE - ny * cosA * cosE + nz * sinE;

    // 把归一化立方体的 8 个角与 3 根轴的箭头都装进画布
    const AX = 1.16;
    const AY = 1.16;
    const AZ = 1.17;
    const marks: Array<[number, number, number]> = [
      [-1, -1, -1],
      [1, -1, -1],
      [-1, 1, -1],
      [1, 1, -1],
      [-1, -1, 1],
      [1, -1, 1],
      [-1, 1, 1],
      [1, 1, 1],
      [AX, -1, -1],
      [-1, AY, -1],
      [-1, -1, AZ],
    ];
    let maxX = 0.001;
    let maxY = 0.001;
    for (const mark of marks) {
      maxX = Math.max(maxX, Math.abs(sX(mark[0], mark[1])));
      maxY = Math.max(maxY, Math.abs(sY(mark[0], mark[1], mark[2])));
    }
    const padX = Math.max(18, w * 0.045);
    const padY = Math.max(20, h * 0.055);
    const scale = Math.max(14, Math.min((w - padX * 2) / (2 * maxX), (h - padY * 2) / (2 * maxY)));
    const cx = w / 2;
    const cy = h / 2;

    const px = (nx: number, ny: number) => cx + scale * sX(nx, ny);
    const py = (nx: number, ny: number, nz: number) => cy + scale * sY(nx, ny, nz);

    geomRef.current = { scale, cosA, sinA, sinE };

    const font = '600 12px "Inter", system-ui, -apple-system, "Segoe UI", sans-serif';

    const labelAt = (text: string, x: number, y: number, color: string) => {
      ctx.font = font;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 3.6;
      ctx.strokeStyle = baseColor;
      ctx.globalAlpha = 0.9;
      ctx.strokeText(text, x, y);
      ctx.globalAlpha = 1;
      ctx.fillStyle = color;
      ctx.fillText(text, x, y);
    };

    // 1. 底面网格平面（z = zMin，归一化后为 −1）
    ctx.strokeStyle = gridColor;
    ctx.lineWidth = 1;
    ctx.globalAlpha = onlySlices ? 0.26 : 0.5;
    for (let i = 0; i <= 8; i += 1) {
      const t = -1 + (2 * i) / 8;
      ctx.beginPath();
      ctx.moveTo(px(-1, t), py(-1, t, -1));
      ctx.lineTo(px(1, t), py(1, t, -1));
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(px(t, -1), py(t, -1, -1));
      ctx.lineTo(px(t, 1), py(t, 1, -1));
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // 2. 坐标轴：从底面一角伸出，末端带箭头
    const oX = -1;
    const oY = -1;
    const oZ = -1;
    const axisList: Array<{ tip: [number, number, number]; label: string; ox: number; oy: number }> = [
      { tip: [AX, -1, -1], label: 'x', ox: 12, oy: 8 },
      { tip: [-1, AY, -1], label: 'y', ox: 2, oy: -13 },
      { tip: [-1, -1, AZ], label: 'z', ox: -14, oy: -2 },
    ];
    ctx.strokeStyle = mutedColor;
    ctx.fillStyle = mutedColor;
    ctx.lineWidth = 1.45;
    ctx.globalAlpha = 0.9;
    for (const axis of axisList) {
      const x1 = px(oX, oY);
      const y1 = py(oX, oY, oZ);
      const x2 = px(axis.tip[0], axis.tip[1]);
      const y2 = py(axis.tip[0], axis.tip[1], axis.tip[2]);

      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      const len = Math.hypot(x2 - x1, y2 - y1) || 1;
      const ux = (x2 - x1) / len;
      const uy = (y2 - y1) / len;
      const head = 8;
      const baseX = x2 - ux * head;
      const baseY = y2 - uy * head;
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(baseX + uy * 3.4, baseY - ux * 3.4);
      ctx.lineTo(baseX - uy * 3.4, baseY + ux * 3.4);
      ctx.closePath();
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 3. 曲面线框：16×16 网格，颜色随高度由浅青到深青，背面更淡
    if (!onlySlices) {
      const step = (2 * d) / WIRE_N;
      const seg = (ax: number, ay: number, bx: number, by: number) => {
        const za = surf.f(ax, ay);
        const zb = surf.f(bx, by);
        if (!Number.isFinite(za) || !Number.isFinite(zb)) return;
        const nxa = ax / d;
        const nya = ay / d;
        const nza = nzOf(za);
        const nxb = bx / d;
        const nyb = by / d;
        const nzb = nzOf(zb);
        const depth = (sD(nxa, nya, nza) + sD(nxb, nyb, nzb)) / 2;
        const tone = clamp(((za + zb) / 2 - surf.zMin) / zRange, 0, 1);
        ctx.strokeStyle = ramp[Math.round(tone * 32)];
        ctx.globalAlpha = 0.55 * (0.34 + 0.74 * clamp((depth + 1.7) / 3.4, 0, 1));
        ctx.lineWidth = 1.05;
        ctx.beginPath();
        ctx.moveTo(px(nxa, nya), py(nxa, nya, nza));
        ctx.lineTo(px(nxb, nyb), py(nxb, nyb, nzb));
        ctx.stroke();
      };

      for (let i = 0; i <= WIRE_N; i += 1) {
        const yLine = -d + step * i;
        for (let j = 0; j < WIRE_SAMPLES; j += 1) {
          const xa = -d + (2 * d * j) / WIRE_SAMPLES;
          const xb = -d + (2 * d * (j + 1)) / WIRE_SAMPLES;
          seg(xa, yLine, xb, yLine);
        }
      }
      for (let i = 0; i <= WIRE_N; i += 1) {
        const xLine = -d + step * i;
        for (let j = 0; j < WIRE_SAMPLES; j += 1) {
          const ya = -d + (2 * d * j) / WIRE_SAMPLES;
          const yb = -d + (2 * d * (j + 1)) / WIRE_SAMPLES;
          seg(xLine, ya, xLine, yb);
        }
      }
      ctx.globalAlpha = 1;
    }

    // 4. 切平面：P 附近 ±0.55（归一化）的 5×5 小四边形，按深度排序后绘制
    if (showPlane && Number.isFinite(fx) && Number.isFinite(fy)) {
      const nx0 = x0 / d;
      const ny0 = y0 / d;
      const u0 = Math.max(-1, nx0 - PLANE_HALF);
      const u1 = Math.min(1, nx0 + PLANE_HALF);
      const v0 = Math.max(-1, ny0 - PLANE_HALF);
      const v1 = Math.min(1, ny0 + PLANE_HALF);
      const K = 5;
      const nodes: Array<Array<{ x: number; y: number; d: number }>> = [];
      for (let i = 0; i <= K; i += 1) {
        const u = u0 + ((u1 - u0) * i) / K;
        const row: Array<{ x: number; y: number; d: number }> = [];
        for (let j = 0; j <= K; j += 1) {
          const v = v0 + ((v1 - v0) * j) / K;
          const wz = z0 + fx * (u * d - x0) + fy * (v * d - y0);
          const nz = clamp(nzOf(wz), -1.08, 1.08);
          row.push({ x: px(u, v), y: py(u, v, nz), d: sD(u, v, nz) });
        }
        nodes.push(row);
      }
      const cells: Array<{ pts: Array<{ x: number; y: number }>; d: number }> = [];
      for (let i = 0; i < K; i += 1) {
        for (let j = 0; j < K; j += 1) {
          const a = nodes[i][j];
          const b = nodes[i + 1][j];
          const c = nodes[i + 1][j + 1];
          const e = nodes[i][j + 1];
          cells.push({ pts: [a, b, c, e], d: (a.d + b.d + c.d + e.d) / 4 });
        }
      }
      cells.sort((p, q) => p.d - q.d);
      const [tr, tg, tb] = hexToRgb(tealColor);
      for (const cell of cells) {
        ctx.beginPath();
        ctx.moveTo(cell.pts[0].x, cell.pts[0].y);
        for (let k = 1; k < cell.pts.length; k += 1) ctx.lineTo(cell.pts[k].x, cell.pts[k].y);
        ctx.closePath();
        ctx.fillStyle = `rgba(${tr}, ${tg}, ${tb}, 0.13)`;
        ctx.fill();
        ctx.strokeStyle = `rgba(${tr}, ${tg}, ${tb}, 0.25)`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }

    // 5. P 到底面（z = zMin）的竖直虚线 + 投影小点
    const nxp = x0 / d;
    const nyp = y0 / d;
    const nzp = Number.isFinite(z0) ? clamp(nzOf(z0), -1.06, 1.06) : 0;
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.25;
    ctx.strokeStyle = mutedColor;
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    ctx.moveTo(px(nxp, nyp), py(nxp, nyp, nzp));
    ctx.lineTo(px(nxp, nyp), py(nxp, nyp, -1));
    ctx.stroke();
    ctx.restore();
    ctx.globalAlpha = 0.8;
    ctx.fillStyle = mutedColor;
    ctx.beginPath();
    ctx.arc(px(nxp, nyp), py(nxp, nyp, -1), 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // 6. 两条切片曲线：y=y₀（红，x 变化）与 x=x₀（蓝，y 变化）
    const traceSlice = (alongX: boolean) => {
      ctx.beginPath();
      let started = false;
      for (let i = 0; i <= CUT_SAMPLES; i += 1) {
        const t = -d + (2 * d * i) / CUT_SAMPLES;
        const wx = alongX ? t : x0;
        const wy = alongX ? y0 : t;
        const wz = surf.f(wx, wy);
        if (!Number.isFinite(wz)) {
          started = false;
          continue;
        }
        const sxVal = px(wx / d, wy / d);
        const syVal = py(wx / d, wy / d, clamp(nzOf(wz), -1.06, 1.06));
        if (!started) {
          ctx.moveTo(sxVal, syVal);
          started = true;
        } else {
          ctx.lineTo(sxVal, syVal);
        }
      }
      ctx.stroke();
    };
    ctx.globalAlpha = 1;
    ctx.lineWidth = 3;
    ctx.strokeStyle = xColor;
    traceSlice(true);
    ctx.strokeStyle = yColor;
    traceSlice(false);

    // 7. 两条切线：沿 (1,0,fx) 与 (0,1,fy)，长度约 0.3 归一化（半长）
    const tangentSeg = (slope: number, alongX: boolean, color: string) => {
      if (!Number.isFinite(slope)) return;
      const nx0 = x0 / d;
      const ny0 = y0 / d;
      const nz0 = clamp(nzOf(z0), -1.06, 1.06);
      const gx = alongX ? 1 / d : 0;
      const gy = alongX ? 0 : 1 / d;
      const gz = (slope * 2) / zRange;
      const len = Math.hypot(gx, gy, gz) || 1;
      const ax1 = nx0 - (gx / len) * TANGENT_HALF;
      const ay1 = ny0 - (gy / len) * TANGENT_HALF;
      const az1 = nz0 - (gz / len) * TANGENT_HALF;
      const bx1 = nx0 + (gx / len) * TANGENT_HALF;
      const by1 = ny0 + (gy / len) * TANGENT_HALF;
      const bz1 = nz0 + (gz / len) * TANGENT_HALF;
      ctx.strokeStyle = shade(color, -0.28);
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(px(ax1, ay1), py(ax1, ay1, clamp(az1, -1, 1)));
      ctx.lineTo(px(bx1, by1), py(bx1, by1, clamp(bz1, -1, 1)));
      ctx.stroke();
    };
    tangentSeg(fx, true, xColor);
    tangentSeg(fy, false, yColor);

    // 8. P 点（白边圆点）
    const psx = px(nxp, nyp);
    const psy = py(nxp, nyp, nzp);
    hitRef.current = { x: psx, y: psy };
    ctx.beginPath();
    ctx.arc(psx, psy, 5.6, 0, Math.PI * 2);
    ctx.fillStyle = brandColor;
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();

    // 9. 轴标签与 P 标签（最后画，避免被曲面盖住）
    for (const axis of axisList) {
      labelAt(
        axis.label,
        px(axis.tip[0], axis.tip[1]) + axis.ox,
        py(axis.tip[0], axis.tip[1], axis.tip[2]) + axis.oy,
        inkColor,
      );
    }
    labelAt('P', psx + 12, psy - 12, inkColor);
  }, [size, theme, surface, x0, y0, showPlane, onlySlices, az, el, surf]);

  const pickSurface = (next: SurfaceKey) => {
    const nd = SURFACES[next].domain;
    const nr = Math.max(0.05, Math.round((0.85 * nd) / 0.05) * 0.05);
    setSurface(next);
    setX0((v) => clamp(v, -nr, nr));
    setY0((v) => clamp(v, -nr, nr));
  };

  const resetView = () => {
    setAz(AZ0);
    setEl(EL0);
  };

  const handleDown = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = event.currentTarget;
    canvas.setPointerCapture(event.pointerId);
    const rect = canvas.getBoundingClientRect();
    const hit = hitRef.current;
    const near = hit
      ? Math.hypot(event.clientX - rect.left - hit.x, event.clientY - rect.top - hit.y) < 16
      : false;
    const geom = geomRef.current;
    if (near && geom) {
      dragRef.current = {
        mode: 'p',
        x: event.clientX,
        y: event.clientY,
        nx: x0 / d,
        ny: y0 / d,
        cosA: geom.cosA,
        sinA: geom.sinA,
        sinE: geom.sinE,
        scale: geom.scale,
      };
    } else {
      dragRef.current = { mode: 'rot', x: event.clientX, y: event.clientY };
    }
  };

  const handleMove = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    const rx = event.clientX - drag.x;
    const ry = event.clientY - drag.y;

    if (drag.mode === 'rot') {
      drag.x = event.clientX;
      drag.y = event.clientY;
      setAz((prev) => prev + rx * 0.01);
      setEl((prev) => clamp(prev - ry * 0.0075, EL_MIN, EL_MAX));
      return;
    }

    const lim = rmax / d;
    const dnx = (drag.cosA * rx + (drag.sinA / drag.sinE) * ry) / drag.scale;
    const dny = (drag.sinA * rx - (drag.cosA / drag.sinE) * ry) / drag.scale;
    setX0(snapValue(clamp(drag.nx + dnx, -lim, lim) * d));
    setY0(snapValue(clamp(drag.ny + dny, -lim, lim) * d));
  };

  const handleUp = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    dragRef.current = null;
  };

  return (
    <section className={shell.lab} aria-label="曲面转台：偏导数切片实验">
      <div className={shell.head}>
        <p className={shell.kicker}>交互实验 · 切片与切线</p>
        <h3 className={shell.title}>曲面转台</h3>
        <p className={shell.subtitle}>拖动旋转视角 · 移动 P 点 · 看两条切片怎样在曲面上相交</p>
      </div>

      <div className={shell.body}>
        <div className={shell.controls}>
          <label className={shell.control}>
            <span className={shell.controlTop}>
              <span>曲面</span>
              <b>{SURFACE_NAME[surface]}</b>
            </span>
            <select
              className={shell.select}
              value={surface}
              onChange={(event) => pickSurface(event.target.value as SurfaceKey)}
            >
              {SURFACE_ORDER.map((key) => (
                <option key={key} value={key}>
                  {SURFACE_NAME[key]}
                </option>
              ))}
            </select>
          </label>

          <label className={shell.control}>
            <span className={shell.controlTop}>
              <span>x₀（红线：固定 y=y₀）</span>
              <b>{fmt(x0)}</b>
            </span>
            <input
              className={shell.range}
              type="range"
              min={-rmax}
              max={rmax}
              step={0.05}
              value={x0}
              onChange={(event) => setX0(Number(event.target.value))}
            />
          </label>

          <label className={shell.control}>
            <span className={shell.controlTop}>
              <span>y₀（蓝线：固定 x=x₀）</span>
              <b>{fmt(y0)}</b>
            </span>
            <input
              className={shell.range}
              type="range"
              min={-rmax}
              max={rmax}
              step={0.05}
              value={y0}
              onChange={(event) => setY0(Number(event.target.value))}
            />
          </label>
        </div>

        <div className={shell.pillRow}>
          <button
            type="button"
            className={`${shell.pill} ${showPlane ? shell.pillActive : ''}`}
            aria-pressed={showPlane}
            onClick={() => setShowPlane((prev) => !prev)}
          >
            切平面
          </button>
          <button
            type="button"
            className={`${shell.pill} ${onlySlices ? shell.pillActive : ''}`}
            aria-pressed={onlySlices}
            onClick={() => setOnlySlices((prev) => !prev)}
          >
            只看切片
          </button>
        </div>

        <div className={shell.buttonRow}>
          <button type="button" className={`${shell.button} ${shell.ghost}`} onClick={resetView}>
            复位视角
          </button>
          <span className={styles.angle}>
            方位角 {fmt(az)} rad · 仰角 {fmt(el)} rad
          </span>
        </div>

        <div className={`${shell.canvasWrap} ${styles.stage}`} ref={wrapRef}>
          <canvas
            ref={canvasRef}
            width={640}
            height={size.h}
            style={{ height: size.h, touchAction: 'none' }}
            onPointerDown={handleDown}
            onPointerMove={handleMove}
            onPointerUp={handleUp}
            onPointerCancel={handleUp}
            role="img"
            aria-label="可旋转的三维曲面，画有两条切片曲线、两条切线、切平面与 P 点"
          />
        </div>

        <div className={shell.legend}>
          <span>
            <i className={`${shell.dot} ${shell.dotX}`} aria-hidden="true" />
            红线：∂z/∂x 方向 · 固定 y = y₀
          </span>
          <span>
            <i className={`${shell.dot} ${shell.dotY}`} aria-hidden="true" />
            蓝线：∂z/∂y 方向 · 固定 x = x₀
          </span>
          <span>
            <i className={styles.dash} aria-hidden="true" />
            虚线：P 到底面的竖直投影
          </span>
        </div>

        <p className={shell.hint}>
          <span>按住画布拖动可以转视角</span>
          <span>滑块只移动 P，不改变曲面</span>
        </p>

        <div className={shell.readouts}>
          <div className={shell.readout}>
            <div className={shell.readoutK}>P = (x₀, y₀)</div>
            <div className={shell.readoutV}>{`(${fmt(x0)}, ${fmt(y0)})`}</div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>z₀ = f(x₀, y₀)</div>
            <div className={`${shell.readoutV} ${shell.teal}`}>{show(z0)}</div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>∂z/∂x（红线斜率）</div>
            <div className={`${shell.readoutV} ${shell.x}`}>{show(fx)}</div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>∂z/∂y（蓝线斜率）</div>
            <div className={`${shell.readoutV} ${shell.y}`}>{show(fy)}</div>
          </div>
          <div className={`${shell.readout} ${styles.readWide}`}>
            <div className={shell.readoutK}>走一步，高度变多少</div>
            <div className={`${shell.readoutV} ${styles.sentence}`}>
              {singular
                ? '这一点没有有限的斜率，走一步的高度变化无从谈起。'
                : `沿 x 方向走 1 步，高度约变 ${fmt(fx)}；沿 y 方向走 1 步，约变 ${fmt(fy)}。`}
            </div>
          </div>
        </div>

        {singular ? (
          <p className={`${shell.note} ${styles.warn}`}>
            圆锥面在顶点没有切平面：沿 x 正向的斜率是 +1，负向是 −1，两个单侧极限不相等，所以 ∂z/∂x 与
            ∂z/∂y 都不存在。把 P 挪离原点（x₀、y₀ 任一不为 0），偏导数就都回来了。
          </p>
        ) : null}

        <p className={shell.note}>
          偏导数是「切片」的斜率，不是曲面整体的斜率：固定 y = y₀ 切下一刀，得到一条曲线，∂z/∂x
          就是这条曲线在 P 点的切线斜率；固定 x = x₀ 再切一刀，同理得到 ∂z/∂y。曲面在这一点并没有唯一的倾斜数值，只有方向。
        </p>
      </div>
    </section>
  );
}
