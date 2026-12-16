import React from 'react';
// @ts-ignore
import styles from './LimitsFigures.module.css';
import {firstN, deltaFor, bisectionStep} from './lab/limitMath';

/**
 * 第 1 章「极限与连续」（03–08）的静态解释图。
 * 纯手绘 SVG，文字用 Unicode（ε δ → ≤），不把 KaTeX 塞进 SVG。
 * 数字（N、序列点）由函数算出来，图注照抄它。
 */

/* ==================================================================
 * 03 · 数列极限：ε 带子
 * ================================================================== */

const SEQ_EPS = 0.1;
const SEQ_TERMS = Array.from({length: 14}, (_, i) => ({n: i + 1, v: 1 / (i + 1)}));
const SEQ_N = firstN((n) => 1 / n, 0, SEQ_EPS, 2000);

export function SequenceBandFigure() {
  const x0 = 64;
  const xStep = 45;
  const axisY = 236;
  const topY = 44;
  const H = axisY - topY;
  const xOf = (n: number) => x0 + (n - 1) * xStep;
  const yOf = (v: number) => axisY - H * v;
  const bandY = yOf(SEQ_EPS);

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 290"
        role="img"
        aria-label="数列 1/n 前 14 项：画出 0 上下 0.1 的带子，n 大于 10 以后所有点都落进带子"
      >
        <text x="20" y="22" className={styles.leadLabel}>
          取 ε = 0.1：画一条 0 ± 0.1 的带子。n 过 10 以后，所有点都掉进带里。
        </text>

        <rect x={x0 - 8} y={bandY} width={600} height={axisY - bandY} className={styles.band} />
        <line x1={x0 - 10} y1={bandY} x2={x0 + 590} y2={bandY} className={styles.bandEdge} />
        <line x1={x0 - 10} y1={yOf(0)} x2={x0 + 590} y2={yOf(0)} className={styles.axis} />

        <text x={x0 + 590 - 6} y={bandY - 8} className={styles.bandLabel} textAnchor="end">
          L + ε = 0.1
        </text>
        <text x={x0 + 590 - 6} y={axisY - 8} className={styles.bandLabel} textAnchor="end">
          L − ε = −0.1
        </text>

        {SEQ_TERMS.map(({n, v}) => {
          const inBand = n > (SEQ_N ?? 0);
          return (
            <circle
              key={n}
              cx={xOf(n)}
              cy={yOf(v)}
              r="4.5"
              className={inBand ? styles.dotIn : styles.dotOut}
            />
          );
        })}

        {SEQ_N != null ? (
          <>
            <line
              x1={xOf(SEQ_N) + xStep / 2}
              y1={topY - 6}
              x2={xOf(SEQ_N) + xStep / 2}
              y2={axisY + 20}
              className={styles.marker}
            />
            <text x={xOf(SEQ_N) + xStep / 2 + 6} y={topY + 10} className={styles.markerLabel}>
              N = {SEQ_N}
            </text>
          </>
        ) : null}

        <text x={x0 - 22} y={axisY + 20} className={styles.tickLabel}>
          1
        </text>
        <text x={xOf(5)} y={axisY + 20} className={styles.tickLabel} textAnchor="middle">
          5
        </text>
        <text x={xOf(10)} y={axisY + 20} className={styles.tickLabel} textAnchor="middle">
          10
        </text>
        <text x={xOf(14)} y={axisY + 20} className={styles.tickLabel} textAnchor="middle">
          14
        </text>
        <text x={x0} y={266} className={styles.footNote}>
          蓝点在带外，绿点在带内；第 11 项起全绿。带子可以再窄（ε 再小），只是 N 要大些。
        </text>
      </svg>
    </div>
  );
}

/* ==================================================================
 * 03 · 数列极限：(-1)^n 的两个子列，各奔一个极限
 * ================================================================== */

const ALT_TERMS = Array.from({length: 12}, (_, i) => ({n: i + 1, v: i % 2 === 0 ? -1 : 1}));

export function SubsequenceFigure() {
  const x0 = 64;
  const xStep = 50;
  const midY = 140;
  const H = 62;
  const xOf = (n: number) => x0 + (n - 1) * xStep;
  const yOf = (v: number) => midY - v * H;

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 290"
        role="img"
        aria-label="(-1)^n 在 1 与 −1 之间来回跳：偶子列恒为 1，奇子列恒为 −1，两个子列极限不同，原数列发散"
      >
        <text x="20" y="22" className={styles.leadLabel}>
          (-1)ⁿ 在 1 和 −1 之间来回跳：偶子列恒为 1，奇子列恒为 −1。两个子列各奔一方，原数列没有极限。
        </text>

        <line x1={x0 - 10} y1={yOf(1)} x2={x0 + 600} y2={yOf(1)} className={styles.guide} />
        <line x1={x0 - 10} y1={yOf(-1)} x2={x0 + 600} y2={yOf(-1)} className={styles.guide} />
        <text x={x0 + 600} y={yOf(1) - 8} className={styles.guideLabel} textAnchor="end">
          y = 1（偶子列）
        </text>
        <text x={x0 + 600} y={yOf(-1) + 18} className={styles.guideLabel} textAnchor="end">
          y = −1（奇子列）
        </text>

        <polyline
          className={styles.jumpLine}
          points={ALT_TERMS.map(({n, v}) => `${xOf(n)},${yOf(v)}`).join(' ')}
        />
        {ALT_TERMS.map(({n, v}) => (
          <circle key={n} cx={xOf(n)} cy={yOf(v)} r="4.5" className={styles.dotOut} />
        ))}

        <text x={xOf(1)} y={midY + 78} className={styles.tickLabel} textAnchor="middle">
          1
        </text>
        <text x={xOf(12)} y={midY + 78} className={styles.tickLabel} textAnchor="middle">
          12
        </text>
        <text x={x0} y={266} className={styles.footNote}>
          若原数列收敛到 L，则每个子列都得收敛到同一个 L；现在一个 →1、一个 →−1，所以它发散。
        </text>
      </svg>
    </div>
  );
}


/* ==================================================================
 * 04 · 函数的极限：ε-δ 带子（f(x)=2x+1 在 x0=1）
 * ================================================================== */

const ED_X0 = 1;
const ED_A = 3;
const ED_EPS = 0.1;
const ED_DELTA = deltaFor('linear', ED_EPS);

export function EpsilonDeltaBandsFigure() {
  const L = 70;
  const R = 650;
  const T = 40;
  const B = 250;
  const xMin = 0.8;
  const xMax = 1.2;
  const yMin = 2.4;
  const yMax = 3.6;
  const xOf = (x: number) => L + ((x - xMin) / (xMax - xMin)) * (R - L);
  const yOf = (y: number) => B - ((y - yMin) / (yMax - yMin)) * (B - T);
  const f = (x: number) => 2 * x + 1;

  const linePts: [number, number][] = [];
  for (let i = 0; i <= 60; i += 1) {
    const x = xMin + ((xMax - xMin) * i) / 60;
    if (Math.abs(x - ED_X0) < 0.012) continue;
    linePts.push([xOf(x), yOf(f(x))]);
  }

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 300"
        role="img"
        aria-label="ε-δ 带子：f(x)=2x+1 在 x=1 处极限是 3；ε=0.1 时取 δ=0.05，x 走在 1±δ 的竖带里，函数值就落在 3±0.1 的横带里"
      >
        <text x="20" y="22" className={styles.leadLabel}>
          ε-δ 的图：你先划一条高为 2ε 的横带；我再裁一条宽为 2δ 的竖带，保证竖带里的曲线全在横带里。
        </text>

        <rect x={L} y={yOf(ED_A + ED_EPS)} width={R - L} height={yOf(ED_A - ED_EPS) - yOf(ED_A + ED_EPS)} className={styles.epsBand} />
        <rect x={xOf(ED_X0 - ED_DELTA)} y={T} width={xOf(ED_X0 + ED_DELTA) - xOf(ED_X0 - ED_DELTA)} height={B - T} className={styles.deltaBand} />

        <line x1={L} y1={yOf(ED_A + ED_EPS)} x2={R} y2={yOf(ED_A + ED_EPS)} className={styles.bandEdge} />
        <line x1={L} y1={yOf(ED_A - ED_EPS)} x2={R} y2={yOf(ED_A - ED_EPS)} className={styles.bandEdge} />
        <line x1={xOf(ED_X0 - ED_DELTA)} y1={T} x2={xOf(ED_X0 - ED_DELTA)} y2={B} className={styles.deltaEdge} />
        <line x1={xOf(ED_X0 + ED_DELTA)} y1={T} x2={xOf(ED_X0 + ED_DELTA)} y2={B} className={styles.deltaEdge} />

        <polyline className={styles.curve} points={linePts.map(([x, y]) => `${x},${y}`).join(' ')} />
        <circle cx={xOf(ED_X0)} cy={yOf(ED_A)} r="5" className={styles.hole} />

        <text x={L + 6} y={yOf(ED_A + ED_EPS) - 6} className={styles.bandLabel}>
          A + ε = 3.1
        </text>
        <text x={L + 6} y={yOf(ED_A - ED_EPS) + 16} className={styles.bandLabel}>
          A − ε = 2.9
        </text>
        <text x={xOf(ED_X0) + 6} y={T + 16} className={styles.markerLabel}>
          δ = {ED_DELTA}
        </text>
        <text x={xOf(ED_X0) + 10} y={yOf(ED_A + ED_EPS) - 8} className={styles.markerLabel}>
          x₀ = 1，A = 3（这点是空的）
        </text>
        <text x={L} y={276} className={styles.footNote}>
          ε = {ED_EPS} 时，δ = ε/2 = {ED_DELTA} 就够：δ 这一竖带里的 x 代进去，f(x) 掉不出 3±0.1 的横带。
        </text>
        <text x={L} y={294} className={styles.footNote}>
          横带可以随便窄；δ 跟着变窄（δ = ε/2），但总有得取。
        </text>
      </svg>
    </div>
  );
}

/* ==================================================================
 * 04 · 左右极限：|x|/x 在 0 处——两条路，两个答案
 * ================================================================== */

export function LeftRightLimitFigure() {
  const L = 70;
  const R = 650;
  const midY = 150;
  const h = 62;
  const xOf = (x: number) => L + ((x + 1.5) / 3) * (R - L);
  const yOf = (y: number) => midY - y * h;

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 290"
        role="img"
        aria-label="f(x)=|x|/x 在 x=0：左边恒为 −1，右边恒为 1，左右极限不相等，双侧极限不存在"
      >
        <text x="20" y="22" className={styles.leadLabel}>
          左右两边各走各的路：|x|/x 在 x=0 左边恒为 −1、右边恒为 1 —— 两条路到不了同一个数。
        </text>

        <line x1={L} y1={midY} x2={R} y2={midY} className={styles.axis} />
        <line x1={xOf(0)} y1={midY - 90} x2={xOf(0)} y2={midY + 90} className={styles.axis} />

        <line x1={L} y1={yOf(-1)} x2={xOf(0) - 6} y2={yOf(-1)} className={styles.curve} />
        <line x1={xOf(0) + 6} y1={yOf(1)} x2={R} y2={yOf(1)} className={styles.curve} />
        <circle cx={xOf(0)} cy={yOf(-1)} r="5" className={styles.hole} />
        <circle cx={xOf(0)} cy={yOf(1)} r="5" className={styles.hole} />

        <text x={L + 4} y={yOf(-1) - 8} className={styles.bandLabel}>
          左极限 −1（x&lt;0）
        </text>
        <text x={R - 4} y={yOf(1) - 8} className={styles.bandLabel} textAnchor="end">
          右极限 1（x&gt;0）
        </text>
        <text x={xOf(0) + 6} y={midY + 80} className={styles.bandLabel}>
          x = 0：左右极限不等 ⇒ 双侧极限不存在
        </text>
        <text x={L} y={272} className={styles.footNote}>
          极限存在 ⟺ 左右极限都存在且相等。|x|/x 在 0 这里，一个 −1 一个 1：不过关。
        </text>
      </svg>
    </div>
  );
}


/* ==================================================================
 * 05 · 有界 × 无穷小：x·sin(1/x) 被两条斜线夹回 0
 * ================================================================== */

const BOUND_TERMS = (() => {
  const out: {x: number; y: number}[] = [];
  for (let i = 1; i <= 400; i += 1) {
    const x = -0.5 + i * 0.00125;
    if (Math.abs(x) < 0.02) continue;
    out.push({x, y: x * Math.sin(1 / x)});
  }
  return out;
})();

export function BoundedInfinitesimalFigure() {
  const cx = 360;
  const cy = 150;
  const sx = 560; // x ∈ [−0.5,0.5] → 560 px
  const sy = 250; // y ∈ [−0.5,0.5] → 250 px
  const xOf = (x: number) => cx + x * sx;
  const yOf = (y: number) => cy - y * sy;

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 300"
        role="img"
        aria-label="x 乘 sin(1/x) 被夹在 y=x 与 y=−x 两条斜线之间，随着 x 向 0 收拢，两条包络都趋向 0"
      >
        <text x="20" y="22" className={styles.leadLabel}>
          x·sin(1/x)：在 0 附近抖得很凶，但它始终被两条斜线 y=±x 夹住——气焰再大也越不出去。
        </text>

        <line x1={xOf(-0.5)} y1={yOf(0)} x2={xOf(0.5)} y2={yOf(0)} className={styles.axis} />
        <line x1={cx} y1={24} x2={cx} y2={278} className={styles.axis} />
        <line x1={xOf(-0.5)} y1={yOf(-0.5)} x2={xOf(0.5)} y2={yOf(0.5)} className={styles.deltaEdge} />
        <line x1={xOf(-0.5)} y1={yOf(0.5)} x2={xOf(0.5)} y2={yOf(-0.5)} className={styles.deltaEdge} />

        <polyline
          className={styles.curve}
          points={BOUND_TERMS.map(({x, y}) => `${xOf(x).toFixed(1)},${yOf(y).toFixed(1)}`).join(' ')}
        />

        <text x={xOf(0.45)} y={yOf(0.45) - 8} className={styles.bandLabel} textAnchor="end">
          y = x
        </text>
        <text x={xOf(0.45)} y={yOf(-0.45) + 18} className={styles.bandLabel} textAnchor="end">
          y = −x
        </text>
        <text x="20" y="290" className={styles.footNote}>
          两条包络向 0 收拢 → 中间那条曲线也只能 → 0。这就是「有界函数 × 无穷小 = 无穷小」。
        </text>
      </svg>
    </div>
  );
}

/* ==================================================================
 * 05 · 等价无穷小：乘除里能换，加减里别乱换
 * ================================================================== */

export function EquivTrapFigure() {
  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 300"
        role="img"
        aria-label="等价替换只在乘除里安全：sin 3x 除以 x 可换成 3x 除以 x 得 3；x 减 sin x 除以 x³ 若把 sin x 换成 x 会得到 0，但真值是 1/6"
      >
        <text x="20" y="22" className={styles.leadLabel}>
          等价替换只对乘除里的因子松手；加减里换，往往会换丢一个量级。
        </text>

        <rect x="20" y="42" width="330" height="196" rx="14" className={styles.cardOk} />
        <text x="36" y="70" className={styles.cardTitle}>
          ✓ 乘除：换得
        </text>
        <text x="36" y="102" className={styles.cardLine}>
          sin 3x ／ x  →  3x ／ x  →  3
        </text>
        <text x="36" y="132" className={styles.cardLine}>
          sin x ~ x, tan x ~ x, 1−cos x ~ x²/2
        </text>
        <text x="36" y="162" className={styles.cardLine}>
          在乘除式里，把因子换成它的等价无穷小。
        </text>
        <text x="36" y="206" className={styles.cardNote}>
          比值极限是 1：这块因子「长得一样」。
        </text>

        <rect x="370" y="42" width="330" height="196" rx="14" className={styles.cardBad} />
        <text x="386" y="70" className={styles.cardTitle}>
          ✗ 加减：别乱换
        </text>
        <text x="386" y="102" className={styles.cardLine}>
          (x − sin x) ／ x³
        </text>
        <text x="386" y="132" className={styles.cardLine}>
          换 sin x 为 x →（x−x）／x³ → 0 ✗
        </text>
        <text x="386" y="162" className={styles.cardLine}>
          真值 是 1／6（差了三阶的项被换丢了）
        </text>
        <text x="386" y="206" className={styles.cardNote}>
          两个同阶项相减，误差被放大到 x³ 这一级。
        </text>
      </svg>
    </div>
  );
}


/* ==================================================================
 * 06 · (1+1/n)^n 一步步爬向 e
 * ================================================================== */

const E_TERMS = Array.from({length: 40}, (_, i) => {
  const n = i + 1;
  return {n, v: Math.pow(1 + 1 / n, n)};
});

export function ETrendFigure() {
  const L = 70;
  const R = 660;
  const T = 50;
  const B = 250;
  const yMin = 1.8;
  const yMax = 2.8;
  const xOf = (n: number) => L + ((n - 1) / 39) * (R - L);
  const yOf = (v: number) => B - ((v - yMin) / (yMax - yMin)) * (B - T);

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 300"
        role="img"
        aria-label="数列 (1+1/n)^n 从 2 出发一路往上，越来越贴近水平线 e≈2.718"
      >
        <text x="20" y="22" className={styles.leadLabel}>
          把 (1+1/n)ⁿ 写成一列数：从 2 起，一路往上，越走越贴着一条水平线 e≈2.71828。
        </text>

        <line x1={L} y1={B} x2={R} y2={B} className={styles.axis} />
        <line x1={L} y1={yOf(Math.E)} x2={R} y2={yOf(Math.E)} className={styles.bandEdge} />
        <text x={R} y={yOf(Math.E) - 8} className={styles.bandLabel} textAnchor="end">
          e ≈ 2.71828
        </text>

        <polyline
          className={styles.curve}
          points={E_TERMS.map(({n, v}) => `${xOf(n).toFixed(1)},${yOf(v).toFixed(1)}`).join(' ')}
        />
        {E_TERMS.filter(({n}) => n === 1 || n === 10 || n === 20 || n === 40).map(({n, v}) => (
          <circle key={n} cx={xOf(n)} cy={yOf(v)} r="4.5" className={styles.dotOut} />
        ))}

        <text x={xOf(1)} y={B + 20} className={styles.tickLabel} textAnchor="middle">
          1
        </text>
        <text x={xOf(20)} y={B + 20} className={styles.tickLabel} textAnchor="middle">
          20
        </text>
        <text x={xOf(40)} y={B + 20} className={styles.tickLabel} textAnchor="middle">
          40
        </text>
        <text x={xOf(1)} y={yOf(2) - 8} className={styles.bandLabel}>
          2
        </text>
        <text x={L} y="290" className={styles.footNote}>
          单调递增、有上界（上界可证是 3）——所以这个极限存在，它就被起名叫 e。
        </text>
      </svg>
    </div>
  );
}


/* ==================================================================
 * 07 · 连续的三条件，缺一不可
 * ================================================================== */

export function ContinuityCheckFigure() {
  const boxes = [
    ['①', 'f(x₀) 有定义'],
    ['②', 'lim f(x) 存在'],
    ['③', '两者相等'],
  ];
  return (
    <div className={styles.wrap}>
      <svg className={styles.svg} viewBox="0 0 720 190" role="img" aria-label="连续的三个条件：f(x0) 有定义、极限存在、两者相等，三条缺一不可">
        <text x="20" y="22" className={styles.leadLabel}>
          连续 = 三件事同时办到。缺了哪条，都叫间断。
        </text>
        {boxes.map(([no, text], i) => {
          const x = 20 + i * 240;
          return (
            <g key={no}>
              <rect x={x} y="44" width="212" height="66" rx="12" className={styles.stepCard} />
              <text x={x + 14} y="86" className={styles.stepTitle}>
                {no} {text}
              </text>
            </g>
          );
        })}
        <text x="360" y="128" className={styles.stepTitle} textAnchor="middle">
          ①②③ 齐 ⇒ 连续
        </text>
        <text x="20" y="152" className={styles.footNote}>
          用式子是：lim(x→x₀) f(x) = f(x₀)。等价说法（增量形式）：Δx→0 时 Δy→0 ——
          自变量小动，函数值也只跟着小动。
        </text>
      </svg>
    </div>
  );
}

/* ==================================================================
 * 07 · 间断点的四种样子（四格小图）
 * ================================================================== */

function MiniAxes({x, y}: {x: number; y: number}) {
  return (
    <>
      <line x1={x + 20} y1={y + 100} x2={x + 230} y2={y + 100} className={styles.axis} />
      <line x1={x + 105} y1={y + 28} x2={x + 105} y2={y + 170} className={styles.axis} />
    </>
  );
}

export function DiscontinuityTypesFigure() {
  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 450"
        role="img"
        aria-label="间断点的四种样子：可去（一个洞）、跳跃（两边错开）、无穷（冲向无穷）、振荡（0 附近越挤越密）"
      >
        <text x="20" y="22" className={styles.leadLabel}>
          四种间断的样子：第一类（左右极限都在）分「可去」和「跳跃」；第二类（至少一边不在）看「无穷」和「振荡」。
        </text>

        <rect x="20" y="38" width="330" height="190" rx="12" className={styles.stepCard} />
        <text x="34" y="62" className={styles.stepTitle}>
          可去间断：一个洞
        </text>
        <text x="250" y="62" className={styles.bandLabel}>
          左右极限相等
        </text>
        <MiniAxes x={20} y={50} />
        <polyline className={styles.curve} points="60,170 100,130 155,110 195,90 250,60" />
        <circle cx="185" cy="95" r="5" className={styles.hole} />
        <text x="34" y="218" className={styles.footNote}>
          例：(x²−1)/(x−1) 在 x=1；补上 f(1)=2 就连续。
        </text>

        <rect x="370" y="38" width="330" height="190" rx="12" className={styles.stepCard} />
        <text x="384" y="62" className={styles.stepTitle}>
          跳跃间断：两边错开
        </text>
        <text x="590" y="62" className={styles.bandLabel}>
          左右极限都在但不相等
        </text>
        <MiniAxes x={370} y={50} />
        <line x1="410" y1="145" x2="465" y2="145" className={styles.curve} />
        <line x1="490" y1="80" x2="585" y2="80" className={styles.curve} />
        <circle cx="470" cy="145" r="5" className={styles.hole} />
        <circle cx="480" cy="80" r="5" className={styles.hole} />
        <text x="384" y="218" className={styles.footNote}>
          例：|x|/x 在 x=0 —— 左极限 −1，右极限 1。
        </text>

        <rect x="20" y="240" width="330" height="190" rx="12" className={styles.stepCard} />
        <text x="34" y="264" className={styles.stepTitle}>
          无穷间断：冲向无穷
        </text>
        <text x="250" y="264" className={styles.bandLabel}>
          至少一边 → ∞
        </text>
        <MiniAxes x={20} y={252} />
        <polyline className={styles.curve} points="98,360 102,300 103,270 104,255" />
        <polyline className={styles.curve} points="106,265 107,280 108,320 112,360" />
        <text x="34" y="420" className={styles.footNote}>
          例：1/x 在 x=0；x→0⁺ 时 →+∞。
        </text>

        <rect x="370" y="240" width="330" height="190" rx="12" className={styles.stepCard} />
        <text x="384" y="264" className={styles.stepTitle}>
          振荡间断：越挤越密
        </text>
        <text x="580" y="264" className={styles.bandLabel}>
          左右极限都不存在
        </text>
        <MiniAxes x={370} y={252} />
        <polyline
          className={styles.curve}
          points="445,330 470,300 480,315 488,297 494,330 499,290 503,330 507,287 510,325 513,292 516,330 519,291 522,330 525,295 528,325 531,300 534,320"
        />
        <text x="384" y="420" className={styles.footNote}>
          例：sin(1/x) 在 x=0 —— 在 −1 与 1 之间无限次狂抖。
        </text>
      </svg>
    </div>
  );
}


/* ==================================================================
 * 08 · 闭区间上连续的三条定理，一张图看全
 * ================================================================== */

export function ThreeTheoremsFigure() {
  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 320"
        role="img"
        aria-label="闭区间 [a,b] 上的连续曲线：有最高点与最低点（最值定理），中间高度 μ 被取到（介值定理），跨过 x 轴则有零点（零点定理）"
      >
        <text x="20" y="22" className={styles.leadLabel}>
          在闭区间 [a, b] 上连续的曲线：有最高最低（最值）、中间高度都能取到（介值）、过 x 轴就有零点。
        </text>

        <line x1="40" y1="240" x2="690" y2="240" className={styles.axis} />
        <line x1="40" y1="40" x2="40" y2="280" className={styles.axis} />

        <polyline
          className={styles.curve}
          points="70,210 110,155 155,120 205,92 255,108 310,150 360,185 405,206 455,190 500,150 545,118 590,100 630,130 660,175"
        />

        <line x1="70" y1="240" x2="70" y2="247" className={styles.axis} />
        <line x1="660" y1="240" x2="660" y2="247" className={styles.axis} />
        <text x="66" y="264" className={styles.tickLabel}>
          a
        </text>
        <text x="656" y="264" className={styles.tickLabel}>
          b
        </text>

        <circle cx="205" cy="92" r="5" className={styles.dotOut} />
        <text x="212" y="82" className={styles.bandLabel}>
          最大值
        </text>
        <circle cx="405" cy="206" r="5" className={styles.dotOut} />
        <text x="412" y="230" className={styles.bandLabel}>
          最小值
        </text>

        <line x1="40" y1="150" x2="690" y2="150" className={styles.bandEdge} />
        <text x="668" y="144" className={styles.bandLabel} textAnchor="end">
          y = μ
        </text>
        <circle cx="310" cy="150" r="5" className={styles.dotOut} />
        <text x="288" y="172" className={styles.bandLabel}>
          ξ：f(ξ)=μ
        </text>

        <circle cx="500" cy="150" r="0" className={styles.dotOut} />
        <text x="510" y="246" className={styles.bandLabel}>
          过 x 轴 ⇒ 有零点
        </text>

        <text x="40" y="300" className={styles.footNote}>
          三条定理都以「闭区间 + 连续」为前提；换成开区间、或者断掉一处，结论都可能不成立。
        </text>
      </svg>
    </div>
  );
}

/* ==================================================================
 * 08 · 二分法：区间每走一步，长度砍一半
 * ================================================================== */

const BIS_F = (x: number) => x ** 3 - x - 1;
const BIS_IVS: [number, number][] = (() => {
  let a = 1;
  let b = 2;
  const out: [number, number][] = [[a, b]];
  for (let i = 0; i < 4; i += 1) {
    const s = bisectionStep(BIS_F, a, b);
    a = s.a;
    b = s.b;
    out.push([a, b]);
  }
  return out;
})();

export function BisectionIntervalsFigure() {
  const L = 110;
  const R = 660;
  const xOf = (x: number) => L + ((x - 1) / 1) * (R - L);

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 340"
        role="img"
        aria-label="对 x³−x−1 在 [1,2] 上做二分法：区间依次变成 [1,1.5]、[1.25,1.5]、[1.25,1.375]、[1.3125,1.375]，每步长度砍半"
      >
        <text x="20" y="22" className={styles.leadLabel}>
          二分法：每步折半，留下「两端异号」的那一半。x³−x−1 在 [1,2] 上的四步：
        </text>

        <line x1={L} y1="52" x2={L} y2="270" className={styles.axis} />
        <text x={L} y="292" className={styles.tickLabel} textAnchor="middle">
          1
        </text>
        <text x={R} y="292" className={styles.tickLabel} textAnchor="middle">
          2
        </text>

        {BIS_IVS.map(([a, b], i) => {
          const y = 62 + i * 50;
          const w = xOf(b) - xOf(a);
          return (
            <g key={i}>
              <rect x={xOf(a)} y={y} width={w} height="28" rx="6" className={i % 2 === 0 ? styles.deltaBand : styles.epsBand} />
              <line x1={xOf(a)} y1={y} x2={xOf(a)} y2={y + 28} className={styles.axis} />
              <line x1={xOf(b)} y1={y} x2={xOf(b)} y2={y + 28} className={styles.axis} />
              <text x="20" y={y + 19} className={styles.bandLabel}>
                第 {i} 步
              </text>
              <text x={xOf(a) + 4} y={y + 18} className={styles.bandLabel}>
                [{a.toFixed(4)}, {b.toFixed(4)}]　长 {(b - a).toFixed(4)}
              </text>
            </g>
          );
        })}

        <text x="20" y="324" className={styles.footNote}>
          区间长度：1 → 1/2 → 1/4 → 1/8 → …；第 n 步后是 (b−a)/2ⁿ，根离中点不超过一半。
        </text>
      </svg>
    </div>
  );
}
