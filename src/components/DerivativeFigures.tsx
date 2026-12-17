import React from 'react';
// @ts-ignore
import styles from './DerivativeFigures.module.css';
import {
  H_SAMPLE,
  H_SAMPLE_VALUES,
  derivativeSquare,
  secantSlopeSquare,
} from './lab/derivativeMath';

/**
 * 高等数学 第 2 章 2.1「导数的概念」的静态图。
 *
 * 约定：
 *   - 图里的差商数字来自 lab/derivativeMath 的计算（x0=1, f=x² → 2+h）；
 *   - 文字用 Unicode（→、·、−、′），不塞 KaTeX；
 *   - 条件类名的 else 分支给真实类，避免 <rect> 回到默认黑填充。
 */

const curvePoints = (f: (x: number) => number, xMin: number, xMax: number, n = 60) =>
  Array.from({length: n + 1}, (_, i) => {
    const x = xMin + ((xMax - xMin) * i) / n;
    return {x, y: f(x)};
  });

export function SecantTangentFigure() {
  const X0 = 1;
  const H = 1;
  const W = 720;
  const HGT = 360;
  const P = {left: 72, right: 470, top: 28, bottom: 300};
  const xMin = 0;
  const xMax = 3;
  const yMin = -0.5;
  const yMax = 8.6;
  const px = (x: number) => P.left + ((x - xMin) / (xMax - xMin)) * (P.right - P.left);
  const py = (y: number) => P.bottom - ((y - yMin) / (yMax - yMin)) * (P.bottom - P.top);
  const f = (x: number) => x * x;
  const pts = curvePoints(f, xMin, xMax);
  const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${px(p.x).toFixed(1)} ${py(p.y).toFixed(1)}`).join(' ');
  const A = {x: px(X0), y: py(f(X0))};
  const B = {x: px(X0 + H), y: py(f(X0 + H))};
  const secant = secantSlopeSquare(X0, H);
  const slope = derivativeSquare(X0);

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox={`0 0 ${W} ${HGT}`}
        role="img"
        aria-label="在 y=x² 上，A=(1,1) 与 B=(2,4) 的割线斜率是 3；h 从 1 缩到 0.01 时差商从 3 到 2.01，趋近切线斜率 2"
      >
        <text x="20" y="22" className={styles.leadLabel}>
          割线的斜率是平均变化率；让 B 沿着曲线滑向 A，割线就转成了切线。
        </text>

        <line x1={P.left} y1={py(0)} x2={P.right} y2={py(0)} className={styles.axis} />
        <line x1={P.left} y1={py(0)} x2={P.left} y2={P.top} className={styles.axis} />
        <path d={d} className={styles.curve} />

        {/* Δx / Δy 的两条辅助线 */}
        <line x1={A.x} y1={A.y} x2={B.x} y2={A.y} className={styles.guide} strokeDasharray="4 4" />
        <line x1={B.x} y1={A.y} x2={B.x} y2={B.y} className={styles.guide} strokeDasharray="4 4" />

        {/* 割线 AB 与切线 */}
        <line x1={px(0.45)} y1={py(slope * (0.45 - X0) + f(X0))} x2={px(2.05)} y2={py(slope * (2.05 - X0) + f(X0))} className={styles.tangent} strokeDasharray="7 5" />
        <line x1={A.x} y1={A.y} x2={B.x} y2={B.y} className={styles.secant} />

        <circle cx={A.x} cy={A.y} r="5" className={styles.pointA} />
        <circle cx={B.x} cy={B.y} r="5" className={styles.pointB} />
        <text x={A.x - 12} y={A.y + 20} className={styles.nodeLabel}>
          A(1, 1)
        </text>
        <text x={B.x + 8} y={B.y - 8} className={styles.nodeLabel}>
          B(2, 4)
        </text>
        <text x={(A.x + B.x) / 2} y={A.y + 20} textAnchor="middle" className={styles.measure}>
          Δx = h = 1
        </text>
        <text x={B.x + 10} y={(A.y + B.y) / 2} className={styles.measure}>
          Δy = f(1+h) − f(1) = 3
        </text>

        <text x="500" y="50" className={styles.sideTitle}>
          x₀ = 1，f(x) = x²
        </text>
        <text x="500" y="78" className={styles.sideHead}>
          h　　差商 (f(x₀+h)−f(x₀))/h
        </text>
        {H_SAMPLE.map((h, i) => (
          <text x="500" y={104 + i * 26} className={styles.sideLine} key={h}>
            {String(h).padEnd(5, ' ')}　{Number(H_SAMPLE_VALUES[i].toFixed(3))}
          </text>
        ))}
        <text x="500" y="220" className={styles.sideLine}>
          ↓ h → 0
        </text>
        <text x="500" y="246" className={styles.sideAnswer}>
          f′(1) = 2
        </text>
        <text x="500" y="272" className={styles.sideNote}>
          割线斜率 {secant} → 切线斜率 {slope}
        </text>

        <text x="20" y="338" className={styles.footNote}>
          蓝色实线是割线 AB；青色虚线是 A 点的切线。h 越小，割线越贴切线——导数是这条切线的斜率。
        </text>
      </svg>
    </div>
  );
}

export function ContinuousDifferentiableFigure() {
  const leftCx = 185;
  const rightCx = 535;
  const cy = 160;
  const sx = 62;
  const sy = 40;
  const lx = (x: number) => leftCx + x * sx;
  const ly = (y: number) => cy - y * sy;
  const rx = (x: number) => rightCx + x * sx;
  const ry = (y: number) => cy - y * sy;
  const para = curvePoints((x) => x * x, -1.55, 1.55, 50)
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${rx(p.x).toFixed(1)} ${ry(p.y).toFixed(1)}`)
    .join(' ');

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 300"
        role="img"
        aria-label="y=|x| 在 0 连续但左右差商 −1 和 +1 不相等，所以不可导；y=x² 在 0 光滑，导数 0"
      >
        <text x="20" y="22" className={styles.leadLabel}>
          可导一定连续；连续不一定可导。左边有尖角，差商从两边凑不到一起。
        </text>

        <rect x="20" y="40" width="330" height="200" rx="14" className={styles.card} />
        <text x="34" y="66" className={styles.panelTitle}>
          ① y = |x|：连续，但在 0 不可导
        </text>
        <line x1={lx(-1.55)} y1={ly(0)} x2={lx(1.55)} y2={ly(0)} className={styles.axis} />
        <line x1={lx(0)} y1={ly(-0.35)} x2={lx(0)} y2={ly(1.85)} className={styles.axis} />
        <path d={`M ${lx(-1.5)} ${ly(1.5)} L ${lx(0)} ${ly(0)} L ${lx(1.5)} ${ly(1.5)}`} className={styles.curve} />
        <circle cx={lx(0)} cy={ly(0)} r="4.5" className={styles.pointHot} />
        <text x={lx(-1.1)} y={ly(1.15)} className={styles.smallNote}>左斜率 −1</text>
        <text x={lx(0.42)} y={ly(1.15)} className={styles.smallNote}>右斜率 +1</text>
        <text x="34" y="222" className={styles.noteWarn}>
          左差商 −1，右差商 +1 → 极限不存在
        </text>

        <rect x="370" y="40" width="330" height="200" rx="14" className={styles.card} />
        <text x="384" y="66" className={styles.panelTitle}>
          ② y = x²：连续，也可导
        </text>
        <line x1={rx(-1.55)} y1={ry(0)} x2={rx(1.55)} y2={ry(0)} className={styles.axis} />
        <line x1={rx(0)} y1={ry(-0.35)} x2={rx(0)} y2={ry(1.85)} className={styles.axis} />
        <path d={para} className={styles.curve} />
        <circle cx={rx(0)} cy={ry(0)} r="4.5" className={styles.pointHot} />
        <text x="384" y="222" className={styles.noteOk}>
          左右差商都 → 0：f′(0) = 0
        </text>

        <text x="20" y="282" className={styles.footNote}>
          差商从左右两边要走到同一个数，导数才存在；尖角处两边走不到一起。
        </text>
      </svg>
    </div>
  );
}



export function SpeedometerFigure() {
  const cx = 150;
  const cy = 184;
  const R = 102;
  const angleOf = (v: number) => 200 - (v / 120) * 220;
  const pt = (v: number, r: number) => {
    const a = (angleOf(v) * Math.PI) / 180;
    return {x: cx + r * Math.cos(a), y: cy - r * Math.sin(a)};
  };
  const arc = Array.from({length: 61}, (_, i) => {
    const q = pt((120 * i) / 60, R);
    return `${i === 0 ? 'M' : 'L'} ${q.x.toFixed(1)} ${q.y.toFixed(1)}`;
  }).join(' ');
  const values = [0, 20, 40, 60, 80, 100, 120];
  const needle = pt(60, 64);
  const hs = [1, 0.5, 0.1, 0.01];

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 300"
        role="img"
        aria-label="左边是汽车速度表，指针指在 60 km/h；右边说明这个读数其实是「越来越短的一小段」的平均速度：h=1→5, h=0.1→4.1, h→0→4"
      >
        <text x="20" y="22" className={styles.leadLabel}>
          仪表盘只给你一个数：60 km/h。它是哪一段的平均速度？把这段时间越切越短，答案才浮现出来。
        </text>

        <rect x="20" y="44" width="330" height="236" rx="14" className={styles.card} />
        <text x="34" y="68" className={styles.panelTitle}>① 仪表盘：此刻的读数</text>
        <path d={arc} className={styles.dialArc} />
        {values.map((v) => {
          const tick1 = pt(v, 98);
          const tick2 = pt(v, 88);
          const label = pt(v, 72);
          return (
            <g key={v}>
              <line x1={tick1.x} y1={tick1.y} x2={tick2.x} y2={tick2.y} className={styles.dialTick} />
              <text x={label.x} y={label.y + 4} className={styles.dialNum}>
                {v}
              </text>
            </g>
          );
        })}
        <line x1={cx} y1={cy} x2={needle.x} y2={needle.y} className={styles.dialNeedle} />
        <circle cx={cx} cy={cy} r="6" className={styles.dialCenter} />
        <text x={cx} y={cy + 54} textAnchor="middle" className={styles.dialReadout}>
          60
        </text>
        <text x={cx} y={cy + 72} textAnchor="middle" className={styles.dialUnit}>
          km/h
        </text>
        <text x="34" y="268" className={styles.smallNote}>
          表针只告诉你「此刻多快」，没告诉你这个数是从哪一段算出来的。
        </text>

        <rect x="370" y="44" width="330" height="236" rx="14" className={styles.card} />
        <text x="384" y="68" className={styles.panelTitle}>② 它只能是「越来越短的一段」的极限</text>
        <text x="384" y="96" className={styles.noteLine}>
          从 t=2 到 t=2+h：平均速度 = [s(2+h) − s(2)] / h = 4 + h
        </text>
        {hs.map((h, i) => (
          <g key={h}>
            <text x="384" y={122 + i * 24} className={styles.sideLine}>
              h = {String(h).padEnd(5, ' ')} → {secantSlopeSquare(2, h).toFixed(2)} m/s
            </text>
            <rect
              x="550"
              y={112 + i * 24}
              width={Math.max(4, (h / 1) * 88)}
              height="12"
              rx="3"
              className={styles.dialBar}
            />
          </g>
        ))}
        <text x="384" y="236" className={styles.stepAnswer}>
          h → 0：→ 4 m/s
        </text>
        <text x="384" y="262" className={styles.smallNote}>
          越短，平均速度越接近 t=2 的瞬时速度。
        </text>
      </svg>
    </div>
  );
}

export function DefinitionStepsFigure() {
  const x0 = 3;
  const slope = secantSlopeSquare(x0, 0.1);
  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 290"
        role="img"
        aria-label="用定义求导的三步：写增量、算差商、取极限；以 f(x)=x² 在 x0=3 为例得 6"
      >
        <text x="20" y="22" className={styles.leadLabel}>
          用定义求导只有三步。以 f(x)=x² 在 x₀=3 为例：写完差商再让 h→0。
        </text>

        <rect x="20" y="44" width="210" height="146" rx="12" className={styles.card} />
        <text x="34" y="70" className={styles.stepTitle}>① 写增量</text>
        <text x="34" y="104" className={styles.stepFormula}>Δy = f(3+h) − f(3)</text>
        <text x="34" y="130" className={styles.stepFormula}>= (3+h)² − 9</text>
        <text x="34" y="156" className={styles.stepFormula}>= 6h + h²</text>

        <text x="235" y="122" className={styles.arrowBig}>→</text>

        <rect x="250" y="44" width="210" height="146" rx="12" className={styles.card} />
        <text x="264" y="70" className={styles.stepTitle}>② 算差商</text>
        <text x="264" y="104" className={styles.stepFormula}>Δy / Δx = (6h + h²) / h</text>
        <text x="264" y="130" className={styles.stepFormula}>= 6 + h</text>
        <text x="264" y="156" className={styles.stepNote}>h≠0，可以约掉 h</text>

        <text x="465" y="122" className={styles.arrowBig}>→</text>

        <rect x="480" y="44" width="220" height="146" rx="12" className={styles.card} />
        <text x="494" y="70" className={styles.stepTitle}>③ 取极限</text>
        <text x="494" y="108" className={styles.stepFormula}>h → 0：6 + h → 6</text>
        <text x="494" y="145" className={styles.stepAnswer}>f′(3) = 6</text>
        <text x="494" y="173" className={styles.stepNote}>这是 f′(x)=2x 在 x=3 的值</text>

        <text x="20" y="232" className={styles.stepNote}>
          h = 0.1 → {slope.toFixed(1)}；h = 0.01 → {secantSlopeSquare(3, 0.01).toFixed(2)}；h → 0 → 6
        </text>
        <text x="20" y="262" className={styles.footNote}>
          先写下差商、化简，最后才令 h→0；不能一开始把 h 当 0（0/0 没有意义）。
        </text>
      </svg>
    </div>
  );
}

export function NonDifferentiableCasesFigure() {
  // 三个小图的局部坐标
  const panel = (i: number, title: string) => (
    <g key={title}>
      <rect x={20 + i * 235} y="44" width="220" height="206" rx="14" className={styles.card} />
      <text x={34 + i * 235} y="70" className={styles.panelTitle}>
        {title}
      </text>
    </g>
  );
  const cbrtPts: string[] = [];
  for (let k = 0; k <= 60; k += 1) {
    const xx = -1.45 + (2.9 * k) / 60;
    cbrtPts.push(`${k === 0 ? 'M' : 'L'} ${(545 + xx * 58).toFixed(1)} ${(175 - Math.cbrt(xx) * 54).toFixed(1)}`);
  }
  const cbrtPath = cbrtPts.join(' ');

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 290"
        role="img"
        aria-label="连续但不可导的三种典型：尖点 y=|x|、断点符号函数、竖直切线 y=∛x"
      >
        <text x="20" y="22" className={styles.leadLabel}>
          连续不一定可导：下面三种“翻车”方式，都是差商走不到一个有限的数。
        </text>

        {panel(0, '① 尖点：y = |x|')}
        <line x1="40" y1="180" x2="220" y2="180" className={styles.axis} />
        <line x1="130" y1="210" x2="130" y2="86" className={styles.axis} />
        <path d="M 70 110 L 130 180 L 190 110" className={styles.curve} />
        <circle cx="130" cy="180" r="4" className={styles.pointHot} />
        <text x="132" y="230" className={styles.smallNote}>
          左差商 −1，右差商 +1：对不上
        </text>

        {panel(1, '② 断点：符号函数')}
        <line x1="270" y1="180" x2="450" y2="180" className={styles.axis} />
        <line x1="360" y1="210" x2="360" y2="90" className={styles.axis} />
        <line x1="290" y1="190" x2="352" y2="190" className={styles.curve} />
        <line x1="368" y1="118" x2="430" y2="118" className={styles.curve} />
        <circle cx="360" cy="190" r="4" className={styles.pointHot} />
        <circle cx="360" cy="118" r="4" className={styles.pointHot} />
        <text x="365" y="230" className={styles.smallNote}>
          不连续 ⇒ 不可导
        </text>

        {panel(2, '③ 竖直切线：y = ∛x')}
        <line x1="495" y1="180" x2="690" y2="180" className={styles.axis} />
        <line x1="545" y1="205" x2="545" y2="80" className={styles.axis} />
        <path d={cbrtPath} className={styles.curve} />
        <text x="555" y="230" className={styles.smallNote}>
          差商 → ∞，极限不是有限数
        </text>

        <text x="20" y="276" className={styles.footNote}>
          可导先要连续；连续也还得“左右差商能对到同一个数”。尖角、断点、竖直切线都不行。
        </text>
      </svg>
    </div>
  );
}

export function DerivativeChapterMapFigure({
  items,
}: {
  items: readonly {no: string; title: string; state?: string}[];
}) {
  return (
    <div className={styles.wrap}>
      <svg className={styles.svg} viewBox={`0 0 720 ${54 + Math.ceil(items.length / 2) * 52}`} role="img" aria-label="第 2 章导数与微分目录地图">
        <text x="20" y="22" className={styles.leadLabel}>
          第 2 章 · 导数与微分：先把导数说清，再学怎么算、高阶导数和微分。
        </text>
        {items.map((it, i) => {
          const col = i % 2;
          const row = Math.floor(i / 2);
          const x = 20 + col * 350;
          const y = 40 + row * 52;
          return (
            <g key={it.no}>
              <rect x={x} y={y} width="330" height="42" rx="10" className={styles.card} />
              <text x={x + 14} y={y + 27} className={styles.mapNo}>
                {it.no}
              </text>
              <text x={x + 62} y={y + 27} className={styles.mapTitle}>
                {it.title}
              </text>
              <text x={x + 318} y={y + 27} textAnchor="end" className={it.state === '已上线' ? styles.noteOk : styles.smallNote}>
                {it.state === '已上线' ? '已上线' : '待填充'}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
