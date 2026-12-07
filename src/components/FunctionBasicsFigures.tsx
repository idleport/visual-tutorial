import React from 'react';
// @ts-ignore
import styles from './FunctionBasicsFigures.module.css';

/**
 * 第 1 章 01 讲「函数」的 5 张静态解释图。
 * 纯手绘 SVG，不交互；文字一律用 Unicode，避免把 KaTeX 塞进 SVG。
 *
 * 两张并排的图用「同一个坐标系 + 两个 viewBox 窗口」实现：
 * 桌面端左右并排，窄屏自动上下堆叠，避免把字缩到看不清。
 */

/** 采样折线：把参数 t0→t1 映射成 SVG 坐标串。 */
function poly(
  t0: number,
  t1: number,
  n: number,
  toXY: (t: number) => [number, number],
): string {
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) {
    const t = t0 + ((t1 - t0) * i) / n;
    const [px, py] = toXY(t);
    pts.push(`${px.toFixed(1)},${py.toFixed(1)}`);
  }
  return pts.join(' ');
}

function ArrowHead({ id, cls }: { id: string; cls: string }) {
  return (
    <marker
      id={id}
      viewBox="0 0 10 10"
      refX="9"
      refY="5"
      markerWidth="6"
      markerHeight="6"
      orient="auto"
    >
      <path d="M 0 1 L 9 5 L 0 9 Z" className={cls} />
    </marker>
  );
}

/* ============ 1. 是函数 / 不是函数 ============ */
export function FunctionMachineFigure() {
  return (
    <div className={styles.pair}>
      <svg
        className={styles.svg}
        viewBox="12 14 330 250"
        role="img"
        aria-label="是函数：输入 3 与 −3 都经过平方得到同一个输出 9"
      >
        <defs>
          <ArrowHead id="fbf-fm-ok" cls={styles.headBrand} />
        </defs>
        <rect x="12" y="14" width="330" height="250" rx="16" className={styles.panel} />
        <text x="177" y="46" className={styles.panelTitleOk}>
          ✓ 是函数
        </text>
        <text x="177" y="68" className={styles.panelSub}>
          不同的输入 → 同一个输出
        </text>

        <circle cx="68" cy="122" r="19" className={styles.node} />
        <text x="68" y="127" className={styles.nodeText}>
          3
        </text>
        <circle cx="68" cy="200" r="19" className={styles.node} />
        <text x="68" y="205" className={styles.nodeText}>
          −3
        </text>

        <rect x="112" y="98" width="94" height="126" rx="14" className={styles.ruleBox} />
        <text x="159" y="148" className={styles.ruleTitle}>
          规则 f
        </text>
        <text x="159" y="172" className={styles.ruleSub}>
          平方
        </text>

        <circle cx="287" cy="161" r="19" className={styles.node} />
        <text x="287" y="166" className={styles.nodeText}>
          9
        </text>

        <line
          x1="88"
          y1="126"
          x2="110"
          y2="140"
          className={styles.flow}
          markerEnd="url(#fbf-fm-ok)"
        />
        <line
          x1="88"
          y1="196"
          x2="110"
          y2="182"
          className={styles.flow}
          markerEnd="url(#fbf-fm-ok)"
        />
        <line
          x1="208"
          y1="161"
          x2="262"
          y2="161"
          className={styles.flow}
          markerEnd="url(#fbf-fm-ok)"
        />
      </svg>

      <svg
        className={styles.svg}
        viewBox="378 14 330 250"
        role="img"
        aria-label="不是函数：输入 9 经过关系 x 等于 y 平方，同时得到 3 与 −3 两个输出"
      >
        <defs>
          <ArrowHead id="fbf-fm-bad" cls={styles.headBad} />
        </defs>
        <rect x="378" y="14" width="330" height="250" rx="16" className={styles.panel} />
        <text x="543" y="46" className={styles.panelTitleBad}>
          ✗ 不是函数
        </text>
        <text x="543" y="68" className={styles.panelSub}>
          同一个输入 → 两个输出
        </text>

        <circle cx="426" cy="161" r="19" className={styles.node} />
        <text x="426" y="166" className={styles.nodeText}>
          9
        </text>

        <rect x="470" y="98" width="94" height="126" rx="14" className={styles.ruleBoxBad} />
        <text x="517" y="148" className={styles.ruleTitle}>
          关系
        </text>
        <text x="517" y="172" className={styles.ruleSub}>
          x = y²
        </text>

        <circle cx="645" cy="120" r="19" className={styles.nodeBad} />
        <text x="645" y="125" className={styles.nodeText}>
          3
        </text>
        <circle cx="645" cy="202" r="19" className={styles.nodeBad} />
        <text x="645" y="207" className={styles.nodeText}>
          −3
        </text>

        <line
          x1="446"
          y1="155"
          x2="468"
          y2="141"
          className={styles.flowBad}
          markerEnd="url(#fbf-fm-bad)"
        />
        <line
          x1="446"
          y1="167"
          x2="468"
          y2="181"
          className={styles.flowBad}
          markerEnd="url(#fbf-fm-bad)"
        />
        <line
          x1="566"
          y1="141"
          x2="620"
          y2="123"
          className={styles.flowBad}
          markerEnd="url(#fbf-fm-bad)"
        />
        <line
          x1="566"
          y1="181"
          x2="620"
          y2="199"
          className={styles.flowBad}
          markerEnd="url(#fbf-fm-bad)"
        />
      </svg>
    </div>
  );
}

/* ============ 2. 定义域：三条数轴取交集 ============ */
const DM = (v: number) => 150 + (v + 3) * (510 / 9);
const DM_LEFT = 150;
const DM_RIGHT = 660;

export function DomainNumberLine() {
  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 310"
        role="img"
        aria-label="三条数轴：根号要求 x 大于等于 −1，分母要求 x 不等于 2，取交集得到 −1 到 2 再并上 2 到正无穷"
      >
        <defs>
          <ArrowHead id="fbf-dm" cls={styles.headBrand} />
        </defs>

        {/* 对齐参考线 */}
        <line x1={DM(-1)} y1="58" x2={DM(-1)} y2="250" className={styles.guide} />
        <line x1={DM(2)} y1="58" x2={DM(2)} y2="250" className={styles.guide} />

        {/* ① 根号约束 */}
        <text x="140" y="76" className={styles.rowLabel}>
          ① 根号：x ≥ −1
        </text>
        <line x1={DM_LEFT} y1="86" x2={DM_RIGHT} y2="86" className={styles.base} />
        <line
          x1={DM(-1)}
          y1="86"
          x2={DM_RIGHT}
          y2="86"
          className={styles.seg}
          markerEnd="url(#fbf-dm)"
        />
        <circle cx={DM(-1)} cy="86" r="5" className={styles.dotIn} />

        {/* ② 分母约束 */}
        <text x="140" y="154" className={styles.rowLabel}>
          ② 分母：x ≠ 2
        </text>
        <line x1={DM_LEFT} y1="164" x2={DM_RIGHT} y2="164" className={styles.ghost} />
        <circle cx={DM(2)} cy="164" r="5.5" className={styles.dotOut} />

        {/* ③ 交集 */}
        <text x="140" y="232" className={styles.rowLabel}>
          ③ 同时满足
        </text>
        <line x1={DM_LEFT} y1="242" x2={DM_RIGHT} y2="242" className={styles.base} />
        <line x1={DM(-1)} y1="242" x2={DM(2)} y2="242" className={styles.seg} />
        <line
          x1={DM(2)}
          y1="242"
          x2={DM_RIGHT}
          y2="242"
          className={styles.seg}
          markerEnd="url(#fbf-dm)"
        />
        <circle cx={DM(-1)} cy="242" r="5" className={styles.dotIn} />
        <circle cx={DM(2)} cy="242" r="5.5" className={styles.dotOut} />

        {/* 刻度 */}
        {[-1, 0, 2, 4, 6].map((v) => (
          <g key={`t-${v}`}>
            <line x1={DM(v)} y1="238" x2={DM(v)} y2="246" className={styles.tick} />
            <text x={DM(v)} y="262" className={styles.tickLabel}>
              {v === -1 ? '−1' : v}
            </text>
          </g>
        ))}

        <text x="400" y="294" className={styles.interval}>
          D = [−1, 2) ∪ (2, +∞)
        </text>
        <text x="660" y="294" className={styles.legendText}>
          ● 取到　○ 取不到
        </text>
      </svg>
    </div>
  );
}

/* ============ 3. 垂直线检验 ============ */
const VT_PARABOLA = poly(-2.2, 2.2, 64, (t) => [177 + 30 * t, 245 - 30 * t * t]);
const VT_SIDEWAYS = poly(-1.85, 1.85, 64, (t) => [452 + 28 * t * t, 235 - 28 * t]);

export function VerticalLineTestFigure() {
  return (
    <div className={styles.pair}>
      <svg
        className={styles.svg}
        viewBox="12 12 330 290"
        role="img"
        aria-label="过检验：抛物线 y 等于 x 平方被竖线 x 等于 1 只交于一点"
      >
        <rect x="12" y="12" width="330" height="290" rx="16" className={styles.panel} />
        <text x="177" y="42" className={styles.panelTitleOk}>
          ✓ 过检验
        </text>
        <text x="177" y="62" className={styles.panelSub}>
          每条竖线最多交一点
        </text>
        <line x1="70" y1="245" x2="300" y2="245" className={styles.axis} />
        <line x1="177" y1="92" x2="177" y2="258" className={styles.axis} />
        <text x="300" y="238" className={styles.axisLabel}>
          x
        </text>
        <text x="185" y="98" className={styles.axisLabel}>
          y
        </text>
        <polyline points={VT_PARABOLA} className={styles.curveA} />
        <text x="252" y="152" className={styles.labelInline}>
          y = x²
        </text>
        <line x1="207" y1="245" x2="207" y2="196" className={styles.testLine} />
        <circle cx="207" cy="215" r="5" className={styles.dotFill} />
        <text x="207" y="268" className={styles.tickLabel}>
          x = 1
        </text>
      </svg>

      <svg
        className={styles.svg}
        viewBox="378 12 330 290"
        role="img"
        aria-label="不过检验：横抛物线 x 等于 y 平方被竖线 x 等于 1 同时交于两点"
      >
        <rect x="378" y="12" width="330" height="290" rx="16" className={styles.panel} />
        <text x="543" y="42" className={styles.panelTitleBad}>
          ✗ 不过检验
        </text>
        <text x="543" y="62" className={styles.panelSub}>
          x = 1 与图像交两点
        </text>
        <line x1="396" y1="235" x2="656" y2="235" className={styles.axis} />
        <line x1="452" y1="92" x2="452" y2="290" className={styles.axis} />
        <text x="656" y="228" className={styles.axisLabel}>
          x
        </text>
        <text x="460" y="98" className={styles.axisLabel}>
          y
        </text>
        <polyline points={VT_SIDEWAYS} className={styles.curveBad} />
        <text x="556" y="150" className={styles.labelInline}>
          x = y²
        </text>
        <line x1="480" y1="235" x2="480" y2="180" className={styles.testLine} />
        <circle cx="480" cy="207" r="5" className={styles.dotFillBad} />
        <circle cx="480" cy="263" r="5" className={styles.dotFillBad} />
        <text x="490" y="228" className={styles.labelInline}>
          x = 1
        </text>
      </svg>
    </div>
  );
}

/* ============ 4. 分段函数与接缝 ============ */
const PW_LINE = poly(-2.55, -0.03, 40, (t) => [150 + 42 * t, 235 - 28 * (t + 1)]);
const PW_CURVE = poly(0, 1.9, 48, (t) => [150 + 42 * t, 235 - 28 * t * t]);

export function PiecewiseFigure() {
  return (
    <div className={styles.pair}>
      <svg
        className={styles.svg}
        viewBox="12 12 330 300"
        role="img"
        aria-label="分段函数在 x 等于 0 处，左段端点画空心点、右段起点画实心点"
      >
        <rect x="12" y="12" width="330" height="300" rx="16" className={styles.panel} />
        <text x="177" y="42" className={styles.panelTitleOk}>
          两段规则，一个函数
        </text>
        <text x="177" y="62" className={styles.panelSub}>
          {'x < 0 用 x + 1，x ≥ 0 用 x²'}
        </text>
        <line x1="36" y1="235" x2="292" y2="235" className={styles.axis} />
        <line x1="150" y1="96" x2="150" y2="300" className={styles.axis} />
        <text x="292" y="228" className={styles.axisLabel}>
          x
        </text>
        <text x="158" y="102" className={styles.axisLabel}>
          y
        </text>
        <polyline points={PW_LINE} className={styles.curveB} />
        <polyline points={PW_CURVE} className={styles.curveA} />
        <line x1="150" y1="198" x2="150" y2="250" className={styles.seam} />
        <circle cx="150" cy="207" r="5.5" className={styles.dotHollow} />
        <circle cx="150" cy="235" r="5" className={styles.dotFill} />
        <text x="36" y="298" className={styles.note}>
          ● 取到　○ 取不到
        </text>
      </svg>

      <svg
        className={styles.svg}
        viewBox="378 12 330 300"
        role="img"
        aria-label="三档阶梯电价示意图：用量跨过档位，单价跳高一格"
      >
        <rect x="378" y="12" width="330" height="300" rx="16" className={styles.panel} />
        <text x="543" y="42" className={styles.panelTitleOk}>
          阶梯电价（示意）
        </text>
        <text x="543" y="62" className={styles.panelSub}>
          用得越多，单价越高
        </text>
        <line x1="392" y1="265" x2="690" y2="265" className={styles.axis} />
        <line x1="404" y1="92" x2="404" y2="278" className={styles.axis} />
        <text x="686" y="284" className={styles.axisLabel} textAnchor="end">
          用量
        </text>
        <text x="418" y="86" className={styles.axisLabel}>
          单价
        </text>
        <line x1="404" y1="212" x2="500" y2="212" className={styles.step} />
        <line x1="500" y1="212" x2="500" y2="174" className={styles.stepJump} />
        <line x1="500" y1="174" x2="590" y2="174" className={styles.step} />
        <line x1="590" y1="174" x2="590" y2="136" className={styles.stepJump} />
        <line x1="590" y1="136" x2="678" y2="136" className={styles.step} />
        <text x="452" y="202" className={styles.stepLabel}>
          一档
        </text>
        <text x="545" y="164" className={styles.stepLabel}>
          二档
        </text>
        <text x="634" y="126" className={styles.stepLabel}>
          三档
        </text>
        <text x="392" y="302" className={styles.note}>
          只画档位分界，不写具体电价
        </text>
      </svg>
    </div>
  );
}

/* ============ 5. 四个基本性质 ============ */
const PG_SIN = poly(-3.3, 3.3, 80, (t) => [100 + t * 24.2, 57 - 29 * Math.sin(t)]);
const PG_MONO = poly(0, 1.75, 40, (t) => [40 + 80 * t, 96 - 26 * t * t]);
const PG_ODD = poly(-1.2, 1.2, 60, (t) => [100 + 60 * t, 58 - 26 * t * t * t]);
const PG_PERIOD = poly(0, 2, 80, (t) => [16 + 84 * t, 60 - 26 * Math.sin(2 * Math.PI * t)]);

export function PropertiesGrid() {
  return (
    <ul className={styles.grid}>
      <li className={styles.card}>
        <p className={styles.cardTitle}>① 有界性</p>
        <p className={styles.cardFormula}>存在 M，使 |f(x)| ≤ M</p>
        <svg className={styles.cardSvg} viewBox="0 0 200 112" role="img" aria-label="正弦曲线被 y 等于正负 1 两条虚线夹住">
          <line x1="16" y1="57" x2="192" y2="57" className={styles.axis} />
          <line x1="100" y1="14" x2="100" y2="100" className={styles.axis} />
          <rect x="20" y="28" width="160" height="58" className={styles.band} />
          <line x1="20" y1="28" x2="180" y2="28" className={styles.boundLine} />
          <line x1="20" y1="86" x2="180" y2="86" className={styles.boundLine} />
          <polyline points={PG_SIN} className={styles.curveA} />
          <text x="186" y="24" className={styles.note} textAnchor="end">
            y = 1
          </text>
          <text x="186" y="98" className={styles.note} textAnchor="end">
            y = −1
          </text>
        </svg>
        <p className={styles.cardNote}>sin x 被夹在 −1 与 1 之间；1/x 在 (0, 1) 上没有上界。</p>
      </li>

      <li className={styles.card}>
        <p className={styles.cardTitle}>② 单调性</p>
        <p className={styles.cardFormula}>{'x₁ < x₂ ⇒ f(x₁) < f(x₂)'}</p>
        <svg className={styles.cardSvg} viewBox="0 0 200 118" role="img" aria-label="递增曲线上取两点，右边那点更高">
          <line x1="24" y1="96" x2="186" y2="96" className={styles.axis} />
          <line x1="40" y1="22" x2="40" y2="104" className={styles.axis} />
          <polyline points={PG_MONO} className={styles.curveA} />
          <line x1="96" y1="83.3" x2="96" y2="96" className={styles.testLine} />
          <line x1="160" y1="37.5" x2="160" y2="96" className={styles.testLine} />
          <circle cx="96" cy="83.3" r="4.5" className={styles.dotFill} />
          <circle cx="160" cy="37.5" r="4.5" className={styles.dotFill} />
          <text x="96" y="110" className={styles.tickLabel}>
            x₁
          </text>
          <text x="160" y="110" className={styles.tickLabel}>
            x₂
          </text>
        </svg>
        <p className={styles.cardNote}>「单调」必须在同一个区间里说：1/x 在 (0, +∞) 上递减，但整个定义域上不是单调的。</p>
      </li>

      <li className={styles.card}>
        <p className={styles.cardTitle}>③ 奇偶性</p>
        <p className={styles.cardFormula}>f(−x) = f(x) 偶　f(−x) = −f(x) 奇</p>
        <svg className={styles.cardSvg} viewBox="0 0 200 112" role="img" aria-label="立方曲线关于原点中心对称，两点连线过原点">
          <line x1="20" y1="58" x2="184" y2="58" className={styles.axis} />
          <line x1="100" y1="12" x2="100" y2="102" className={styles.axis} />
          <polyline points={PG_ODD} className={styles.curveA} />
          <line x1="40" y1="84" x2="160" y2="32" className={styles.testLine} />
          <circle cx="40" cy="84" r="4.5" className={styles.dotFill} />
          <circle cx="160" cy="32" r="4.5" className={styles.dotFill} />
        </svg>
        <p className={styles.cardNote}>偶函数关于 y 轴对称，奇函数关于原点对称；前提是定义域本身关于原点对称。</p>
      </li>

      <li className={styles.card}>
        <p className={styles.cardTitle}>④ 周期性</p>
        <p className={styles.cardFormula}>f(x + T) = f(x)，T &gt; 0</p>
        <svg className={styles.cardSvg} viewBox="0 0 200 112" role="img" aria-label="正弦曲线重复出现，一个周期用括号标出">
          <line x1="16" y1="60" x2="190" y2="60" className={styles.axis} />
          <rect x="16" y="30" width="84" height="58" className={styles.band} />
          <polyline points={PG_PERIOD} className={styles.curveA} />
          <line x1="16" y1="100" x2="100" y2="100" className={styles.tick} />
          <line x1="16" y1="96" x2="16" y2="104" className={styles.tick} />
          <line x1="100" y1="96" x2="100" y2="104" className={styles.tick} />
          <text x="58" y="95" className={styles.tickLabel}>
            T
          </text>
        </svg>
        <p className={styles.cardNote}>要求对定义域内每个 x 都成立；sin x 的周期是 2π，而 x² 不是周期函数。</p>
      </li>
    </ul>
  );
}
