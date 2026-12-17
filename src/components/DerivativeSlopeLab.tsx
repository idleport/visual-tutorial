import React, {useMemo, useState} from 'react';
import shell from './lab/lab.module.css';
import styles from './DerivativeSlopeLab.module.css';

/**
 * 第 2 章 2.1 实验台：拖动 h，看割线 AB 和差商 (f(x0+h)−f(x0))/h
 * 如何逼近 x0 处的切线斜率 f′(x0)。函数固定为 f(x)=x²（f′(x)=2x）。
 */

const F = (x: number) => x * x;
const DF = (x: number) => 2 * x;
const X0S = [0.5, 1, 1.5, 2];
const HS = [1, 0.5, 0.25, 0.1, 0.05, 0.01, 0.001];

const W = 520;
const H = 330;
const P = {left: 46, right: 506, top: 16, bottom: 300};
const XMAX = 4.2;
const YMAX = 17;

function polish(n: number, digits = 3): string {
  const v = Number(n.toFixed(digits));
  return Object.is(v, -0) ? '0' : String(v);
}

export default function DerivativeSlopeLab() {
  const [x0, setX0] = useState(1);
  const [hi, setHi] = useState(1);
  const h = HS[hi];
  const fs = x0 + h;
  const slope = (F(fs) - F(x0)) / h;
  const derivative = DF(x0);

  const px = (x: number) => P.left + (x / XMAX) * (P.right - P.left);
  const py = (y: number) => P.bottom - (y / YMAX) * (P.bottom - P.top);
  const path = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 70; i += 1) {
      const x = (XMAX * i) / 70;
      pts.push(`${i === 0 ? 'M' : 'L'} ${px(x).toFixed(1)} ${py(F(x)).toFixed(1)}`);
    }
    return pts.join(' ');
  }, []);
  const A = {x: px(x0), y: py(F(x0))};
  const B = {x: px(fs), y: py(F(fs))};
  const tangL = Math.max(0, x0 - 0.8);
  const tangR = Math.min(XMAX, x0 + 0.8);

  const hLabel = h >= 0.001 ? String(h) : h.toExponential();
  const note =
    Math.abs(slope - derivative) < 0.002
      ? '差商已经贴着导数了：割线就是切线。'
      : `差商比导数大 ${polish(slope - derivative)}——它们还差一个 h。`;

  return (
    <div className={`${shell.lab} ${styles.lab}`}>
      <div className={shell.head}>
        <div className={shell.kicker}>LAB · 导数的概念</div>
        <h3 className={shell.title}>割线 → 切线实验台</h3>
        <p className={shell.subtitle}>
          拖动 h，盯住割线斜率 (f(x₀+h)−f(x₀))/h 和切线斜率 f′(x₀) 的差。h 越小，差得越少。
        </p>
      </div>

      <div className={shell.body}>
        <div className={shell.pillRow} role="group" aria-label="选 x₀">
          <span className={styles.controlLabel}>x₀ =</span>
          {X0S.map((x) => (
            <button
              key={x}
              type="button"
              className={`${shell.pill} ${x === x0 ? shell.pillActive : ''}`}
              onClick={() => setX0(x)}>
              {x}
            </button>
          ))}
        </div>

        <div className={shell.controls}>
          <label className={shell.control}>
            <span className={shell.controlTop}>
              <span>h（x 的增量）</span>
              <b>{hLabel}</b>
            </span>
            <input
              type="range"
              className={shell.range}
              min={0}
              max={HS.length - 1}
              step={1}
              value={hi}
              onChange={(e) => setHi(Number(e.target.value))}
              aria-label="x 的增量 h"
            />
          </label>
          <p className={styles.hintInline}>h &gt; 0，只看 x₀ 的右边；取 h 越来越小时，割线绕 A 转。</p>
        </div>

        <div className={styles.readout}>
          <div className={styles.readBox}>
            <span className={styles.readLabel}>割线斜率 = (f(x₀+h) − f(x₀)) / h</span>
            <b className={styles.readNum}>{polish(slope)}</b>
          </div>
          <div className={styles.readBox}>
            <span className={styles.readLabel}>切线斜率 f′(x₀) = 2x₀</span>
            <b className={styles.readNum}>{polish(derivative)}</b>
          </div>
          <div className={styles.readBox}>
            <span className={styles.readLabel}>差</span>
            <b className={styles.readNum}>{polish(slope - derivative)}</b>
          </div>
        </div>

        <svg className={styles.chart} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="函数 y=x² 的曲线、过 A 点的切线与过 A、B 的割线">
          <rect x={P.left} y={P.top} width={P.right - P.left} height={P.bottom - P.top} className={styles.plotBg} />
          <line x1={P.left} y1={P.bottom} x2={P.right} y2={P.bottom} className={styles.axis} />
          <line x1={P.left} y1={P.bottom} x2={P.left} y2={P.top} className={styles.axis} />
          <path d={path} className={styles.curve} />

          <line
            x1={px(tangL)}
            y1={py(F(x0) + derivative * (tangL - x0))}
            x2={px(tangR)}
            y2={py(F(x0) + derivative * (tangR - x0))}
            className={styles.tangent}
            strokeDasharray="7 5"
          />
          <line x1={A.x} y1={A.y} x2={B.x} y2={B.y} className={styles.secant} />

          <line x1={A.x} y1={A.y} x2={B.x} y2={A.y} className={styles.guide} strokeDasharray="3 4" />
          <line x1={B.x} y1={A.y} x2={B.x} y2={B.y} className={styles.guide} strokeDasharray="3 4" />

          <circle cx={A.x} cy={A.y} r="5" className={styles.pointA} />
          <circle cx={B.x} cy={B.y} r="5" className={styles.pointB} />
          <text x={A.x - 4} y={A.y - 13} className={styles.pointLabel}>A</text>
          <text x={B.x + 8} y={B.y - 8} className={styles.pointLabel}>B</text>
          <text x={(A.x + B.x) / 2} y={A.y + 18} textAnchor="middle" className={styles.graphNote}>
            Δx = h
          </text>
          <text x={B.x + 8} y={(A.y + B.y) / 2} className={styles.graphNote}>
            Δy = f(x₀+h) − f(x₀)
          </text>
          <text x={P.left + 8} y={P.top + 16} className={styles.graphNote}>
            f(x) = x²
          </text>
        </svg>

        <p className={styles.note}>{note}</p>
      </div>
    </div>
  );
}
