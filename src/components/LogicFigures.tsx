import React from 'react';
// @ts-ignore
import styles from './LogicFigures.module.css';

/**
 * 第 1 章 1.1「命题与联结词」的静态解释图（6 张）。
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

/* ============ 1. 命题的两道闸门 ============ */
export function PropositionGateFigure() {
  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 235"
        role="img"
        aria-label="一句话要过两道闸门：先看是不是陈述句，再看真假是否确定，都通过才是命题"
      >
        <defs>
          <ArrowHead id="lf-gate-ok" cls={styles.headOk} />
          <ArrowHead id="lf-gate-bad" cls={styles.headBad} />
        </defs>

        <rect x="24" y="40" width="140" height="46" rx="12" className={styles.node} />
        <text x="94" y="69" className={styles.nodeText}>
          一句话
        </text>

        <rect x="208" y="40" width="152" height="46" rx="12" className={styles.gate} />
        <text x="284" y="69" className={styles.gateText}>
          ① 是陈述句？
        </text>

        <rect x="404" y="40" width="152" height="46" rx="12" className={styles.gate} />
        <text x="480" y="69" className={styles.gateText}>
          ② 真假确定？
        </text>

        <rect x="600" y="40" width="96" height="46" rx="12" className={styles.resultOk} />
        <text x="648" y="69" className={styles.resultOkText}>
          是命题
        </text>

        <rect x="208" y="146" width="152" height="46" rx="12" className={styles.resultBad} />
        <text x="284" y="175" className={styles.resultBadText}>
          不是命题
        </text>

        <rect x="404" y="146" width="152" height="46" rx="12" className={styles.resultBad} />
        <text x="480" y="175" className={styles.resultBadText}>
          不是命题
        </text>

        <line x1="164" y1="63" x2="202" y2="63" className={styles.flow} markerEnd="url(#lf-gate-ok)" />
        <line x1="360" y1="63" x2="398" y2="63" className={styles.flow} markerEnd="url(#lf-gate-ok)" />
        <line x1="556" y1="63" x2="594" y2="63" className={styles.flow} markerEnd="url(#lf-gate-ok)" />
        <text x="372" y="54" className={styles.edgeLabel}>
          是
        </text>
        <text x="568" y="54" className={styles.edgeLabel}>
          是
        </text>

        <line x1="284" y1="86" x2="284" y2="142" className={styles.flowBad} markerEnd="url(#lf-gate-bad)" />
        <line x1="480" y1="86" x2="480" y2="142" className={styles.flowBad} markerEnd="url(#lf-gate-bad)" />
        <text x="292" y="120" className={styles.edgeLabelBad}>
          否
        </text>
        <text x="488" y="120" className={styles.edgeLabelBad}>
          否
        </text>

        <text x="284" y="214" className={styles.microCaption}>
          疑问句 · 祈使句
        </text>
        <text x="480" y="214" className={styles.microCaption}>
          含自由变量 · 无法判断
        </text>
        <text x="648" y="108" className={styles.microCaption}>
          例：2 + 2 = 4
        </text>
      </svg>
    </div>
  );
}

/* ============ 2. 三个联结词的两种画法 ============ */
export function ConnectivesFigure() {
  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 340"
        role="img"
        aria-label="否定、合取、析取三个联结词，各有集合图形与逻辑门符号两种画法"
      >
        <defs>
          <clipPath id="lf-clip-q">
            <circle cx="366" cy="100" r="40" />
          </clipPath>
        </defs>

        <text x="100" y="26" className={styles.colTitle}>
          否定 ¬p
        </text>
        <text x="360" y="26" className={styles.colTitle}>
          合取 p ∧ q
        </text>
        <text x="620" y="26" className={styles.colTitle}>
          析取 p ∨ q
        </text>

        {/* ¬p：整块上色，圆用底色挖空 → 视觉上是「圆外被选中」 */}
        <rect x="15" y="42" width="170" height="128" rx="10" className={styles.panelShade} />
        <circle cx="100" cy="100" r="40" className={styles.panelHole} />
        <circle cx="100" cy="100" r="40" className={styles.setRing} />
        <text x="100" y="106" className={styles.setLabel}>
          p
        </text>
        <text x="100" y="160" className={styles.microCaption}>
          着色 = 圆外（补集）
        </text>

        {/* p ∧ q：只填交集 */}
        <rect x="275" y="42" width="170" height="128" rx="10" className={styles.panel} />
        <circle cx="334" cy="100" r="40" className={styles.setRing} />
        <circle cx="366" cy="100" r="40" className={styles.setRing} />
        <circle cx="334" cy="100" r="40" clipPath="url(#lf-clip-q)" className={styles.setFill} />
        <text x="316" y="106" className={styles.setLabel}>
          p
        </text>
        <text x="384" y="106" className={styles.setLabel}>
          q
        </text>
        <text x="360" y="160" className={styles.microCaption}>
          着色 = 交集
        </text>

        {/* p ∨ q：两个圆都填 */}
        <rect x="535" y="42" width="170" height="128" rx="10" className={styles.panel} />
        <circle cx="594" cy="100" r="40" className={styles.setFill} />
        <circle cx="626" cy="100" r="40" className={styles.setFill} />
        <circle cx="594" cy="100" r="40" className={styles.setRing} />
        <circle cx="626" cy="100" r="40" className={styles.setRing} />
        <text x="576" y="106" className={styles.setLabel}>
          p
        </text>
        <text x="644" y="106" className={styles.setLabel}>
          q
        </text>
        <text x="620" y="160" className={styles.microCaption}>
          着色 = 并集
        </text>

        <line x1="15" y1="186" x2="705" y2="186" className={styles.divider} />
        <text x="15" y="206" className={styles.rowLabel}>
          同一件事，电路里的画法
        </text>

        {/* NOT */}
        <path d="M 84 228 L 84 288 L 132 258 Z" className={styles.gateShape} />
        <circle cx="140" cy="258" r="6" className={styles.gateShape} />
        <text x="112" y="314" className={styles.gateCaption}>
          NOT · 输出取反
        </text>

        {/* AND */}
        <path d="M 300 228 L 300 288 L 340 288 A 30 30 0 0 0 340 228 Z" className={styles.gateShape} />
        <text x="335" y="314" className={styles.gateCaption}>
          AND · 都通才通
        </text>

        {/* OR */}
        <path
          d="M 560 228 Q 590 258 560 288 Q 630 288 650 258 Q 630 228 560 228 Z"
          className={styles.gateShape}
        />
        <text x="605" y="314" className={styles.gateCaption}>
          OR · 任一通就通
        </text>
      </svg>
    </div>
  );
}

/* ============ 3. 蕴含的判定流程 ============ */
export function ImplicationGateFigure() {
  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 320"
        role="img"
        aria-label="蕴含的判定流程：p 不成立就判真；p 成立才看 q，q 不成立才判假"
      >
        <defs>
          <ArrowHead id="lf-imp-ok" cls={styles.headOk} />
          <ArrowHead id="lf-imp-bad" cls={styles.headBad} />
        </defs>

        <rect x="262" y="14" width="196" height="46" rx="12" className={styles.node} />
        <text x="360" y="43" className={styles.nodeText}>
          取一组真值：p、q
        </text>

        <rect x="292" y="82" width="136" height="46" rx="12" className={styles.gate} />
        <text x="360" y="111" className={styles.gateText}>
          p 成立吗？
        </text>

        <rect x="42" y="160" width="196" height="46" rx="12" className={styles.nodeSoft} />
        <text x="140" y="189" className={styles.nodeText}>
          这句话没被触发
        </text>

        <rect x="468" y="160" width="152" height="46" rx="12" className={styles.gate} />
        <text x="544" y="189" className={styles.gateText}>
          q 也成立吗？
        </text>

        <rect x="42" y="246" width="196" height="46" rx="12" className={styles.resultOk} />
        <text x="140" y="275" className={styles.resultOkText}>
          无从反驳 → 判「真」
        </text>

        <rect x="356" y="246" width="132" height="46" rx="12" className={styles.resultOk} />
        <text x="422" y="275" className={styles.resultOkText}>
          说到做到 → 真
        </text>

        <rect x="504" y="246" width="156" height="46" rx="12" className={styles.resultBadStrong} />
        <text x="582" y="275" className={styles.resultBadStrongText}>
          唯一反例 → 假
        </text>

        <line x1="360" y1="60" x2="360" y2="78" className={styles.flow} markerEnd="url(#lf-imp-ok)" />

        <line x1="292" y1="105" x2="240" y2="105" className={styles.flow} />
        <line x1="240" y1="105" x2="240" y2="156" className={styles.flow} markerEnd="url(#lf-imp-ok)" />
        <text x="180" y="136" className={styles.edgeLabel}>
          不成立
        </text>

        <line x1="428" y1="105" x2="468" y2="105" className={styles.flow} />
        <line x1="468" y1="105" x2="468" y2="156" className={styles.flow} markerEnd="url(#lf-imp-ok)" />
        <text x="440" y="136" className={styles.edgeLabel}>
          成立
        </text>

        <line x1="140" y1="206" x2="140" y2="242" className={styles.flow} markerEnd="url(#lf-imp-ok)" />

        <line x1="514" y1="206" x2="440" y2="242" className={styles.flow} markerEnd="url(#lf-imp-ok)" />
        <text x="424" y="232" className={styles.edgeLabel}>
          成立
        </text>

        <line x1="576" y1="206" x2="582" y2="242" className={styles.flowBad} markerEnd="url(#lf-imp-bad)" />
        <text x="592" y="232" className={styles.edgeLabelBad}>
          不成立
        </text>
      </svg>
    </div>
  );
}

/* ============ 4. 蕴含的四种情形（周六 · 放假） ============ */
type Case = {
  id: string;
  left: string;
  right: string;
  p: boolean;
  q: boolean;
  verdict: boolean;
  note: string;
};

const CASES: Case[] = [
  { id: '①', left: '周六', right: '放假', p: true, q: true, verdict: true, note: '正常放假，话没说错' },
  { id: '②', left: '周六', right: '没放假', p: true, q: false, verdict: false, note: '补课或调休' },
  { id: '③', left: '不是周六', right: '放假', p: false, q: true, verdict: true, note: '寒暑假、国庆也放假' },
  { id: '④', left: '不是周六', right: '没放假', p: false, q: false, verdict: true, note: '正常上课，两不相干' },
];

const PANEL_W = 330;
const PANEL_H = 176;
const GAP = 15;

function panelOrigin(index: number): [number, number] {
  const col = index % 2;
  const row = Math.floor(index / 2);
  return [GAP + col * (PANEL_W + GAP), GAP + row * (PANEL_H + GAP)];
}

export function ImplicationCasesFigure() {
  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 382"
        role="img"
        aria-label="蕴含 p 推出 q 的四种情形：只有周六却不放假时为假，其余三种都为真"
      >
        {CASES.map((item, i) => {
          const [x, y] = panelOrigin(i);
          const ok = item.verdict;
          return (
            <g key={item.id}>
              <rect
                x={x}
                y={y}
                width={PANEL_W}
                height={PANEL_H}
                rx="14"
                className={ok ? styles.panelOk : styles.panelBad}
              />
              <text x={x + 18} y={y + 32} className={styles.caseId}>
                {item.id}
              </text>
              <text x={x + 42} y={y + 32} className={styles.caseTitle}>
                {item.left} · {item.right}
              </text>

              <text x={x + 18} y={y + 58} className={styles.caseMeta}>
                p = {item.p ? '真' : '假'}　　q = {item.q ? '真' : '假'}
              </text>

              <line
                x1={x + 18}
                y1={y + 70}
                x2={x + PANEL_W - 18}
                y2={y + 70}
                className={styles.divider}
              />

              <text x={x + 18} y={y + 106} className={styles.formula}>
                p → q =
              </text>
              <text x={x + 112} y={y + 108} className={ok ? styles.verdictOk : styles.verdictBad}>
                {ok ? '真' : '假'}
              </text>
              <text x={x + 18} y={y + 136} className={styles.caseNote}>
                {item.note}
              </text>
              {ok ? null : (
                <text x={x + 18} y={y + 158} className={styles.caseWarn}>
                  四格里只有这一格是反例
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* ============ 5. 中文说法对应的箭头方向 ============ */
type Phrase = {
  text: string;
  reverse?: boolean;
  negP?: boolean;
};

const PHRASES: Phrase[] = [
  { text: '如果 p，那么 q' },
  { text: '只要 p，就 q' },
  { text: 'p 蕴含 q' },
  { text: 'p 是 q 的充分条件' },
  { text: 'q 是 p 的必要条件' },
  { text: 'q 仅当 p', reverse: true },
  { text: '除非 p，否则 q', negP: true },
];

export function ImplicationPhrasesFigure() {
  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 315"
        role="img"
        aria-label="七种中文说法对应的箭头方向：只有「q 仅当 p」箭头从 q 指向 p"
      >
        <defs>
          <ArrowHead id="lf-ph-ok" cls={styles.headOk} />
          <ArrowHead id="lf-ph-bad" cls={styles.headBad} />
        </defs>

        <text x="20" y="20" className={styles.rowLabel}>
          中文说法
        </text>
        <text x="386" y="20" className={styles.colTitle}>
          p
        </text>
        <text x="526" y="20" className={styles.colTitle}>
          q
        </text>

        {PHRASES.map((item, i) => {
          const y = 48 + i * 38;
          const reverse = item.reverse === true;
          const negP = item.negP === true;
          return (
            <g key={item.text}>
              <text x="20" y={y + 6} className={styles.phraseText}>
                {item.text}
              </text>

              {/* 左端：p 或 ¬p */}
              <rect
                x={negP ? 342 : 360}
                y={y - 14}
                width={negP ? 60 : 52}
                height="28"
                rx="9"
                className={negP ? styles.chipWarn : styles.chip}
              />
              <text x={negP ? 372 : 386} y={y + 5} className={styles.chipText}>
                {negP ? '¬p' : 'p'}
              </text>

              {/* 右端：q */}
              <rect x="500" y={y - 14} width="52" height="28" rx="9" className={styles.chip} />
              <text x="526" y={y + 5} className={styles.chipText}>
                q
              </text>

              {reverse ? (
                <>
                  <line
                    x1="494"
                    y1={y}
                    x2="420"
                    y2={y}
                    className={styles.flowBad}
                    markerEnd="url(#lf-ph-bad)"
                  />
                  <text x="590" y={y + 5} className={styles.reverseTag}>
                    ← 方向反了
                  </text>
                </>
              ) : (
                <line
                  x1={negP ? 408 : 418}
                  y1={y}
                  x2="494"
                  y2={y}
                  className={styles.flow}
                  markerEnd="url(#lf-ph-ok)"
                />
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* ============ 6. 运算优先级 ============ */
const LEVELS = [
  { sym: '¬', name: '否定', width: 430 },
  { sym: '∧', name: '合取', width: 350 },
  { sym: '∨', name: '析取', width: 270 },
  { sym: '→', name: '蕴含', width: 190 },
  { sym: '↔', name: '双条件', width: 110 },
];

export function PrecedenceLadderFigure() {
  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 272"
        role="img"
        aria-label="运算优先级：否定最高，依次是合取、析取、蕴含，双条件最低"
      >
        <text x="20" y="26" className={styles.rowLabel}>
          优先级
        </text>
        <text x="20" y="46" className={styles.rowLabel}>
          高 → 低
        </text>

        {LEVELS.map((lv, i) => {
          const y = 62 + i * 44;
          return (
            <g key={lv.sym}>
              <text x="132" y={y + 21} className={styles.levelName} textAnchor="end">
                {lv.name}
              </text>
              <rect x="146" y={y} width={lv.width} height="30" rx="8" className={styles.bar} />
              <text x={146 + lv.width + 16} y={y + 22} className={styles.symText}>
                {lv.sym}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
