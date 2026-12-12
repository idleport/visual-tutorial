import React from 'react';
// @ts-ignore
import styles from './SetFigures.module.css';
import {
  POWER_SET_BASE,
  subsetsBySize,
  CARTESIAN_A,
  CARTESIAN_B,
  CARTESIAN_PAIRS,
  SUBSET_DEMO,
  isSubset,
  subsetWitness,
  MEMBERSHIP_CASES,
  SET_SURVEY,
  SET_SURVEY_BARS,
  SET_SURVEY_MAX,
} from './figuresData';

/**
 * 离散数学 2.1「集合的概念与表示」的静态图。
 *
 * 幂集的每行子集个数、笛卡尔积的点数、子集判定的见证元素全部由 figuresData 算出来，
 * check-figure-facts.mjs 读同一份数据做断言（|P(A)| = 2^|A|、|A×B| = |A|·|B|）。
 */

/* ==================================================================
 * 图 1：文氏图里的「属于」与「不属于」
 * ================================================================== */

export function VennBasicsFigure() {
  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 340"
        role="img"
        aria-label="文氏图：全集矩形里的两个集合圆，a 只在 A 里，b 在两个圆的重叠处，c 只在 B 里，d 在两者之外"
      >
        <text x="20" y="22" className={styles.leadLabel}>
          矩形是全集 U，圆是集合。点在圆里就是「属于」，在圆外就是「不属于」。
        </text>

        <rect x="40" y="42" width="640" height="216" rx="14" className={styles.universe} />
        <text x="58" y="66" className={styles.universeLabel}>
          U
        </text>

        <circle cx="290" cy="158" r="102" className={styles.setCircle} />
        <circle cx="430" cy="158" r="102" className={styles.setCircle} />
        <text x="238" y="96" className={styles.setLabel}>
          A
        </text>
        <text x="478" y="96" className={styles.setLabel}>
          B
        </text>

        <circle cx="248" cy="150" r="4.5" className={styles.dot} />
        <text x="248" y="132" className={styles.dotLabel}>
          a
        </text>
        <circle cx="360" cy="180" r="4.5" className={styles.dotBoth} />
        <text x="360" y="162" className={styles.dotLabel}>
          b
        </text>
        <circle cx="470" cy="170" r="4.5" className={styles.dot} />
        <text x="470" y="152" className={styles.dotLabel}>
          c
        </text>
        <circle cx="610" cy="110" r="4.5" className={styles.dotOut} />
        <text x="610" y="94" className={styles.dotLabel}>
          d
        </text>

        <text x="40" y="296" className={styles.fact}>
          a ∈ A　b ∈ A ∩ B　c ∈ B　d ∉ A ∪ B
        </text>
        <text x="40" y="322" className={styles.caseNote}>
          注意 d 在矩形里：它在全集里，只是不属于 A、也不属于 B。全集和集合是两层概念。
        </text>
      </svg>
    </div>
  );
}

/* ==================================================================
 * 图 2：A ⊆ B 是「每个都进得去」
 * ================================================================== */

export function SubsetVennFigure() {
  const okWitness = subsetWitness(SUBSET_DEMO.ok.a, SUBSET_DEMO.ok.b);
  const badWitness = subsetWitness(SUBSET_DEMO.bad.a, SUBSET_DEMO.bad.b);
  const okHolds = isSubset(SUBSET_DEMO.ok.a, SUBSET_DEMO.ok.b);
  const badHolds = isSubset(SUBSET_DEMO.bad.a, SUBSET_DEMO.bad.b);

  const panel = (
    x0: number,
    title: string,
    a: readonly string[],
    b: readonly string[],
    holds: boolean,
    witness: readonly string[],
  ) => (
    <g key={title}>
      <text x={x0} y="58" className={styles.panelTitle}>
        {title}
      </text>
      <circle cx={x0 + 196} cy="205" r="96" className={styles.setCircleB} />
      <circle cx={x0 + 118} cy="205" r="60" className={styles.setCircleA} />
      <text x={x0 + 84} y="140" className={styles.setLabel}>
        A
      </text>
      <text x={x0 + 286} y="100" className={styles.setLabel}>
        B
      </text>

      {a.map((v, i) => {
        const insideB = b.includes(v);
        const cx = insideB ? x0 + 132 + i * 16 : x0 + 78;
        const cy = insideB ? 190 + i * 26 : 205;
        return (
          <g key={`${title}-a-${v}`}>
            <circle cx={cx} cy={cy} r="4.5" className={insideB ? styles.dotOk : styles.dotBad} />
            <text x={cx} y={cy - 12} className={styles.dotLabel}>
              {v}
            </text>
          </g>
        );
      })}
      {b
        .filter((v) => !a.includes(v))
        .map((v, i) => (
          <g key={`${title}-b-${v}`}>
            <circle cx={x0 + 250} cy={196 + i * 26} r="4.5" className={styles.dot} />
            <text x={x0 + 250} y={184 + i * 26} className={styles.dotLabel}>
              {v}
            </text>
          </g>
        ))}

      <text x={x0 + 12} y="330" className={holds ? styles.verdictOk : styles.verdictBad}>
        {holds ? 'A ⊆ B 成立' : `A ⊆ B 不成立：${witness.join('、')} 在 A 里却不在 B 里`}
      </text>
    </g>
  );

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 350"
        role="img"
        aria-label="子集判定：A 的每个元素都在 B 里则 A 是 B 的子集；只要有一个元素在 A 而不在 B，子集关系就不成立"
      >
        <text x="20" y="22" className={styles.leadLabel}>
          子集不是「差不多都进去了」，而是「一个都不能漏」。漏一个就整条不成立。
        </text>
        {panel(
          20,
          '① A = {a, c}，B = {a, b, c}',
          SUBSET_DEMO.ok.a,
          SUBSET_DEMO.ok.b,
          okHolds,
          okWitness,
        )}
        {panel(
          370,
          '② A = {a, d}，B = {a, b, c}',
          SUBSET_DEMO.bad.a,
          SUBSET_DEMO.bad.b,
          badHolds,
          badWitness,
        )}
      </svg>
    </div>
  );
}

/* ==================================================================
 * 图 3：∈ 与 ⊆ 的六组对照
 * ================================================================== */

export function MembershipFigure() {
  const rowH = 40;
  const y0 = 58;

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 320"
        role="img"
        aria-label="属于与包含的对照：左边写 ∈ 的是元素，左边写 ⊆ 的是集合，两者不能互换"
      >
        <text x="20" y="24" className={styles.leadLabel}>
          ∈ 左边是元素，⊆ 左边是集合。把两者互换是最常见的错误。
        </text>

        <text x="42" y="50" className={styles.thCell}>
          写法
        </text>
        <text x="300" y="50" className={styles.thCell}>
          判定
        </text>
        <text x="380" y="50" className={styles.thCell}>
          为什么
        </text>

        {MEMBERSHIP_CASES.map((c, i) => {
          const y = y0 + i * rowH;
          return (
            <g key={c.expr}>
              <rect
                x="30"
                y={y}
                width="660"
                height={rowH - 4}
                rx="8"
                className={i % 2 === 0 ? styles.rowBg : styles.rowBgAlt}
              />
              <text x="42" y={y + 24} className={styles.expr}>
                {c.expr}
              </text>
              <text x="300" y={y + 24} className={c.verdict ? styles.okCell : styles.badCell}>
                {c.verdict ? '成立' : '不成立'}
              </text>
              <text x="380" y={y + 24} className={styles.whyCell}>
                {c.text}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* ==================================================================
 * 图 4：幂集按基数分行
 * ================================================================== */

export function PowerSetFigure() {
  const rows = subsetsBySize(POWER_SET_BASE);
  const total = rows.reduce((sum, r) => sum + r.subsets.length, 0);
  const n = POWER_SET_BASE.length;
  const rowH = 62;
  const y0 = 74;
  const height = y0 + rows.length * rowH + 66;

  const label = (subset: readonly string[]) =>
    subset.length === 0 ? '∅' : `{${subset.join(', ')}}`;

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox={`0 0 720 ${height}`}
        role="img"
        aria-label={`集合 {a, b, c} 的幂集共 ${total} 个子集，按元素个数分组排列`}
      >
        <text x="20" y="24" className={styles.leadLabel}>
          幂集 = 全部子集组成的集合。按「挑了几个元素」分组，数一数就知道为什么是 2
          <tspan dy="-5" className={styles.supCount}>
            {n}
          </tspan>
          <tspan dy="5">。</tspan>
        </text>

        {rows.map((r, i) => {
          const y = y0 + i * rowH;
          let x = 150;
          return (
            <g key={r.size}>
              <rect
                x="20"
                y={y - 18}
                width="680"
                height={rowH - 8}
                rx="10"
                className={styles.rowBg}
              />
              <text x="34" y={y + 8} className={styles.sizeLabel}>
                {r.size} 个元素
              </text>
              <text x="34" y={y + 26} className={styles.countLabel}>
                {r.subsets.length} 个
              </text>
              {r.subsets.map((s) => {
                const text = label(s);
                const w = Math.max(46, text.length * 9 + 22);
                const chipX = x;
                x += w + 10;
                return (
                  <g key={text}>
                    <rect x={chipX} y={y - 8} width={w} height="34" rx="8" className={styles.chip} />
                    <text x={chipX + w / 2} y={y + 14} className={styles.chipText}>
                      {text}
                    </text>
                  </g>
                );
              })}
            </g>
          );
        })}

        <text x="20" y={y0 + rows.length * rowH + 26} className={styles.fact}>
          |P({`{${POWER_SET_BASE.join(', ')}}`})| = 1 + {rows[1].subsets.length} +{' '}
          {rows[2].subsets.length} + {rows[3].subsets.length} = {total} = 2
          <tspan dy="-5" className={styles.supCount}>
            {n}
          </tspan>
        </text>
        <text x="20" y={y0 + rows.length * rowH + 50} className={styles.caseNote}>
          每个元素都有「进 / 不进」两种选择，{n} 个元素就是 2
          <tspan dy="-5" className={styles.supCount}>
            {n}
          </tspan>
          <tspan dy="5"> 种组合——这就是幂集要列 {total} 项的原因。</tspan>
        </text>
      </svg>
    </div>
  );
}

/* ==================================================================
 * 图 5：笛卡尔积是「两张表的全部搭配」
 * ================================================================== */

export function CartesianFigure() {
  const xs = CARTESIAN_A.map((_, i) => 190 + i * 120);
  const ys = CARTESIAN_B.map((_, i) => 100 + i * 80);
  const pairs = CARTESIAN_PAIRS.length;
  const top = ys[0];
  const bottom = ys[ys.length - 1];
  const left = xs[0];
  const right = xs[xs.length - 1];

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 330"
        role="img"
        aria-label={`笛卡尔积：A 有 ${CARTESIAN_A.length} 个元素、B 有 ${CARTESIAN_B.length} 个，网格上有 ${pairs} 个有序对`}
      >
        <text x="20" y="24" className={styles.leadLabel}>
          A × B = 从 A 里挑一个、从 B 里挑一个，配成全部有序对。行数乘列数，就是个数。
        </text>

        {CARTESIAN_A.map((v, i) => (
          <text key={`ax-${v}`} x={xs[i]} y="66" className={styles.axisLabel}>
            {v}
          </text>
        ))}
        {CARTESIAN_B.map((v, i) => (
          <text key={`by-${v}`} x="120" y={ys[i] + 5} className={styles.axisLabel}>
            {v}
          </text>
        ))}
        <text x="112" y="46" className={styles.caseNote}>
          B
        </text>
        <text x={right + 34} y="66" className={styles.caseNote}>
          A
        </text>

        {ys.map((y) => (
          <line key={`h-${y}`} x1={left} y1={y} x2={right} y2={y} className={styles.gridLine} />
        ))}
        {xs.map((x) => (
          <line key={`v-${x}`} x1={x} y1={top - 12} x2={x} y2={bottom} className={styles.gridLine} />
        ))}

        {ys.map((y, j) =>
          xs.map((x, i) => (
            <g key={`pt-${i}-${j}`}>
              <circle cx={x} cy={y} r="5" className={styles.dotPt} />
              <text x={x + 12} y={y - 8} className={styles.pairLabel}>
                ({CARTESIAN_A[i]}, {CARTESIAN_B[j]})
              </text>
            </g>
          )),
        )}

        <text x="546" y="120" className={styles.fact}>
          |A × B| = |A| · |B|
        </text>
        <text x="546" y="146" className={styles.fact}>
          = {CARTESIAN_A.length} · {CARTESIAN_B.length} = {pairs}
        </text>
        <text x="546" y="190" className={styles.caseNote}>
          有序对认顺序：
        </text>
        <text x="546" y="212" className={styles.caseNote}>
          (1, a) ≠ (a, 1)
        </text>
      </svg>
    </div>
  );
}

/* ==================================================================
 * 离散数学 2.2 图 1：四个基本运算各盖住哪一块
 * ================================================================== */

type OpPanel = {
  key: 'union' | 'intersect' | 'diff' | 'complement';
  title: string;
  sub: string;
};

const OP_PANELS: readonly OpPanel[] = [
  {key: 'union', title: 'A ∪ B', sub: '至少在一个里'},
  {key: 'intersect', title: 'A ∩ B', sub: '同时在两个里'},
  {key: 'diff', title: 'A − B', sub: '在 A 里、不在 B 里'},
  {key: 'complement', title: 'A ∪ B', sub: '两个都不在（补集）'},
];

export function SetOpsFigure() {
  const PW = 168;
  const PY = 66;
  const PW_IN = 152;
  const PH_IN = 132;
  const R = 40;
  const CY = 122;

  return (
    <div className={styles.wrap}>
      <svg className={styles.svg} viewBox="0 0 720 230" role="img" aria-label="四种集合运算各覆盖文氏图的哪一块：并集、交集、差集与补集">
        {OP_PANELS.map((panel, index) => {
          const x = 12 + index * (PW + 12);
          const cxA = x + PW_IN / 2 - 16;
          const cxB = x + PW_IN / 2 + 16;
          const boxX = x + 8;
          const clipId = `sop-clip-${panel.key}`;
          const maskId = `sop-mask-${panel.key}`;
          return (
            <g key={panel.key}>
              <defs>
                <clipPath id={clipId}>
                  <circle cx={cxB} cy={CY} r={R} />
                </clipPath>
                {panel.key === 'union' ? (
                  <mask id={`sop-union-${panel.key}`}>
                    <circle cx={cxA} cy={CY} r={R} fill="#fff" />
                    <circle cx={cxB} cy={CY} r={R} fill="#fff" />
                  </mask>
                ) : null}
                <mask id={maskId}>
                  <rect x={boxX} y={PY} width={PW_IN} height={PH_IN} rx={12} fill="#fff" />
                  {panel.key === 'diff' ? (
                    <circle cx={cxB} cy={CY} r={R} fill="#000" />
                  ) : null}
                  {panel.key === 'complement' ? (
                    <>
                      <circle cx={cxA} cy={CY} r={R} fill="#000" />
                      <circle cx={cxB} cy={CY} r={R} fill="#000" />
                    </>
                  ) : null}
                </mask>
              </defs>

              <text x={x + PW_IN / 2} y={36} textAnchor="middle" fontSize="21" fontWeight="700" fill="currentColor">
                {panel.title}
              </text>
              {panel.key === 'complement' ? (
                <line
                  x1={x + PW_IN / 2 - 31}
                  y1={20}
                  x2={x + PW_IN / 2 + 31}
                  y2={20}
                  stroke="currentColor"
                  strokeWidth="2"
                />
              ) : null}
              <text x={x + PW_IN / 2} y={55} textAnchor="middle" fontSize="15" fill="currentColor" fillOpacity="0.7">
                {panel.sub}
              </text>

              <rect x={boxX} y={PY} width={PW_IN} height={PH_IN} rx={12} className={styles.universe} />

              {panel.key === 'union' ? (
                <rect
                  x={boxX}
                  y={PY}
                  width={PW_IN}
                  height={PH_IN}
                  rx={12}
                  className={styles.shade}
                  mask={`url(#sop-union-${panel.key})`}
                />
              ) : null}
              {panel.key === 'intersect' ? (
                <circle cx={cxA} cy={CY} r={R} className={styles.shade} clipPath={`url(#${clipId})`} />
              ) : null}
              {panel.key === 'diff' ? (
                <circle cx={cxA} cy={CY} r={R} className={styles.shade} mask={`url(#${maskId})`} />
              ) : null}
              {panel.key === 'complement' ? (
                <rect
                  x={boxX}
                  y={PY}
                  width={PW_IN}
                  height={PH_IN}
                  rx={12}
                  className={styles.shade}
                  mask={`url(#${maskId})`}
                />
              ) : null}

              <circle cx={cxA} cy={CY} r={R} className={styles.ring} />
              <circle cx={cxB} cy={CY} r={R} className={styles.ring} />
              <text x={cxA - 34} y={CY - R + 26} fontSize="18" fontWeight="700" fill="currentColor">
                A
              </text>
              <text x={cxB + 16} y={CY - R + 26} fontSize="18" fontWeight="700" fill="currentColor">
                B
              </text>
              <text x={boxX + 10} y={PY + 18} fontSize="15" fill="currentColor" fillOpacity="0.6">
                U
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* ==================================================================
 * 离散数学 2.2 图 2：容斥原理为什么要把「两项都有」减掉一次
 * 数字全部来自 figuresData 的 SET_SURVEY_*，与讲义正文同一份。
 * ================================================================== */

export function SurveyBarsFigure() {
  const labelW = 150;
  const barMax = 400;
  const barH = 26;
  const gap = 12;
  const top = 46;
  const height = top + SET_SURVEY_BARS.length * (barH + gap) + 14;

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox={`0 0 720 ${height}`}
        role="img"
        aria-label="容斥原理条形图：全班 45 人里近视 34 人、牙齿不齐 26 人、两项都有 18 人，所以至少有一项 42 人，两项都没有 3 人"
      >
        <text x={12} y={24} fontSize="17" fill="currentColor" fillOpacity="0.75">
          全班 {SET_SURVEY.total} 人：把两项都算上，再减掉重复数的 {SET_SURVEY.both} 个人
        </text>
        {SET_SURVEY_BARS.map((bar, index) => {
          const y = top + index * (barH + gap);
          const width = Math.round((bar.n / SET_SURVEY_MAX) * barMax);
          const highlight = bar.key === 'union' || bar.key === 'neither';
          return (
            <g key={bar.key}>
              <text x={12} y={y + barH - 7} fontSize="17" fill="currentColor" fillOpacity="0.85">
                {bar.label}
              </text>
              <rect
                x={labelW}
                y={y}
                width={width}
                height={barH}
                rx={6}
                className={highlight ? styles.barStrong : styles.barSoft}
              />
              <text x={labelW + width + 10} y={y + barH - 7} fontSize="18" fontWeight="700" fill="currentColor">
                {bar.n}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
