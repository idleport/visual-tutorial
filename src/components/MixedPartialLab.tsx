import React, { useMemo, useState } from 'react';
import shell from './lab/lab.module.css';
import styles from './MixedPartialLab.module.css';
import TeX from './TeX';

type Preset = {
  id: string;
  label: string;
  tex: string;
  latex?: string;
  f: (x: number, y: number) => number;
  fxyTex: string;
  fyxTex: string;
  value: (x: number, y: number) => { fxy: number; fyx: number } | null;
  counter?: boolean;
  defaultX: number;
  defaultY: number;
  outside?: (x: number, y: number) => boolean;
};

const PRESETS: Preset[] = [
  {
    id: 'poly',
    label: 'f = x²y + y³',
    tex: 'x²y + y³',
    f: (x, y) => x * x * y + y * y * y,
    fxyTex: '2x',
    fyxTex: '2x',
    value: (x) => ({ fxy: 2 * x, fyx: 2 * x }),
    defaultX: 0.5,
    defaultY: 0.6,
  },
  {
    id: 'trig',
    label: 'f = sin x · cos y',
    tex: 'sin x · cos y',
    f: (x, y) => Math.sin(x) * Math.cos(y),
    fxyTex: '−cos x · sin y',
    fyxTex: '−cos x · sin y',
    value: (x, y) => ({ fxy: -Math.cos(x) * Math.sin(y), fyx: -Math.cos(x) * Math.sin(y) }),
    defaultX: 0.5,
    defaultY: 0.6,
  },
  {
    id: 'exp',
    label: 'f = e^(xy)',
    tex: 'e^(xy)',
    f: (x, y) => Math.exp(x * y),
    fxyTex: '(1 + xy) · e^(xy)',
    fyxTex: '(1 + xy) · e^(xy)',
    value: (x, y) => {
      const e = Math.exp(x * y);
      return { fxy: (1 + x * y) * e, fyx: (1 + x * y) * e };
    },
    defaultX: 0.5,
    defaultY: 0.6,
  },
];

const LOG_PRESET: Preset = {
  id: 'log',
  label: 'f = ln（x² + y²）',
  tex: 'ln（x² + y²）',
  f: (x, y) => Math.log(x * x + y * y),
  fxyTex: '−4xy /（x² + y²）²',
  fyxTex: '−4xy /（x² + y²）²',
  value: (x, y) => {
    const r = x * x + y * y;
    const v = (-4 * x * y) / (r * r);
    return { fxy: v, fyx: v };
  },
  defaultX: 0.6,
  defaultY: 0.7,
  outside: (x, y) => x * x + y * y < 0.04,
};

const COUNTER_PRESET: Preset = {
  id: 'counter',
  label: 'f = xy（x² − y²）/（x² + y²），原点补 0',
  tex: 'xy（x² − y²）/（x² + y²）',
  latex: '\\frac{xy(x^2-y^2)}{x^2+y^2}',
  f: (x, y) => {
    const r = x * x + y * y;
    if (r === 0) return 0;
    return (x * y * (x * x - y * y)) / r;
  },
  fxyTex: '原点 −1；其余点与 f_yx 相等',
  fyxTex: '原点 1；其余点与 f_xy 相等',
  value: (x, y) => {
    if (Math.abs(x) < 1e-9 && Math.abs(y) < 1e-9) return { fxy: -1, fyx: 1 };
    return null;
  },
  counter: true,
  defaultX: 0,
  defaultY: 0,
};

const ALL_PRESETS: Preset[] = [...PRESETS, LOG_PRESET, COUNTER_PRESET];

const SUP = ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹', '⁻'];

function supNum(value: number): string {
  return String(value)
    .split('')
    .map((ch) => (ch === '-' ? '⁻' : SUP[Number(ch)] ?? ch))
    .join('');
}

const INNER_H = 1e-4;
const OUTER_ETA = 1e-3;
const ORIGIN_ETA = 0.01;

function dx(f: (x: number, y: number) => number, x: number, y: number, h: number): number {
  return (f(x + h, y) - f(x - h, y)) / (2 * h);
}

function dy(f: (x: number, y: number) => number, x: number, y: number, h: number): number {
  return (f(x, y + h) - f(x, y - h)) / (2 * h);
}

function d2(
  f: (x: number, y: number) => number,
  x: number,
  y: number,
  eta: number,
  h: number,
): { fxy: number; fyx: number } {
  const fxy = (dx(f, x, y + eta, h) - dx(f, x, y - eta, h)) / (2 * eta);
  const fyx = (dy(f, x + eta, y, h) - dy(f, x - eta, y, h)) / (2 * eta);
  return { fxy, fyx };
}

function fmtValue(value: number, digits = 4): string {
  if (!Number.isFinite(value)) return '—';
  return value.toFixed(digits).replace('-', '−');
}

function fmtCoord(value: number): string {
  return value.toFixed(2).replace('-', '−');
}

function fmtShort(value: number): string {
  const rounded = Number(value.toFixed(4));
  return String(rounded).replace('-', '−');
}

function sci(value: number): string {
  if (!Number.isFinite(value)) return '—';
  if (value === 0) return '0';
  const abs = Math.abs(value);
  if (abs >= 0.01 && abs < 1000) return fmtValue(value, 4);
  const exp = Math.floor(Math.log10(abs));
  const mant = value / 10 ** exp;
  return `${mant.toFixed(1).replace('-', '−')}×10${supNum(exp)}`;
}

export default function MixedPartialLab() {
  const [presetId, setPresetId] = useState('poly');
  const [x0, setX0] = useState(0.5);
  const [y0, setY0] = useState(0.6);
  const [hover, setHover] = useState<'xy' | 'yx' | null>(null);

  const preset = ALL_PRESETS.find((item) => item.id === presetId) ?? ALL_PRESETS[0];
  const blocked = preset.outside ? preset.outside(x0, y0) : false;
  const atOrigin = preset.counter === true && Math.abs(x0) < 1e-9 && Math.abs(y0) < 1e-9;

  const numeric = useMemo(() => {
    if (blocked) return null;
    const eta = atOrigin ? ORIGIN_ETA : OUTER_ETA;
    const result = d2(preset.f, x0, y0, eta, INNER_H);
    if (!Number.isFinite(result.fxy) || !Number.isFinite(result.fyx)) return null;
    return result;
  }, [preset, x0, y0, blocked, atOrigin]);

  const analytic = preset.value(x0, y0);
  const diff = numeric ? Math.abs(numeric.fxy - numeric.fyx) : NaN;
  const equal = numeric ? diff <= 2e-3 * (1 + Math.abs(numeric.fxy)) : false;

  const onPresetChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const next = ALL_PRESETS.find((item) => item.id === event.target.value);
    setPresetId(event.target.value);
    if (next) {
      setX0(next.defaultX);
      setY0(next.defaultY);
    }
  };

  return (
    <div className={`${shell.lab} ${styles.lab}`}>
      <div className={shell.head}>
        <div className={shell.kicker}>INTERACTIVE · 高阶</div>
        <h3 className={shell.title}>混合偏导实验室</h3>
        <p className={shell.subtitle}>
          先对 x 再对 y，和先对 y 再对 x，结果一样吗？绝大多数时候一样，但“绝大多数”不是“永远”。
        </p>
      </div>

      <div className={shell.body}>
        <div className={styles.selectorRow}>
          <div className={styles.selectorBlock}>
            <label className={styles.label} htmlFor="mixed-preset">
              函数预设
            </label>
            <select
              id="mixed-preset"
              className={shell.select}
              value={presetId}
              onChange={onPresetChange}
            >
              {ALL_PRESETS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
          <div className={styles.currentFormula}>
            <span className={styles.formulaK}>f(x, y) =</span>
            <span className={styles.formulaV}>{preset.latex ? <TeX tex={preset.latex} /> : preset.tex}</span>
            {preset.counter && <span className={styles.counterTag}>反例</span>}
          </div>
        </div>

        <div className={shell.controls}>
          <label className={shell.control} htmlFor="mixed-x0">
            <span className={shell.controlTop}>
              <span>x₀</span>
              <b>{fmtCoord(x0)}</b>
            </span>
            <input
              id="mixed-x0"
              className={shell.range}
              type="range"
              min={-1.2}
              max={1.2}
              step={0.05}
              value={x0}
              onChange={(e) => setX0(Number(e.target.value))}
            />
          </label>
          <label className={shell.control} htmlFor="mixed-y0">
            <span className={shell.controlTop}>
              <span>y₀</span>
              <b>{fmtCoord(y0)}</b>
            </span>
            <input
              id="mixed-y0"
              className={shell.range}
              type="range"
              min={-1.2}
              max={1.2}
              step={0.05}
              value={y0}
              onChange={(e) => setY0(Number(e.target.value))}
            />
          </label>
        </div>

        <div className={styles.workspace}>
          <div className={styles.cardsCol}>
            <div className={shell.readouts}>
              <div
                className={`${shell.readout} ${hover === 'xy' ? styles.readoutActive : ''}`}
                onMouseEnter={() => setHover('xy')}
                onMouseLeave={() => setHover(null)}
              >
                <div className={shell.readoutK}>
                  f<sub>xy</sub> ≈ · 先 x 后 y
                </div>
                <div className={`${shell.readoutV} ${styles.num}`}>
                  {numeric ? fmtValue(numeric.fxy) : '—'}
                </div>
              </div>
              <div
                className={`${shell.readout} ${hover === 'yx' ? styles.readoutActive : ''}`}
                onMouseEnter={() => setHover('yx')}
                onMouseLeave={() => setHover(null)}
              >
                <div className={shell.readoutK}>
                  f<sub>yx</sub> ≈ · 先 y 后 x
                </div>
                <div className={`${shell.readoutV} ${styles.num}`}>
                  {numeric ? fmtValue(numeric.fyx) : '—'}
                </div>
              </div>
              <div className={shell.readout}>
                <div className={shell.readoutK}>差值 |f_xy − f_yx|</div>
                <div className={`${shell.readoutV} ${styles.numAmber}`}>
                  {numeric ? sci(diff) : '—'}
                </div>
              </div>
            </div>
            <div className={styles.badgeRow} aria-live="polite">
              {!numeric && (
                <span className={`${styles.badge} ${styles.badgeMuted}`}>
                  该点不在定义域：把 x₀ 或 y₀ 拖开。
                </span>
              )}
              {numeric && equal && (
                <span className={`${styles.badge} ${styles.badgeEqual}`}>
                  <span className={styles.badgeSym}>=</span>
                  数值上相等（差 {sci(diff)}，来自离散误差）
                </span>
              )}
              {numeric && !equal && (
                <span className={`${styles.badge} ${styles.badgeDiff}`}>
                  <span className={styles.badgeSym}>≠</span>
                  不相等！（差 {sci(diff)}，不是离散误差）
                </span>
              )}
            </div>

            <div className={styles.analytic}>
              <div className={styles.analyticHead}>解析值</div>
              <div className={styles.analyticRow}>
                <span className={styles.analyticK}>
                  f<sub>xy</sub> = (f<sub>x</sub>)<sub>y</sub>
                </span>
                <span className={styles.analyticFormula}>{preset.fxyTex}</span>
              </div>
              <div className={styles.analyticRow}>
                <span className={styles.analyticK}>
                  f<sub>yx</sub> = (f<sub>y</sub>)<sub>x</sub>
                </span>
                <span className={styles.analyticFormula}>{preset.fyxTex}</span>
              </div>
              <div className={styles.analyticPoint}>
                <span>
                  在 P = ({fmtCoord(x0)}, {fmtCoord(y0)})
                </span>
                <span className={styles.analyticPointV}>
                  {analytic && Number.isFinite(analytic.fxy)
                    ? `f_xy = ${fmtShort(analytic.fxy)}，f_yx = ${fmtShort(analytic.fyx)}`
                    : preset.counter
                      ? '相等（连续区域）'
                      : '—'}
                </span>
              </div>
            </div>

            {preset.counter && (
              <p className={styles.originNote}>
                {atOrigin
                  ? '此刻 P 就在原点：解析值是 −1 与 1，差 2 是真正的分歧，不是离散误差。'
                  : '只有原点处两条顺序会“吵架”；离开原点就握手言和（解析值相等）。'}
              </p>
            )}
          </div>

          <div className={styles.diagramCol}>
            <div className={styles.diagramTitle}>两条求导路线</div>
            <div className={styles.diagramWrap}>
              <svg
                className={styles.diagram}
                viewBox="0 0 380 200"
                role="img"
                aria-label="混合偏导路线示意：f 先对 x 再对 y，或先对 y 再对 x，两条路线都应汇到同一个值"
              >
                <defs>
                  <marker
                    id="mixed-arrow"
                    markerWidth="7"
                    markerHeight="7"
                    refX="6"
                    refY="3.5"
                    orient="auto"
                  >
                    <path className={styles.arrowHead} d="M0 0 L7 3.5 L0 7 Z" />
                  </marker>
                </defs>

                <rect className={styles.node} x={18} y={83} width={68} height={34} rx={9} />
                <text className={styles.nodeLabel} x={52} y={105} textAnchor="middle">
                  f
                </text>

                <g
                  className={hover === 'xy' ? styles.routeActive : styles.route}
                  onMouseEnter={() => setHover('xy')}
                  onMouseLeave={() => setHover(null)}
                  onFocus={() => setHover('xy')}
                  onBlur={() => setHover(null)}
                  tabIndex={0}
                  role="group"
                  aria-label="路线：先对 x，再对 y"
                >
                  <path
                    className={styles.arrow}
                    d="M86 100 H108 V42 H124"
                    markerEnd="url(#mixed-arrow)"
                  />
                  <text className={styles.stepLabel} x={114} y={58}>
                    对 x
                  </text>
                  <path className={styles.arrow} d="M200 42 H246" markerEnd="url(#mixed-arrow)" />
                  <text className={styles.stepLabel} x={223} y={33} textAnchor="middle">
                    对 y
                  </text>
                  <rect className={styles.node} x={130} y={25} width={70} height={34} rx={9} />
                  <text className={styles.nodeLabel} x={165} y={47} textAnchor="middle">
                    f
                    <tspan dy={3} fontSize={9}>
                      x
                    </tspan>
                  </text>
                  <rect className={styles.node} x={250} y={25} width={80} height={34} rx={9} />
                  <text className={styles.nodeLabel} x={290} y={47} textAnchor="middle">
                    f
                    <tspan dy={3} fontSize={9}>
                      xy
                    </tspan>
                  </text>
                  <path className={styles.arrow} d="M330 42 H342 V86" markerEnd="url(#mixed-arrow)" />
                </g>

                <g
                  className={hover === 'yx' ? styles.routeActive : styles.route}
                  onMouseEnter={() => setHover('yx')}
                  onMouseLeave={() => setHover(null)}
                  onFocus={() => setHover('yx')}
                  onBlur={() => setHover(null)}
                  tabIndex={0}
                  role="group"
                  aria-label="路线：先对 y，再对 x"
                >
                  <path
                    className={styles.arrow}
                    d="M86 100 H108 V158 H124"
                    markerEnd="url(#mixed-arrow)"
                  />
                  <text className={styles.stepLabel} x={114} y={174}>
                    对 y
                  </text>
                  <path className={styles.arrow} d="M200 158 H246" markerEnd="url(#mixed-arrow)" />
                  <text className={styles.stepLabel} x={223} y={151} textAnchor="middle">
                    对 x
                  </text>
                  <rect className={styles.node} x={130} y={141} width={70} height={34} rx={9} />
                  <text className={styles.nodeLabel} x={165} y={163} textAnchor="middle">
                    f
                    <tspan dy={3} fontSize={9}>
                      y
                    </tspan>
                  </text>
                  <rect className={styles.node} x={250} y={141} width={80} height={34} rx={9} />
                  <text className={styles.nodeLabel} x={290} y={163} textAnchor="middle">
                    f
                    <tspan dy={3} fontSize={9}>
                      yx
                    </tspan>
                  </text>
                  <path
                    className={styles.arrow}
                    d="M330 158 H342 V114"
                    markerEnd="url(#mixed-arrow)"
                  />
                </g>

                <circle className={styles.qCircle} cx={350} cy={100} r={15} />
                <text className={styles.qText} x={350} y={106} textAnchor="middle">
                  ?
                </text>
                <text className={styles.qCaption} x={350} y={136} textAnchor="middle">
                  相等？
                </text>
              </svg>
            </div>
            <p className={styles.diagramHint}>
              悬停一条路线，会同时点亮对应的数值卡。两条路线的终点，本该是同一个数。
            </p>
          </div>
        </div>

        <div className={shell.note}>
          <b>Clairaut / Schwarz 定理：</b>若 f<sub>xy</sub> 与 f<sub>yx</sub> 在点 P
          的某邻域内存在，且在 P 点连续，则 f<sub>xy</sub>(P) = f<sub>yx</sub>(P)。
          这里的“连续”是条件，不是装饰。反例中两个混合偏导在原点都不连续，所以换一条求导顺序，答案就换了。
          <br />
          <b>记号约定：</b>本教程 f<sub>xy</sub> = (f<sub>x</sub>)<sub>y</sub>，先 x 后
          y；有的书 ∂²z/∂x∂y 顺序相反，读题看定义。
        </div>

        <p className={styles.hint}>
          <span>拖动 x₀ / y₀；在反例里把点拖回原点，看两个数怎样从相同变成 −1 和 1。</span>
        </p>
      </div>
    </div>
  );
}
