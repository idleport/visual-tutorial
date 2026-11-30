import React, {useEffect, useMemo, useRef, useState} from 'react';
import shell from './lab/lab.module.css';
import styles from './SliceLab.module.css';
import {SURFACES, clamp, fmt} from './lab/math';
import type {Surface, SurfaceKey} from './lab/math';

const SURFACE_ORDER: SurfaceKey[] = ['bowl', 'saddle', 'wave', 'hill', 'cone', 'plane'];

const SURFACE_TEXT: Record<SurfaceKey, {name: string; short: string}> = {
  bowl: {name: '碗面 z=x²+y²', short: '碗面'},
  saddle: {name: '马鞍面 z=x²−y²', short: '马鞍面'},
  wave: {name: '波浪面 z=sin x·cos y', short: '波浪面'},
  hill: {name: '小山丘 z=2e^(−(x²+y²)/1.6)', short: '小山丘'},
  cone: {name: '圆锥面 z=√(x²+y²)', short: '圆锥面'},
  plane: {name: '斜面 z=0.8x+0.4y', short: '斜面'},
};

const VIEW = 420;
const PAD_L = 44;
const PAD_R = 16;
const PAD_T = 18;
const PAD_B = 42;
const PLOT_W = VIEW - PAD_L - PAD_R;
const PLOT_H = VIEW - PAD_T - PAD_B;
const GRID_N = 56;
const HEAT_N = 28;
const CELL_TONES = [
  styles.cell0,
  styles.cell1,
  styles.cell2,
  styles.cell3,
  styles.cell4,
  styles.cell5,
  styles.cell6,
  styles.cell7,
  styles.cell8,
];

type ChartKind = 'x' | 'y';

type SliceChartProps = {
  kind: ChartKind;
  d: number;
  center: number;
  fixed: number;
  surf: Surface;
};

const CH_W = 360;
const CH_H = 170;
const CH_L = 34;
const CH_R = 14;
const CH_T = 14;
const CH_B = 28;
const CH_PW = CH_W - CH_L - CH_R;
const CH_PH = CH_H - CH_T - CH_B;

type Bounds = {lo: number; hi: number};

type Sample = {t: number; z: number};

function SliceChart({kind, d, center, fixed, surf}: SliceChartProps) {
  const isX = kind === 'x';

  const samples = useMemo<Sample[]>(() => {
    const out: Sample[] = [];
    for (let i = 0; i <= 120; i += 1) {
      const t = -d + (2 * d * i) / 120;
      const z = isX ? surf.f(t, fixed) : surf.f(fixed, t);
      out.push({t, z});
    }
    return out;
  }, [surf, d, fixed, isX]);

  const bounds = useMemo<Bounds>(() => {
    let lo = Infinity;
    let hi = -Infinity;
    for (let i = 0; i < samples.length; i += 1) {
      const z = samples[i].z;
      if (!Number.isFinite(z)) continue;
      if (z < lo) lo = z;
      if (z > hi) hi = z;
    }
    if (!Number.isFinite(lo) || !Number.isFinite(hi)) {
      lo = -1;
      hi = 1;
    }
    const span = hi - lo;
    const pad = span > 1e-9 ? span * 0.12 : 0.5;
    return {lo: lo - pad, hi: hi + pad};
  }, [samples]);

  const xOf = (t: number) => CH_L + ((t + d) / (2 * d)) * CH_PW;
  const yOf = (z: number) => CH_T + ((bounds.hi - z) / (bounds.hi - bounds.lo)) * CH_PH;

  const zP = isX ? surf.f(center, fixed) : surf.f(fixed, center);
  const slope = isX ? surf.fx(center, fixed) : surf.fy(fixed, center);
  const hasSlope = Number.isFinite(slope) && Number.isFinite(zP);
  const cx = xOf(center);
  const cy = Number.isFinite(zP) ? yOf(zP) : CH_T + CH_PH / 2;
  const axisY = clamp(yOf(0), CH_T, CH_T + CH_PH);

  const curve = useMemo(() => {
    let path = '';
    let started = false;
    for (let i = 0; i < samples.length; i += 1) {
      const z = samples[i].z;
      if (!Number.isFinite(z)) {
        started = false;
        continue;
      }
      path += `${started ? 'L' : 'M'}${xOf(samples[i].t).toFixed(1)} ${yOf(z).toFixed(1)}`;
      started = true;
    }
    return path;
  }, [samples, bounds]);

  let tangent: {x1: number; y1: number; x2: number; y2: number} | null = null;
  if (hasSlope) {
    const slopePx = (-slope * CH_PH * 2 * d) / ((bounds.hi - bounds.lo) * CH_PW);
    const maxLen = 112;
    const norm = Math.hypot(1, slopePx);
    const ux = 1 / norm;
    const uy = slopePx / norm;
    const left = CH_L;
    const right = CH_L + CH_PW;
    const top = CH_T;
    const bottom = CH_T + CH_PH;
    const ends: Array<[number, number]> = [];
    [1, -1].forEach((dir) => {
      const dx = dir * ux;
      const dy = dir * uy;
      let len = maxLen;
      if (dx > 1e-9) len = Math.min(len, (right - cx) / dx);
      if (dx < -1e-9) len = Math.min(len, (left - cx) / dx);
      if (dy > 1e-9) len = Math.min(len, (bottom - cy) / dy);
      if (dy < -1e-9) len = Math.min(len, (top - cy) / dy);
      len = Math.max(0, len);
      ends.push([cx + dx * len, cy + dy * len]);
    });
    tangent = {x1: ends[0][0], y1: ends[0][1], x2: ends[1][0], y2: ends[1][1]};
  }

  const slopeText = hasSlope
    ? isX
      ? `斜率 ∂z/∂x ≈ ${fmt(slope, 2)}`
      : `斜率 ∂z/∂y ≈ ${fmt(slope, 2)}`
    : '该点切线不存在';
  const aria = isX
    ? `x 方向切片：g(x)=f(x,y₀)，P 点横坐标 ${fmt(center, 2)}，${
        hasSlope ? `切线斜率约 ${fmt(slope, 2)}` : '该点切线不存在'
      }`
    : `y 方向切片：h(y)=f(x₀,y)，P 点纵坐标 ${fmt(center, 2)}，${
        hasSlope ? `切线斜率约 ${fmt(slope, 2)}` : '该点切线不存在'
      }`;

  return (
    <figure className={styles.fig}>
      <figcaption className={styles.figHead}>
        <span className={styles.figTitle}>
          {isX ? '把 y 冻在 y₀：g(x)=f(x,y₀)' : '把 x 冻在 x₀：h(y)=f(x₀,y)'}
        </span>
        <span className={`${styles.chip} ${hasSlope ? (isX ? styles.chipX : styles.chipY) : styles.chipWarn}`}>
          {slopeText}
        </span>
      </figcaption>
      <svg className={styles.chart} viewBox={`0 0 ${CH_W} ${CH_H}`} role="img" aria-label={aria}>
        <line x1={CH_L} x2={CH_L} y1={CH_T} y2={CH_T + CH_PH} className={styles.axisLine} />
        <line x1={CH_L} x2={CH_L + CH_PW} y1={axisY} y2={axisY} className={styles.axisLine} />
        <line x1={xOf(0)} x2={xOf(0)} y1={CH_T} y2={CH_T + CH_PH} className={styles.axisSoft} />
        <text x={CH_L - 5} y={CH_T + 8} textAnchor="end" className={styles.chartTick}>
          {fmt(bounds.hi, 1)}
        </text>
        <text x={CH_L - 5} y={CH_T + CH_PH - 1} textAnchor="end" className={styles.chartTick}>
          {fmt(bounds.lo, 1)}
        </text>
        <text x={CH_L + 2} y={CH_H - 7} className={styles.chartTick}>
          {fmt(-d, 1)}
        </text>
        <text x={CH_L + CH_PW} y={CH_H - 7} textAnchor="end" className={styles.chartTick}>
          {fmt(d, 1)}
        </text>
        <line x1={cx} x2={cx} y1={cy} y2={axisY} className={styles.drop} />
        <path d={curve} className={`${styles.curve} ${isX ? styles.curveX : styles.curveY}`} />
        {tangent ? (
          <line
            x1={tangent.x1}
            y1={tangent.y1}
            x2={tangent.x2}
            y2={tangent.y2}
            className={isX ? styles.tangentX : styles.tangentY}
          />
        ) : null}
        <circle cx={cx} cy={cy} r={7} className={styles.dotHalo} />
        <circle cx={cx} cy={cy} r={4} className={`${styles.dot} ${isX ? styles.dotX : styles.dotY}`} />
        <text x={clamp(cx, CH_L + 18, CH_L + CH_PW - 18)} y={axisY + 14} textAnchor="middle" className={styles.chartTick}>
          {isX ? 'x₀' : 'y₀'}
        </text>
        <text x={CH_W - 6} y={CH_H - 2} textAnchor="end" className={styles.axisLabel}>
          {isX ? 'x' : 'y'}
        </text>
      </svg>
      <p className={styles.figNote}>
        {hasSlope
          ? `切线斜率就是该点对${isX ? ' x' : ' y'}的偏导；纵轴已按采样范围归一化。`
          : '圆锥面的顶点处两个方向都不可导，所以画不出唯一的一条切线。'}
      </p>
    </figure>
  );
}

export default function SliceLab() {
  const [surfaceKey, setSurfaceKey] = useState<SurfaceKey>('bowl');
  const [x0, setX0] = useState(0.6);
  const [y0, setY0] = useState(0.45);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const draggingRef = useRef(false);

  const surf = SURFACES[surfaceKey];
  const domain = surf.domain;
  const limit = domain * 0.92;
  const sliderMax = Math.floor(limit * 20) / 20;
  const xv = clamp(x0, -sliderMax, sliderMax);
  const yv = clamp(y0, -sliderMax, sliderMax);

  useEffect(() => {
    setX0((v) => clamp(v, -sliderMax, sliderMax));
    setY0((v) => clamp(v, -sliderMax, sliderMax));
  }, [sliderMax]);

  const field = useMemo(() => {
    const step = (2 * domain) / GRID_N;
    const values: number[][] = [];
    let lo = Infinity;
    let hi = -Infinity;
    for (let j = 0; j <= GRID_N; j += 1) {
      const row: number[] = [];
      for (let i = 0; i <= GRID_N; i += 1) {
        const z = surf.f(-domain + i * step, -domain + j * step);
        row.push(z);
        if (Number.isFinite(z)) {
          if (z < lo) lo = z;
          if (z > hi) hi = z;
        }
      }
      values.push(row);
    }
    if (!Number.isFinite(lo) || !Number.isFinite(hi) || hi - lo < 1e-9) {
      lo = -1;
      hi = 1;
    }
    return {values, lo, hi};
  }, [surf, domain]);

  const contours = useMemo(() => {
    const paths: string[] = [];
    const {values, lo, hi} = field;
    const scale = hi - lo;
    const xPx = (gx: number) => PAD_L + (gx / GRID_N) * PLOT_W;
    const yPx = (gy: number) => PAD_T + PLOT_H - (gy / GRID_N) * PLOT_H;

    for (let k = 1; k <= 7; k += 1) {
      const level = lo + (scale * k) / 8;
      let d = '';
      for (let j = 0; j < GRID_N; j += 1) {
        for (let i = 0; i < GRID_N; i += 1) {
          const a = values[j][i];
          const b = values[j][i + 1];
          const c = values[j + 1][i + 1];
          const e = values[j + 1][i];
          if (
            !Number.isFinite(a) ||
            !Number.isFinite(b) ||
            !Number.isFinite(c) ||
            !Number.isFinite(e)
          ) {
            continue;
          }

          const bit =
            (a > level ? 1 : 0) | (b > level ? 2 : 0) | (c > level ? 4 : 0) | (e > level ? 8 : 0);
          if (bit === 0 || bit === 15) continue;

          const safe = (value: number) => (Math.abs(value) < 1e-12 ? 0.5 : value);
          const tb = clamp(safe((level - a) / (b - a)), 0, 1);
          const tr = clamp(safe((level - b) / (c - b)), 0, 1);
          const tt = clamp(safe((level - e) / (c - e)), 0, 1);
          const tl = clamp(safe((level - a) / (e - a)), 0, 1);

          const left: [number, number] = [i, j + tl];
          const bottom: [number, number] = [i + tb, j];
          const right: [number, number] = [i + 1, j + tr];
          const top: [number, number] = [i + tt, j + 1];

          const pairs: Array<[[number, number], [number, number]]> = [];
          if (bit === 1) pairs.push([left, bottom]);
          else if (bit === 2) pairs.push([bottom, right]);
          else if (bit === 3) pairs.push([left, right]);
          else if (bit === 4) pairs.push([right, top]);
          else if (bit === 5) {
            pairs.push([left, top]);
            pairs.push([bottom, right]);
          } else if (bit === 6) pairs.push([bottom, top]);
          else if (bit === 7) pairs.push([left, top]);
          else if (bit === 8) pairs.push([top, left]);
          else if (bit === 9) pairs.push([top, bottom]);
          else if (bit === 10) {
            pairs.push([left, bottom]);
            pairs.push([top, right]);
          } else if (bit === 11) pairs.push([top, right]);
          else if (bit === 12) pairs.push([left, right]);
          else if (bit === 13) pairs.push([right, bottom]);
          else if (bit === 14) pairs.push([left, bottom]);

          for (let p = 0; p < pairs.length; p += 1) {
            const one = pairs[p][0];
            const two = pairs[p][1];
            d += `M${xPx(one[0]).toFixed(1)} ${yPx(one[1]).toFixed(1)}L${xPx(two[0]).toFixed(1)} ${yPx(
              two[1],
            ).toFixed(1)}`;
          }
        }
      }
      if (d) paths.push(d);
    }
    return paths;
  }, [field]);

  const heat = useMemo(() => {
    const span = field.hi - field.lo;
    const step = (2 * domain) / HEAT_N;
    const cells: Array<{i: number; j: number; tone: number}> = [];
    for (let j = 0; j < HEAT_N; j += 1) {
      for (let i = 0; i < HEAT_N; i += 1) {
        const z = surf.f(-domain + (i + 0.5) * step, -domain + (j + 0.5) * step);
        const t = span > 1e-12 ? (z - field.lo) / span : 0.5;
        const tone = Number.isFinite(t) ? clamp(Math.round(t * 8), 0, 8) : 4;
        cells.push({i, j, tone});
      }
    }
    return cells;
  }, [surf, domain, field]);

  const heatLayer = useMemo(() => {
    const w = PLOT_W / HEAT_N;
    const h = PLOT_H / HEAT_N;
    return heat.map((cell) => (
      <rect
        key={`${cell.i}-${cell.j}`}
        x={PAD_L + cell.i * w}
        y={PAD_T + (HEAT_N - 1 - cell.j) * h}
        width={w + 0.35}
        height={h + 0.35}
        className={CELL_TONES[cell.tone]}
      />
    ));
  }, [heat]);

  const z0 = surf.f(xv, yv);
  const fx = surf.fx(xv, yv);
  const fy = surf.fy(xv, yv);
  const fxText = Number.isFinite(fx) ? fmt(fx, 2) : '不存在';
  const fyText = Number.isFinite(fy) ? fmt(fy, 2) : '不存在';
  const hasGradient = Number.isFinite(fx) && Number.isFinite(fy);
  const fxAbs = Math.abs(fx);
  const fyAbs = Math.abs(fy);

  let steep = '原点处两个偏导都不存在，方向无法比较';
  if (hasGradient) {
    if (fxAbs < 1e-9 && fyAbs < 1e-9) {
      steep = '两个方向都几乎水平，高度几乎不变';
    } else if (Math.abs(fxAbs - fyAbs) < 1e-6) {
      steep = `两个方向一样陡（每走 1，高度约变 ${fmt(fxAbs, 2)}）`;
    } else if (fxAbs > fyAbs) {
      steep = `沿 x 方向更陡（每走 1，高度约变 ${fmt(fxAbs, 2)}）`;
    } else {
      steep = `沿 y 方向更陡（每走 1，高度约变 ${fmt(fyAbs, 2)}）`;
    }
  }

  const px = (x: number) => PAD_L + ((x + domain) / (2 * domain)) * PLOT_W;
  const py = (y: number) => PAD_T + ((domain - y) / (2 * domain)) * PLOT_H;

  const pointX = px(xv);
  const pointY = py(yv);
  const tickText = (value: number) => fmt(value, 1);

  const moveTo = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const localX = ((clientX - rect.left) / rect.width) * VIEW;
    const localY = ((clientY - rect.top) / rect.height) * VIEW;
    const mx = ((localX - PAD_L) / PLOT_W) * 2 * domain - domain;
    const my = domain - ((localY - PAD_T) / PLOT_H) * 2 * domain;
    setX0(clamp(mx, -sliderMax, sliderMax));
    setY0(clamp(my, -sliderMax, sliderMax));
  };

  return (
    <section className={shell.lab} aria-label="切片实验台">
      <header className={shell.head}>
        <div className={shell.kicker}>INTERACTIVE · 切片</div>
        <h2 className={shell.title}>切片实验台</h2>
        <p className={shell.subtitle}>
          拖动平面上的 P 点，或滑动 x₀ / y₀，观察两条切片如何变成两条一元函数曲线。
        </p>
      </header>

      <div className={shell.body}>
        <div className={shell.controls}>
          <label className={shell.control}>
            <span className={shell.controlTop}>
              曲面<b>{SURFACE_TEXT[surfaceKey].short}</b>
            </span>
            <select
              className={shell.select}
              value={surfaceKey}
              aria-label="选择曲面"
              onChange={(event) => setSurfaceKey(event.target.value as SurfaceKey)}
            >
              {SURFACE_ORDER.map((key) => (
                <option key={key} value={key}>
                  {SURFACE_TEXT[key].name}
                </option>
              ))}
            </select>
          </label>

          <label className={shell.control}>
            <span className={shell.controlTop}>
              x₀<b>{fmt(xv, 2)}</b>
            </span>
            <input
              className={shell.range}
              type="range"
              min={-sliderMax}
              max={sliderMax}
              step={0.05}
              value={xv}
              aria-label="x₀：蓝线的位置"
              onChange={(event) => setX0(Number(event.target.value))}
            />
          </label>

          <label className={shell.control}>
            <span className={shell.controlTop}>
              y₀<b>{fmt(yv, 2)}</b>
            </span>
            <input
              className={shell.range}
              type="range"
              min={-sliderMax}
              max={sliderMax}
              step={0.05}
              value={yv}
              aria-label="y₀：红线的位置"
              onChange={(event) => setY0(Number(event.target.value))}
            />
          </label>
        </div>

        <div className={`${shell.grid2} ${styles.stage}`}>
          <div className={styles.leftCol}>
            <figure className={styles.figure}>
              <svg
                ref={svgRef}
                className={styles.plot}
                viewBox={`0 0 ${VIEW} ${VIEW}`}
                role="img"
                aria-label={`俯视图：x₀ 为 ${fmt(xv, 2)}，y₀ 为 ${fmt(yv, 2)}。红线是固定 y 的切片，蓝线是固定 x 的切片。拖动可以移动 P 点。`}
                onPointerDown={(event) => {
                  draggingRef.current = true;
                  event.currentTarget.setPointerCapture(event.pointerId);
                  moveTo(event.clientX, event.clientY);
                }}
                onPointerMove={(event) => {
                  if (draggingRef.current) moveTo(event.clientX, event.clientY);
                }}
                onPointerUp={(event) => {
                  draggingRef.current = false;
                  if (event.currentTarget.hasPointerCapture(event.pointerId)) {
                    event.currentTarget.releasePointerCapture(event.pointerId);
                  }
                }}
                onPointerCancel={(event) => {
                  draggingRef.current = false;
                  if (event.currentTarget.hasPointerCapture(event.pointerId)) {
                    event.currentTarget.releasePointerCapture(event.pointerId);
                  }
                }}
                onLostPointerCapture={() => {
                  draggingRef.current = false;
                }}
              >
                {heatLayer}

                {contours.map((d, index) => (
                  <path key={index} d={d} className={styles.contour} />
                ))}

                <rect x={PAD_L} y={PAD_T} width={PLOT_W} height={PLOT_H} className={styles.frame} />

                <g aria-hidden="true">
                  <rect
                    x={PAD_L + 9}
                    y={PAD_T + 9}
                    width={124}
                    height={48}
                    rx={8}
                    className={styles.legendBg}
                  />
                  <line x1={PAD_L + 18} x2={PAD_L + 38} y1={PAD_T + 25} y2={PAD_T + 25} className={styles.sliceX} />
                  <text x={PAD_L + 45} y={PAD_T + 28.5} className={styles.legendText}>
                    沿 x 切片
                  </text>
                  <line x1={PAD_L + 18} x2={PAD_L + 38} y1={PAD_T + 43} y2={PAD_T + 43} className={styles.sliceY} />
                  <text x={PAD_L + 45} y={PAD_T + 46.5} className={styles.legendText}>
                    沿 y 切片
                  </text>
                </g>

                <line
                  x1={PAD_L}
                  x2={PAD_L + PLOT_W}
                  y1={PAD_T + PLOT_H / 2}
                  y2={PAD_T + PLOT_H / 2}
                  className={styles.tickMark}
                />
                <line
                  x1={PAD_L + PLOT_W / 2}
                  x2={PAD_L + PLOT_W / 2}
                  y1={PAD_T}
                  y2={PAD_T + PLOT_H}
                  className={styles.tickMark}
                />

                <line x1={PAD_L} x2={PAD_L + PLOT_W} y1={pointY} y2={pointY} className={styles.sliceHalo} />
                <line x1={pointX} x2={pointX} y1={PAD_T} y2={PAD_T + PLOT_H} className={styles.sliceHalo} />
                <line x1={PAD_L} x2={PAD_L + PLOT_W} y1={pointY} y2={pointY} className={styles.sliceX} />
                <line x1={pointX} x2={pointX} y1={PAD_T} y2={PAD_T + PLOT_H} className={styles.sliceY} />

                <text
                  x={PAD_L + PLOT_W - 5}
                  y={clamp(pointY - 7, PAD_T + 12, PAD_T + PLOT_H - 4)}
                  textAnchor="end"
                  className={`${styles.sliceLabelX} ${styles.halo}`}
                >
                  y = y₀
                </text>
                <text
                  x={clamp(pointX + 7, PAD_L + 4, PAD_L + PLOT_W - 44)}
                  y={PAD_T + 14}
                  className={`${styles.sliceLabelY} ${styles.halo}`}
                >
                  x = x₀
                </text>

                <ellipse cx={pointX + 1} cy={pointY + 3} rx={9} ry={6.5} className={styles.pShadow} />
                <circle cx={pointX} cy={pointY} r={8} className={styles.pRing} />
                <circle cx={pointX} cy={pointY} r={3} className={styles.pCore} />

                <g aria-hidden="true">
                  <line x1={PAD_L} x2={PAD_L} y1={PAD_T} y2={PAD_T + PLOT_H} className={styles.axisLine} />
                  <line
                    x1={PAD_L}
                    x2={PAD_L + PLOT_W}
                    y1={PAD_T + PLOT_H}
                    y2={PAD_T + PLOT_H}
                    className={styles.axisLine}
                  />
                  {[-domain, 0, domain].map((value, index) => (
                    <text
                      key={`x-${index}`}
                      x={px(value)}
                      y={PAD_T + PLOT_H + 16}
                      textAnchor={index === 0 ? 'start' : index === 2 ? 'end' : 'middle'}
                      className={styles.tick}
                    >
                      {tickText(value)}
                    </text>
                  ))}
                  {[-domain, 0, domain].map((value, index) => (
                    <text
                      key={`y-${index}`}
                      x={PAD_L - 7}
                      y={py(value) + 3}
                      textAnchor="end"
                      className={styles.tick}
                    >
                      {tickText(value)}
                    </text>
                  ))}
                  <text x={PAD_L + PLOT_W + 6} y={PAD_T + PLOT_H + 16} className={styles.axisLetter}>
                    x
                  </text>
                  <text x={PAD_L - 8} y={PAD_T - 4} textAnchor="end" className={styles.axisLetter}>
                    y
                  </text>
                </g>


                <text
                  x={clamp(pointX + 12, PAD_L + 2, PAD_L + PLOT_W - 12)}
                  y={clamp(pointY - 11, PAD_T + 12, PAD_T + PLOT_H - 4)}
                  className={`${styles.pLabel} ${styles.halo}`}
                >
                  P
                </text>
              </svg>
              <figcaption className={styles.caption}>
                俯视图：颜色由浅青到沙金，z 由低到高；细线是等高线。
              </figcaption>
            </figure>
          </div>

          <div className={styles.charts}>
            <SliceChart kind="x" d={domain} center={xv} fixed={yv} surf={surf} />
            <SliceChart kind="y" d={domain} center={yv} fixed={xv} surf={surf} />
          </div>
        </div>

        <div className={shell.readouts}>
          <div className={shell.readout}>
            <div className={shell.readoutK}>z₀ = f(x₀, y₀)</div>
            <div className={`${shell.readoutV} ${shell.teal}`}>{fmt(z0, 2)}</div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>∂z/∂x（y 冻住）</div>
            <div className={`${shell.readoutV} ${shell.x}`}>{fxText}</div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>∂z/∂y（x 冻住）</div>
            <div className={`${shell.readoutV} ${shell.y}`}>{fyText}</div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>P 处最陡的坐标方向</div>
            <div className={`${shell.readoutV} ${styles.steep}`}>{steep}</div>
          </div>
        </div>

        <p className={shell.hint}>
          <span>拖动俯视图中的 P，或滑动滑块；红线上高度变化率就是 ∂z/∂x，蓝线上的是 ∂z/∂y。</span>
        </p>
        <p className={shell.note}>
          切片不是把曲面切掉，而是把另一条路封住：只允许 x 变，y 必须一直是 y₀；只允许 y 变时，x 就停在 x₀。
        </p>
      </div>
    </section>
  );
}
