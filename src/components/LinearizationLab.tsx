import React, {useMemo, useState} from 'react';
import shell from './lab/lab.module.css';
import styles from './LinearizationLab.module.css';
import {clamp, fmt} from './lab/math';
import TeX from './TeX';

type Preset = {
  key: string;
  label: string;
  short: string;
  tex: string;
  f: (x: number, y: number) => number;
  fx: (x: number, y: number) => number;
  fy: (x: number, y: number) => number;
};

const PRESETS: Preset[] = [
  {
    key: 'bowl',
    label: 'z = x² + y²',
    short: 'x² + y²',
    tex: 'z = x^{2}+y^{2}',
    f: (x, y) => x * x + y * y,
    fx: (x) => 2 * x,
    fy: (_x, y) => 2 * y,
  },
  {
    key: 'x2y',
    label: 'z = x²y',
    short: 'x²y',
    tex: 'z = x^{2}y',
    f: (x, y) => x * x * y,
    fx: (x, y) => 2 * x * y,
    fy: (x) => x * x,
  },
  {
    key: 'sincos',
    label: 'z = sin x · cos y',
    short: 'sin·cos',
    tex: 'z = \\sin x\\cos y',
    f: (x, y) => Math.sin(x) * Math.cos(y),
    fx: (x, y) => Math.cos(x) * Math.cos(y),
    fy: (x, y) => -Math.sin(x) * Math.sin(y),
  },
  {
    key: 'exp',
    label: 'z = e^(xy)',
    short: 'e^(xy)',
    tex: 'z = e^{xy}',
    f: (x, y) => Math.exp(x * y),
    fx: (x, y) => y * Math.exp(x * y),
    fy: (x, y) => x * Math.exp(x * y),
  },
];

const HS = [0.8, 0.4, 0.2, 0.1, 0.05, 0.025, 0.0125];

function fmtNum(n: number, digits = 4): string {
  if (!Number.isFinite(n)) return '--';
  if (n === 0) return '0';
  const abs = Math.abs(n);
  if (abs < Math.pow(10, -digits) || abs >= 1e5) return n.toExponential(2);
  return n.toFixed(digits).replace(/\.?0+$/, '');
}

const SW = 520;
const SH = 260;
const PAD_L = 46;
const PAD_R = 16;
const PAD_T = 18;
const PAD_B = 34;
const PW = SW - PAD_L - PAD_R;
const PH = SH - PAD_T - PAD_B;
const TSPAN = 1.3;

export default function LinearizationLab() {
  const [presetKey, setPresetKey] = useState('bowl');
  const [x0, setX0] = useState(0.8);
  const [y0, setY0] = useState(0.5);
  const [angleIdx, setAngleIdx] = useState(1);
  const [hIdx, setHIdx] = useState(0);

  const preset = PRESETS.find((item) => item.key === presetKey) ?? PRESETS[0];
  const angles = [0, Math.PI / 4, Math.PI / 2, (3 * Math.PI) / 4, Math.PI, (5 * Math.PI) / 4];
  const angleLabels = ['0', 'π/4', 'π/2', '3π/4', 'π', '5π/4'];
  const theta = angles[angleIdx];
  const cosT = Math.cos(theta);
  const sinT = Math.sin(theta);
  const h = HS[hIdx];

  const z0 = preset.f(x0, y0);
  const dfdx = preset.fx(x0, y0);
  const dfdy = preset.fy(x0, y0);
  const dx = h * cosT;
  const dy = h * sinT;
  const rho = Math.abs(h);

  const realZ = preset.f(x0 + dx, y0 + dy);
  const deltaZ = realZ - z0;
  const dz = dfdx * dx + dfdy * dy;
  const error = deltaZ - dz;
  const ratio = rho > 0 ? Math.abs(error) / (rho * rho) : 0;

  const g = (t: number) => preset.f(x0 + t * cosT, y0 + t * sinT);
  const slope = dfdx * cosT + dfdy * sinT;
  const line = (t: number) => z0 + slope * t;

  const chart = useMemo(() => {
    const samples = 80;
    const pts: Array<{ t: number; g: number; l: number }> = [];
    let lo = Infinity;
    let hi = -Infinity;
    for (let i = 0; i <= samples; i += 1) {
      const t = -TSPAN + (2 * TSPAN * i) / samples;
      const gv = g(t);
      const lv = line(t);
      if (Number.isFinite(gv)) {
        lo = Math.min(lo, gv);
        hi = Math.max(hi, gv);
      }
      if (Number.isFinite(lv)) {
        lo = Math.min(lo, lv);
        hi = Math.max(hi, lv);
      }
      pts.push({ t, g: gv, l: lv });
    }
    if (!Number.isFinite(lo) || !Number.isFinite(hi)) {
      lo = -1;
      hi = 1;
    }
    if (hi - lo < 1e-9) {
      const bump = Math.max(Math.abs(hi) * 0.2, 0.3);
      lo -= bump;
      hi += bump;
    }
    const pad = (hi - lo) * 0.12;
    lo -= pad;
    hi += pad;
    const xOf = (t: number) => PAD_L + ((t + TSPAN) / (2 * TSPAN)) * PW;
    const yOf = (v: number) => PAD_T + ((hi - v) / (hi - lo)) * PH;
    const pathOf = (key: 'g' | 'l') =>
      pts
        .filter((p) => Number.isFinite(p[key]))
        .map((p, i) => `${i === 0 ? 'M' : 'L'}${xOf(p.t).toFixed(1)} ${yOf(p[key]).toFixed(1)}`)
        .join('');
    return { lo, hi, xOf, yOf, curve: pathOf('g'), tangent: pathOf('l') };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [presetKey, x0, y0, theta]);

  const rows = useMemo(
    () =>
      HS.map((step) => {
        const sdx = step * cosT;
        const sdy = step * sinT;
        const r = step;
        const rz = preset.f(x0 + sdx, y0 + sdy) - z0;
        const linear = dfdx * sdx + dfdy * sdy;
        const err = rz - linear;
        return {
          h: step,
          delta: rz,
          dz: linear,
          err,
          ratio: r > 0 ? Math.abs(err) / (r * r) : 0,
        };
      }),
    [preset, x0, y0, z0, dfdx, dfdy, cosT, sinT],
  );

  const nextH = () => setHIdx((v) => Math.min(v + 1, HS.length - 1));
  const reset = () => {
    setHIdx(0);
    setAngleIdx(1);
  };

  const pxReal = chart.xOf(h);
  const pyReal = chart.yOf(realZ);
  const pyLinear = chart.yOf(z0 + slope * h);
  const pxBase = chart.xOf(0);
  const pyBase = chart.yOf(z0);

  return (
    <section className={shell.lab} aria-label="线性化实验台">
      <header className={shell.head}>
        <div className={shell.kicker}>INTERACTIVE · 全微分</div>
        <h2 className={shell.title}>线性化实验台</h2>
        <p className={shell.subtitle}>
          沿一个方向切一刀：真实增量 Δz、线性主部 dz 与它们之间的误差，一眼看清。
        </p>
      </header>

      <div className={shell.body}>
        <div className={shell.controls}>
          <label className={shell.control}>
            <span className={shell.controlTop}>
              函数<b>{preset.short}</b>
            </span>
            <select
              className={shell.select}
              value={presetKey}
              aria-label="选择函数"
              onChange={(event) => setPresetKey(event.target.value)}
            >
              {PRESETS.map((item) => (
                <option key={item.key} value={item.key}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>

          <label className={shell.control}>
            <span className={shell.controlTop}>
              x₀<b>{fmt(x0, 1)}</b>
            </span>
            <input
              className={shell.range}
              type="range"
              min={-1.5}
              max={1.5}
              step={0.1}
              value={x0}
              aria-label="基点横坐标 x₀"
              onChange={(event) => setX0(Number(event.target.value))}
            />
          </label>

          <label className={shell.control}>
            <span className={shell.controlTop}>
              y₀<b>{fmt(y0, 1)}</b>
            </span>
            <input
              className={shell.range}
              type="range"
              min={-1.5}
              max={1.5}
              step={0.1}
              value={y0}
              aria-label="基点纵坐标 y₀"
              onChange={(event) => setY0(Number(event.target.value))}
            />
          </label>

          <label className={shell.control}>
            <span className={shell.controlTop}>
              方向 θ<b>{angleLabels[angleIdx]}</b>
            </span>
            <input
              className={shell.range}
              type="range"
              min={0}
              max={angles.length - 1}
              step={1}
              value={angleIdx}
              aria-label="移动方向角"
              aria-valuetext={angleLabels[angleIdx]}
              onChange={(event) => setAngleIdx(Number(event.target.value))}
            />
          </label>

          <label className={`${shell.control} ${styles.spanAll}`}>
            <span className={shell.controlTop}>
              步长 h（沿方向走多远）<b>{h}</b>
            </span>
            <input
              className={shell.range}
              type="range"
              min={0}
              max={HS.length - 1}
              step={1}
              value={hIdx}
              aria-label="步长按档位递减"
              aria-valuetext={String(h)}
              onChange={(event) => setHIdx(Number(event.target.value))}
            />
          </label>
        </div>

        <p className={styles.formulaRow}>
          <span className={styles.formula}>
            <TeX tex={preset.tex} />
          </span>
          <code className={styles.formula}>
            dz = fₓΔx + f<sub>y</sub>Δy
          </code>
          <code className={styles.formula}>
            Δx = {fmtNum(dx, 3)}, Δy = {fmtNum(dy, 3)}
          </code>
        </p>

        <div className={shell.readouts}>
          <div className={shell.readout}>
            <div className={shell.readoutK}>真实增量 Δz</div>
            <div className={`${shell.readoutV} ${styles.valueBrand}`}>{fmtNum(deltaZ, 5)}</div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>线性主部 dz</div>
            <div className={`${shell.readoutV} ${styles.valueTeal}`}>{fmtNum(dz, 5)}</div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>误差 Δz − dz</div>
            <div className={`${shell.readoutV} ${styles.valueAmber}`}>{fmtNum(error, 5)}</div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>误差 / ρ²</div>
            <div className={`${shell.readoutV} ${styles.valueBrand}`}>{fmtNum(ratio, 4)}</div>
          </div>
        </div>

        <div className={styles.stage}>
          <svg
            className={styles.svg}
            viewBox={`0 0 ${SW} ${SH}`}
            role="img"
            aria-label={`沿方向 θ 的剖面：曲线是真实函数，虚线是切线性近似。在 h=${h} 处，真实高度 ${fmtNum(
              realZ,
              3,
            )}，线性近似 ${fmtNum(z0 + slope * h, 3)}。`}
          >
            <rect x={0} y={0} width={SW} height={SH} rx={12} className={styles.chartBg} />
            <line
              x1={PAD_L}
              x2={PAD_L}
              y1={PAD_T}
              y2={PAD_T + PH}
              className={styles.axis}
            />
            <line
              x1={PAD_L}
              x2={PAD_L + PW}
              y1={chart.yOf(0)}
              y2={chart.yOf(0)}
              className={styles.zeroLine}
            />
            <path d={chart.curve} className={styles.curve} />
            <path d={chart.tangent} className={styles.tangent} />

            <line
              x1={pxBase}
              x2={pxBase}
              y1={pyBase - 4}
              y2={pyBase + 4}
              className={styles.baseTick}
            />
            <circle cx={pxBase} cy={pyBase} r={4.5} className={styles.basePoint} />

            <line
              x1={pxReal}
              x2={pxReal}
              y1={Math.min(pyReal, pyLinear)}
              y2={Math.max(pyReal, pyLinear)}
              className={styles.errorBar}
            />
            <circle cx={pxReal} cy={pyLinear} r={4} className={styles.linearPoint} />
            <circle cx={pxReal} cy={pyReal} r={4.5} className={styles.realPoint} />

            <text x={PAD_L + PW - 4} y={PAD_T + 12} textAnchor="end" className={styles.legendText}>
              曲线 = 真实 g(t)
            </text>
            <text x={PAD_L + PW - 4} y={PAD_T + 26} textAnchor="end" className={styles.legendText}>
              虚线 = 切线 L(t)
            </text>
            <text x={pxReal + 6} y={clamp(pyReal - 8, PAD_T + 8, PAD_T + PH)} className={styles.noteText}>
              Δz
            </text>
            <text x={PAD_L} y={PAD_T + PH + 16} className={styles.axisText}>
              t（沿方向走过的距离）
            </text>
            <text x={PAD_L} y={PAD_T + PH + 28} className={styles.axisText}>
              g(t) = f(x₀ + t cosθ, y₀ + t sinθ)
            </text>
          </svg>
        </div>

        <div className={styles.tableWrap}>
          <table className={styles.table} aria-label="步长缩小时真实增量、线性主部与误差的变化">
            <caption className={styles.tableCaption}>
              把 h 一档档缩小：误差收缩得比 ρ 更快，所以误差 / ρ² 保持有界。
            </caption>
            <thead>
              <tr>
                <th scope="col">h = ρ</th>
                <th scope="col">Δz</th>
                <th scope="col">dz</th>
                <th scope="col">误差</th>
                <th scope="col">误差 / ρ²</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={row.h} className={index === hIdx ? styles.rowActive : undefined}>
                  <th scope="row">{row.h}</th>
                  <td>{fmtNum(row.delta, 4)}</td>
                  <td>{fmtNum(row.dz, 4)}</td>
                  <td>{fmtNum(row.err, 4)}</td>
                  <td>{fmtNum(row.ratio, 3)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className={`${shell.buttonRow} ${styles.actionRow}`}>
          <button type="button" className={shell.button} onClick={nextH}>
            让步长再小一点
          </button>
          <button type="button" className={shell.ghost} onClick={reset}>
            重置
          </button>
          <span className={styles.actionHint}>拖完滑块后，看误差列怎样比 h 收敛得更快。</span>
        </div>

        <p className={shell.note}>
          切线的高度变化就是 dz：它只用到两个偏导和 Δx、Δy。曲线真实爬升了 Δz，两者之差是被我们丢掉的二阶部分。
          当步长 ρ 变小时，这个差收缩得比 ρ 还快，记作 o(ρ)——这就是「全微分是 Δz 的线性主部」的意思。
        </p>
      </div>
    </section>
  );
}
