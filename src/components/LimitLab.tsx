import React, {useEffect, useMemo, useState} from 'react';
import shell from './lab/lab.module.css';
import styles from './LimitLab.module.css';
import {clamp} from './lab/math';
import TeX from './TeX';

const HS = [1, 0.5, 0.25, 0.1, 0.05, 0.01, 0.005, 0.001, 0.0001];

type Axis = 'x' | 'y';

type Preset = {
  key: string;
  label: string;
  short: string;
  tex: string;
  dxTex: string;
  dyTex: string;
  f: (x: number, y: number) => number;
  fx: (x: number, y: number) => number;
  fy: (x: number, y: number) => number;
};

const PRESETS: Preset[] = [
  {
    key: 'x2y',
    label: 'z = x²y',
    short: 'x²y',
    tex: 'z = x^{2}y',
    dxTex: '\\frac{\\partial z}{\\partial x} = 2xy',
    dyTex: '\\frac{\\partial z}{\\partial y} = x^{2}',
    f: (x, y) => x * x * y,
    fx: (x, y) => 2 * x * y,
    fy: (x, y) => x * x,
  },
  {
    key: 'sincos',
    label: 'z = sin x · cos y',
    short: 'sin·cos',
    tex: 'z = \\sin x\\,\\cos y',
    dxTex: '\\frac{\\partial z}{\\partial x} = \\cos x\\,\\cos y',
    dyTex: '\\frac{\\partial z}{\\partial y} = -\\sin x\\,\\sin y',
    f: (x, y) => Math.sin(x) * Math.cos(y),
    fx: (x, y) => Math.cos(x) * Math.cos(y),
    fy: (x, y) => -Math.sin(x) * Math.sin(y),
  },
  {
    key: 'exp',
    label: 'z = e^(xy)',
    short: 'e^(xy)',
    tex: 'z = e^{xy}',
    dxTex: '\\frac{\\partial z}{\\partial x} = y\\,e^{xy}',
    dyTex: '\\frac{\\partial z}{\\partial y} = x\\,e^{xy}',
    f: (x, y) => Math.exp(x * y),
    fx: (x, y) => y * Math.exp(x * y),
    fy: (x, y) => x * Math.exp(x * y),
  },
  {
    key: 'sumsq',
    label: 'z = x² + y²',
    short: 'x² + y²',
    tex: 'z = x^{2} + y^{2}',
    dxTex: '\\frac{\\partial z}{\\partial x} = 2x',
    dyTex: '\\frac{\\partial z}{\\partial y} = 2y',
    f: (x, y) => x * x + y * y,
    fx: (x, y) => 2 * x,
    fy: (x, y) => 2 * y,
  },
];

function fmtNum(n: number, digits = 4): string {
  if (!Number.isFinite(n)) return '--';
  if (n === 0) return '0';
  const abs = Math.abs(n);
  if (abs < Math.pow(10, -digits) || abs >= 1e4) {
    return n.toExponential(2);
  }
  return n.toFixed(digits).replace(/\.?0+$/, '');
}

const CW = 380;
const CH = 190;
const C_L = 44;
const C_R = 12;
const C_T = 14;
const C_B = 30;
const C_PW = CW - C_L - C_R;
const C_PH = CH - C_T - C_B;

export default function LimitLab() {
  const [presetKey, setPresetKey] = useState('x2y');
  const [axis, setAxis] = useState<Axis>('x');
  const [x0, setX0] = useState(1);
  const [y0, setY0] = useState(2);
  const [hIdx, setHIdx] = useState(0);
  const [auto, setAuto] = useState(false);

  const preset = PRESETS.find((item) => item.key === presetKey) ?? PRESETS[0];
  const h = HS[hIdx];
  const last = HS.length - 1;
  const isLast = hIdx === last;

  useEffect(() => {
    if (!auto) return;
    const id = window.setInterval(() => {
      setHIdx((value) => Math.min(value + 1, HS.length - 1));
    }, 700);
    return () => window.clearInterval(id);
  }, [auto]);

  useEffect(() => {
    if (auto && hIdx >= last) setAuto(false);
  }, [auto, hIdx, last]);

  const base = preset.f(x0, y0);
  const moved = axis === 'x' ? preset.f(x0 + h, y0) : preset.f(x0, y0 + h);
  const quotient = (moved - base) / h;
  const exact = axis === 'x' ? preset.fx(x0, y0) : preset.fy(x0, y0);
  const error = Math.abs(quotient - exact);
  const axisLabel = axis === 'x' ? 'x' : 'y';
  const dSymbol = axis === 'x' ? '∂x' : '∂y';

  const rows = useMemo(
    () =>
      HS.map((step) => {
        const start = preset.f(x0, y0);
        const next = axis === 'x' ? preset.f(x0 + step, y0) : preset.f(x0, y0 + step);
        const value = (next - start) / step;
        return {h: step, quot: value, diff: Math.abs(value - exact)};
      }),
    [preset, axis, x0, y0, exact],
  );

  const chart = useMemo(() => {
    const values = rows.map((row) => row.quot).concat(exact);
    let lo = Math.min(...values);
    let hi = Math.max(...values);
    if (!Number.isFinite(lo) || !Number.isFinite(hi)) {
      lo = -1;
      hi = 1;
    }
    if (hi - lo < 1e-9) {
      const bump = Math.max(Math.abs(hi) * 0.2, 0.5);
      lo -= bump;
      hi += bump;
    }
    const pad = (hi - lo) * 0.14;
    lo -= pad;
    hi += pad;
    const xOf = (value: number) => C_L + (-Math.log10(value) / 4) * C_PW;
    const yOf = (value: number) => C_T + ((hi - value) / (hi - lo)) * C_PH;
    const path = rows
      .map((row, index) => `${index === 0 ? 'M' : 'L'}${xOf(row.h).toFixed(1)} ${yOf(row.quot).toFixed(1)}`)
      .join('');
    return {lo, hi, xOf, yOf, path, exactY: yOf(exact)};
  }, [rows, exact]);

  const nextH = () => {
    setHIdx((value) => Math.min(value + 1, last));
    setAuto(false);
  };

  const reset = () => {
    setHIdx(0);
    setAuto(false);
  };

  const toggleAuto = () => {
    if (auto) {
      setAuto(false);
      return;
    }
    if (hIdx >= last) setHIdx(0);
    setAuto(true);
  };

  return (
    <section className={shell.lab} aria-label="差商显微镜">
      <header className={shell.head}>
        <div className={shell.kicker}>INTERACTIVE · 极限</div>
        <h2 className={shell.title}>差商显微镜</h2>
        <p className={shell.subtitle}>把 h 一点点拧小，看差商怎样逼近偏导数。</p>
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
              onChange={(event) => {
                setPresetKey(event.target.value);
                setAuto(false);
              }}
            >
              {PRESETS.map((item) => (
                <option key={item.key} value={item.key}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>

          <div className={`${shell.control} ${styles.spanAll}`}>
            <span className={shell.controlTop}>
              求导方向<b>另一个变量固定不动</b>
            </span>
            <div className={styles.seg} role="group" aria-label="选择偏导方向">
              <button
                type="button"
                aria-pressed={axis === 'x'}
                className={`${styles.segBtn} ${axis === 'x' ? styles.segActive : ''}`}
                onClick={() => {
                  setAxis('x');
                  setAuto(false);
                }}
              >
                {axis === 'x' ? <span className={styles.segMark}>✓</span> : null}
                对 x 求偏导 ∂z/∂x
              </button>
              <button
                type="button"
                aria-pressed={axis === 'y'}
                className={`${styles.segBtn} ${axis === 'y' ? styles.segActive : ''}`}
                onClick={() => {
                  setAxis('y');
                  setAuto(false);
                }}
              >
                {axis === 'y' ? <span className={styles.segMark}>✓</span> : null}
                对 y 求偏导 ∂z/∂y
              </button>
            </div>
          </div>

          <label className={shell.control}>
            <span className={shell.controlTop}>
              x₀<b>{fmtNum(x0, 1)}</b>
            </span>
            <input
              className={shell.range}
              type="range"
              min={-2}
              max={2}
              step={0.1}
              value={x0}
              aria-label="x₀：求差点横坐标"
              onChange={(event) => {
                setX0(Number(event.target.value));
                setAuto(false);
              }}
            />
          </label>

          <label className={shell.control}>
            <span className={shell.controlTop}>
              y₀<b>{fmtNum(y0, 1)}</b>
            </span>
            <input
              className={shell.range}
              type="range"
              min={-2}
              max={2}
              step={0.1}
              value={y0}
              aria-label="y₀：求差点纵坐标"
              onChange={(event) => {
                setY0(Number(event.target.value));
                setAuto(false);
              }}
            />
          </label>

          <label className={`${shell.control} ${styles.spanAll}`}>
            <span className={shell.controlTop}>
              h（{axisLabel} 的增量）<b>{h}</b>
            </span>
            <input
              className={shell.range}
              type="range"
              min={0}
              max={last}
              step={1}
              value={hIdx}
              aria-label="h 的档位"
              aria-valuetext={String(h)}
              onChange={(event) => {
                setHIdx(Number(event.target.value));
                setAuto(false);
              }}
            />
            <span className={styles.hScale}>
              <span>1</span>
              <span>0.01</span>
              <span>0.0001</span>
            </span>
          </label>
        </div>

        <p className={styles.formulaRow}>
          <span className={styles.formula}>
            <TeX tex={preset.tex} />
          </span>
          <span className={`${styles.formula} ${axis === 'x' ? styles.formulaActive : ''}`}>
            <TeX tex={preset.dxTex} />
          </span>
          <span className={`${styles.formula} ${axis === 'y' ? styles.formulaActive : ''}`}>
            <TeX tex={preset.dyTex} />
          </span>
        </p>

        <div className={shell.readouts}>
          <div className={shell.readout}>
            <div className={shell.readoutK}>步长 h</div>
            <div className={`${shell.readoutV} ${styles.valueBig}`}>{h}</div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>差商（前进，h ≠ 0）</div>
            <div className={`${shell.readoutV} ${styles.valueBig} ${styles.valueBrand}`}>
              {fmtNum(quotient, 6)}
            </div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>精确偏导 ∂z/{dSymbol}</div>
            <div className={`${shell.readoutV} ${styles.valueBig} ${styles.valueTeal}`}>
              {fmtNum(exact, 6)}
            </div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>误差 |差商 − 精确|</div>
            <div className={`${shell.readoutV} ${styles.valueBig} ${styles.valueAmber}`}>
              {fmtNum(error, 4)}
            </div>
          </div>
        </div>

        <p className={styles.quotientLine}>
          差商 = <TeX tex={`\\frac{${axis === 'x' ? 'f(x_0+h,y_0)-f(x_0,y_0)' : 'f(x_0,y_0+h)-f(x_0,y_0)'}}{h}`} /> =（
          {fmtNum(moved, 6)} − {fmtNum(base, 6)}）/ {fmtNum(h, 4)}
        </p>

        <div className={`${shell.grid2} ${styles.stage}`}>
          <div className={styles.tableWrap}>
            <table className={styles.table} aria-label="不同 h 档位下的差商与精确值之差">
              <caption className={styles.tableCaption}>
                高亮行是当前档位；h 越小，差商越靠近精确值。
              </caption>
              <thead>
                <tr>
                  <th scope="col">h = Δ{axisLabel}</th>
                  <th scope="col">差商</th>
                  <th scope="col">与精确值之差</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, index) => (
                  <tr key={row.h} className={index === hIdx ? styles.rowActive : undefined}>
                    <th scope="row">
                      {row.h}
                      {index === hIdx ? <span className={styles.flag}>当前</span> : null}
                    </th>
                    <td>{fmtNum(row.quot, 6)}</td>
                    <td>{fmtNum(row.diff, 4)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className={styles.chartCard}>
            <div className={styles.chartHead}>
              <span className={styles.chartTitle}>差商随 h 的走向</span>
              <span className={styles.chartValue}>精确值 {fmtNum(exact, 3)}</span>
            </div>
            <div className={styles.chartLegend}>
              <span>
                <i className={styles.keyLine} aria-hidden="true" />
                差商
              </span>
              <span>
                <i className={styles.keyDash} aria-hidden="true" />
                精确值
              </span>
              <span>
                <i className={styles.keyDot} aria-hidden="true" />
                当前 h
              </span>
            </div>
            <svg
              className={styles.chart}
              viewBox={`0 0 ${CW} ${CH}`}
              role="img"
              aria-label={`横轴为 log₁₀ h，从 0 到 −4；纵轴为差商。虚线表示精确偏导 ${fmtNum(
                exact,
                3,
              )}，当前 h = ${h} 的差商为 ${fmtNum(quotient, 4)}。`}
            >
              <rect x={0} y={0} width={CW} height={CH} rx={10} className={styles.chartBg} />

              {[1, 2, 3].map((step) => (
                <line
                  key={step}
                  x1={C_L + (step * C_PW) / 4}
                  x2={C_L + (step * C_PW) / 4}
                  y1={C_T}
                  y2={C_T + C_PH}
                  className={styles.chartGrid}
                />
              ))}

              <line x1={C_L} x2={C_L} y1={C_T} y2={C_T + C_PH} className={styles.chartAxis} />
              <line
                x1={C_L}
                x2={C_L + C_PW}
                y1={C_T + C_PH}
                y2={C_T + C_PH}
                className={styles.chartAxis}
              />

              <text x={C_L - 5} y={C_T + 8} textAnchor="end" className={styles.axisText}>
                {fmtNum(chart.hi, 2)}
              </text>
              <text x={C_L - 5} y={C_T + C_PH - 2} textAnchor="end" className={styles.axisText}>
                {fmtNum(chart.lo, 2)}
              </text>

              <line
                x1={C_L}
                x2={C_L + C_PW}
                y1={chart.exactY}
                y2={chart.exactY}
                className={styles.exactLine}
              />
              <text
                x={C_L + C_PW - 4}
                y={clamp(chart.exactY - 5, C_T + 9, C_T + C_PH - 3)}
                textAnchor="end"
                className={styles.exactText}
              >
                精确值
              </text>

              <path d={chart.path} className={styles.series} />

              {rows.map((row, index) => {
                const cx = chart.xOf(row.h);
                const cy = chart.yOf(row.quot);
                if (index === hIdx) {
                  return (
                    <g key={row.h}>
                      <circle cx={cx} cy={cy} r={7.5} className={styles.pointHalo} />
                      <circle cx={cx} cy={cy} r={4} className={styles.pointActive} />
                    </g>
                  );
                }
                return <circle key={row.h} cx={cx} cy={cy} r={2} className={styles.point} />;
              })}

              {[0, 1, 2, 3, 4].map((index) => (
                <text
                  key={`tick-${index}`}
                  x={C_L + (index * C_PW) / 4}
                  y={C_T + C_PH + 13}
                  textAnchor={index === 0 ? 'start' : index === 4 ? 'end' : 'middle'}
                  className={styles.axisText}
                >
                  {index === 0 ? '0' : `−${index}`}
                </text>
              ))}

              <text x={C_L} y={C_T + C_PH + 26} className={styles.axisText}>
                log₁₀ h
              </text>
            </svg>
            <p className={styles.chartNote}>
              横轴是 log₁₀ h：越往右 h 越小；纵轴按 9 个档位的差商自动缩放，虚线是精确偏导。
            </p>
          </div>
        </div>

        <div className={`${shell.buttonRow} ${styles.actionRow}`}>
          <button type="button" className={shell.button} onClick={nextH} disabled={isLast}>
            让 h 再小一点
          </button>
          <button type="button" className={shell.ghost} onClick={toggleAuto} aria-pressed={auto}>
            {auto ? '暂停逼近' : '自动逼近'}
          </button>
          <button type="button" className={shell.ghost} onClick={reset}>
            重置
          </button>
          <span className={styles.autoHint}>
            {auto ? '每 700 毫秒换下一档，到最小的 h 自动停。' : '自动逼近会一档一档往下走。'}
          </span>
        </div>

        <p className={shell.hint}>
          <span>先把 h 调到 0.1，再调到 0.001，注意最后一位数字。</span>
        </p>

        <p className={shell.note}>
          h 是 x（或 y）的增量，不是 0。这里用的是前进差商 <TeX tex={"\\frac{f(x_0+h,\\ y_0)-f(x_0,\\ y_0)}{h}"} />（对 y 则是
          <TeX tex={"\\frac{f(x_0,\\ y_0+h)-f(x_0,\\ y_0)}{h}"} />）：h 不是 0，只能越来越小，差商才越来越靠近偏导数。
          h 小到 1e-7 以下时，双精度浮点的舍入误差会盖过函数本身的变化，最后几位数字开始乱跳——不是数学错了，
          是计算机只能记住有限位数。屏幕上只显示有限位小数，看起来不动，也不代表两边已经严格相等。
        </p>
      </div>
    </section>
  );
}
