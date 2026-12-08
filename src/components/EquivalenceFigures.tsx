import React from 'react';
// @ts-ignore
import styles from './EquivalenceFigures.module.css';
import { FORMULA_CLASSES, rowCountOf, truthRows, verdictText } from './figuresData';

/**
 * 第 1 章 1.3「命题等价式」的静态解释图（4 张）。
 * 纯手绘 SVG，不交互；文字一律用 Unicode，避免把 KaTeX 塞进 SVG。
 */

function ArrowHead({ id, cls }: { id: string; cls: string }) {
  return (
    <marker
      id={id}
      viewBox="0 0 10 10"
      refX="9"
      refY="5"
      markerWidth="6.5"
      markerHeight="6.5"
      orient="auto-start-reverse"
    >
      <path d="M 0 1 L 9 5 L 0 9 Z" className={cls} />
    </marker>
  );
}

/* ============ 1. 三类公式 ============ */
const COL_X = [20, 255, 490];
const COL_W = 210;
const HEAD_Y = 96;
const ROW_H = 24;
const ROW_GAP = 3;
const VAR_COL_W = 60;

function colWidths(varCount: number): number[] {
  const widths = new Array(varCount).fill(VAR_COL_W);
  widths.push(COL_W - VAR_COL_W * varCount);
  return widths;
}

/**
 * 真值表的行数、每行结果、图注里的「共几行」全部由 figuresData 算出来，
 * 这里只负责画——避免手写数组时把 2^n 弄错。
 */
export function FormulaClassesFigure() {
  const maxRows = Math.max(...FORMULA_CLASSES.map((spec) => rowCountOf(spec)));
  const noteY = HEAD_Y + ROW_H + 6 + maxRows * (ROW_H + ROW_GAP) + 26;
  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox={`0 0 720 ${noteY + 32}`}
        role="img"
        aria-label={`三类公式：${FORMULA_CLASSES.map(
          (spec) => `${spec.title} ${truthRows(spec).length} 行`,
        ).join('，')}`}
      >
        {FORMULA_CLASSES.map((spec, i) => {
          const x0 = COL_X[i];
          const rows = truthRows(spec);
          const widths = colWidths(spec.vars.length);
          const headCls =
            spec.key === 'tautology'
              ? styles.headOk
              : spec.key === 'contradiction'
                ? styles.headBad
                : styles.headNeutral;
          const headTextCls =
            spec.key === 'tautology'
              ? styles.headOkText
              : spec.key === 'contradiction'
                ? styles.headBadText
                : styles.headNeutralText;
          const offset = (upto: number) => widths.slice(0, upto).reduce((a, b) => a + b, 0);
          return (
            <g key={spec.title}>
              {/* 标题 */}
              <rect x={x0} y="20" width={COL_W} height="26" rx="7" className={headCls} />
              <text x={x0 + COL_W / 2} y="38" className={headTextCls}>
                {spec.title}
              </text>

              {/* 公式 */}
              <rect x={x0} y="54" width={COL_W} height="32" rx="8" className={styles.formulaBox} />
              <text x={x0 + COL_W / 2} y="75" className={styles.formulaText}>
                {spec.formula}
              </text>

              {/* 表头：变量名 */}
              {spec.vars.map((name, hi) => (
                <g key={`${spec.title}-h-${name}`}>
                  <rect
                    x={x0 + offset(hi)}
                    y={HEAD_Y}
                    width={widths[hi]}
                    height={ROW_H}
                    rx="5"
                    className={styles.thCell}
                  />
                  <text x={x0 + offset(hi) + widths[hi] / 2} y={HEAD_Y + 16} className={styles.thText}>
                    {name}
                  </text>
                </g>
              ))}

              {/* 取值行：行数与内容都来自 truthRows */}
              {rows.map((row, ri) => {
                const y = HEAD_Y + ROW_H + 6 + ri * (ROW_H + ROW_GAP);
                return (
                  <g key={`${spec.title}-r-${ri}`}>
                    {row.values.map((v, vi) => (
                      <g key={`${spec.title}-r-${ri}-${vi}`}>
                        <rect
                          x={x0 + offset(vi)}
                          y={y}
                          width={widths[vi]}
                          height={ROW_H}
                          rx="5"
                          className={styles.varCell}
                        />
                        <text
                          x={x0 + offset(vi) + widths[vi] / 2}
                          y={y + 16}
                          className={styles.varText}
                        >
                          {v ? '真' : '假'}
                        </text>
                      </g>
                    ))}
                    <rect
                      x={x0 + offset(spec.vars.length)}
                      y={y}
                      width={widths[spec.vars.length]}
                      height={ROW_H}
                      rx="5"
                      className={row.val ? styles.cellOk : styles.cellBad}
                    />
                    <text
                      x={x0 + offset(spec.vars.length) + widths[spec.vars.length] / 2}
                      y={y + 16}
                      className={row.val ? styles.cellOkText : styles.cellBadText}
                    >
                      {row.val ? '真' : '假'}
                    </text>
                  </g>
                );
              })}

              <text x={x0 + COL_W / 2} y={noteY} className={styles.microNote}>
                {verdictText(spec)}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* ============ 2. 德摩根律 ============ */
const DE_M_LEFT = { x0: 20, y0: 48, w: 250, h: 196 };
const DE_M_RIGHT = { x0: 450, y0: 48, w: 250, h: 196 };
const R = 52;

function circleCenters(box: { x0: number; y0: number; w: number; h: number }) {
  return {
    p: { cx: box.x0 + 108, cy: box.y0 + box.h / 2 },
    q: { cx: box.x0 + 152, cy: box.y0 + box.h / 2 },
  };
}

export function DeMorganFigure() {
  const left = circleCenters(DE_M_LEFT);
  const right = circleCenters(DE_M_RIGHT);
  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 300"
        role="img"
        aria-label="德摩根律：非 p 且 q 与 非 p 或 非 q 覆盖的区域完全相同"
      >
        <defs>
          <clipPath id="eq-clip-q-left">
            <circle cx={left.q.cx} cy={left.q.cy} r={R} />
          </clipPath>
          <clipPath id="eq-clip-q-right">
            <circle cx={right.q.cx} cy={right.q.cy} r={R} />
          </clipPath>
        </defs>

        {/* 左：¬(p ∧ q) —— 除交集外全部着色 */}
        <text x={DE_M_LEFT.x0} y="30" className={styles.panelTitle}>
          ¬(p ∧ q)
        </text>
        <rect
          x={DE_M_LEFT.x0}
          y={DE_M_LEFT.y0}
          width={DE_M_LEFT.w}
          height={DE_M_LEFT.h}
          rx="10"
          className={styles.universe}
        />
        <rect
          x={DE_M_LEFT.x0}
          y={DE_M_LEFT.y0}
          width={DE_M_LEFT.w}
          height={DE_M_LEFT.h}
          rx="10"
          className={styles.shadeWhole}
        />
        {/* 把交集挖回底色 */}
        <circle cx={left.p.cx} cy={left.p.cy} r={R} clipPath="url(#eq-clip-q-left)" className={styles.holeFill} />
        <circle cx={left.p.cx} cy={left.p.cy} r={R} className={styles.ring} />
        <circle cx={left.q.cx} cy={left.q.cy} r={R} className={styles.ring} />
        <text x={left.p.cx - 22} y={left.p.cy + 6} className={styles.setLabel}>
          p
        </text>
        <text x={left.q.cx + 22} y={left.q.cy + 6} className={styles.setLabel}>
          q
        </text>

        {/* 等号 */}
        <text x="360" y="158" className={styles.eqSign}>
          ≡
        </text>

        {/* 右：¬p ∪ ¬q —— 两块补集分别上色再叠加 */}
        <text x={DE_M_RIGHT.x0} y="30" className={styles.panelTitle}>
          ¬p ∨ ¬q
        </text>
        <rect
          x={DE_M_RIGHT.x0}
          y={DE_M_RIGHT.y0}
          width={DE_M_RIGHT.w}
          height={DE_M_RIGHT.h}
          rx="10"
          className={styles.universe}
        />
        <rect
          x={DE_M_RIGHT.x0}
          y={DE_M_RIGHT.y0}
          width={DE_M_RIGHT.w}
          height={DE_M_RIGHT.h}
          rx="10"
          className={styles.shadeWhole}
        />
        <circle cx={right.p.cx} cy={right.p.cy} r={R} clipPath="url(#eq-clip-q-right)" className={styles.holeFill} />
        <circle cx={right.p.cx} cy={right.p.cy} r={R} className={styles.ring} />
        <circle cx={right.q.cx} cy={right.q.cy} r={R} className={styles.ring} />
        <text x={right.p.cx - 22} y={right.p.cy + 6} className={styles.setLabel}>
          p
        </text>
        <text x={right.q.cx + 22} y={right.q.cy + 6} className={styles.setLabel}>
          q
        </text>

        <text x="20" y="272" className={styles.noteLeft}>
          假区 = 两块圆的交集之外
        </text>
        <text x="450" y="272" className={styles.noteLeft}>
          两张图覆盖的区域完全相同
        </text>
      </svg>
    </div>
  );
}

/* ============ 3. 等价式推导链 ============ */
type Step = { formula: string; law?: string };

const STEPS: Step[] = [
  { formula: '¬(p → q)' },
  { formula: '¬(¬p ∨ q)', law: '蕴含改写：p → q ≡ ¬p ∨ q' },
  { formula: '¬¬p ∧ ¬q', law: '德摩根律：¬(A ∨ B) ≡ ¬A ∧ ¬B' },
  { formula: 'p ∧ ¬q', law: '双重否定：¬¬p ≡ p' },
];

export function RewriteChainFigure() {
  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 400"
        role="img"
        aria-label="等价式推导链：从 非 p 推出 q 出发，经蕴含改写、德摩根、双重否定，得到 p 且 非 q"
      >
        <defs>
          <ArrowHead id="eq-chain" cls={styles.headOk} />
        </defs>

        <text x="20" y="26" className={styles.rowLabel}>
          不用真值表，逐条改写
        </text>

        {STEPS.map((step, i) => {
          const y = 48 + i * 90;
          const isLast = i === STEPS.length - 1;
          return (
            <g key={step.formula}>
              <rect
                x="70"
                y={y}
                width="300"
                height="54"
                rx="12"
                className={isLast ? styles.boxFinal : styles.box}
              />
              <text x="220" y={y + 34} className={isLast ? styles.boxFinalText : styles.boxText}>
                {step.formula}
              </text>

              {step.law ? (
                <>
                  <line
                    x1="220"
                    y1={y - 36}
                    x2="220"
                    y2={y - 4}
                    className={styles.flow}
                    markerEnd="url(#eq-chain)"
                  />
                  <rect x="400" y={y - 40} width="300" height="30" rx="8" className={styles.lawChip} />
                  <text x="414" y={y - 19} className={styles.lawText}>
                    {step.law}
                  </text>
                </>
              ) : null}
            </g>
          );
        })}

        <text x="70" y="392" className={styles.noteLeft}>
          每一步都换成已知等价式，最后得到结论：¬(p → q) ≡ p ∧ ¬q
        </text>
      </svg>
    </div>
  );
}

/* ============ 4. 可满足性搜索树 ============ */
export function SatisfiabilityTreeFigure() {
  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 300"
        role="img"
        aria-label="可满足性搜索：先试 p 真会直接失败被剪掉，改用 p 假再试 q，q 真时整式为真"
      >
        <defs>
          <ArrowHead id="eq-tree" cls={styles.headOk} />
          <ArrowHead id="eq-tree-bad" cls={styles.headBad} />
        </defs>

        <text x="20" y="26" className={styles.rowLabel}>
          求 (p ∨ q) ∧ ¬p 的一组满足赋值
        </text>

        <rect x="285" y="40" width="150" height="44" rx="12" className={styles.node} />
        <text x="360" y="67" className={styles.nodeText}>
          待定 p、q
        </text>

        {/* p 真 —— 直接剪枝 */}
        <rect x="112" y="122" width="126" height="40" rx="10" className={styles.nodeDim} />
        <text x="175" y="147" className={styles.nodeDimText}>
          试 p = 真
        </text>
        <line x1="330" y1="84" x2="200" y2="118" className={styles.flowMuted} markerEnd="url(#eq-tree)" />
        <text x="238" y="103" className={styles.edgeMuted}>
          真
        </text>

        <rect x="112" y="196" width="126" height="46" rx="10" className={styles.prune} />
        <text x="175" y="216" className={styles.pruneText}>
          × 剪枝
        </text>
        <text x="175" y="233" className={styles.pruneNote}>
          ¬p 已为假
        </text>
        <line x1="175" y1="162" x2="175" y2="192" className={styles.flowBadMuted} />

        {/* p 假 —— 继续 */}
        <rect x="432" y="122" width="126" height="40" rx="10" className={styles.node} />
        <text x="495" y="147" className={styles.nodeText}>
          试 p = 假
        </text>
        <line x1="390" y1="84" x2="470" y2="118" className={styles.flow} markerEnd="url(#eq-tree)" />
        <text x="440" y="103" className={styles.edgeLabel}>
          假
        </text>

        <rect x="368" y="196" width="112" height="46" rx="10" className={styles.leafOk} />
        <text x="424" y="217" className={styles.leafOkText}>
          q = 真
        </text>
        <text x="424" y="234" className={styles.leafOkNote}>
          整式为真 ✓
        </text>
        <line x1="470" y1="162" x2="436" y2="192" className={styles.flow} markerEnd="url(#eq-tree)" />
        <text x="424" y="182" className={styles.edgeLabel}>
          真
        </text>

        <rect x="500" y="196" width="112" height="46" rx="10" className={styles.leafBad} />
        <text x="556" y="217" className={styles.leafBadText}>
          q = 假
        </text>
        <text x="556" y="234" className={styles.leafBadNote}>
          整式为假
        </text>
        <line x1="520" y1="162" x2="548" y2="192" className={styles.flowBad} markerEnd="url(#eq-tree-bad)" />
        <text x="546" y="182" className={styles.edgeLabelBad}>
          假
        </text>

        <text x="20" y="286" className={styles.noteLeft}>
          找到 p = 假、q = 真 就够了，p = 真 那一整支不必再看——这就是剪枝
        </text>
      </svg>
    </div>
  );
}
