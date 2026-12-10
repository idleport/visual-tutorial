import React from 'react';
// @ts-ignore
import styles from './ProofFigures.module.css';
import {
  type InferenceRule,
  INFERENCE_RULES,
  QUANTIFIER_RULES,
  THEOREM_PARTS,
  PROOF_ROUTES,
  ODD_PROOF_STEPS,
  ruleShortLines,
} from './figuresData';

/**
 * 第 1 章 1.6「推理规则」1.7「证明导论」1.8「证明的方法和策略」的静态图。
 *
 * 约定（与 1.4/1.5 一致）：
 *   - 纯手绘 SVG，文字一律 Unicode（∀ ∃ ⊢ ⇒ ≡ ∧ ∨ ¬），不塞 KaTeX；
 *   - 图里出现的「有效/无效」判定与反例位置一律来自 figuresData 的穷举结果，
 *     不在本文件硬编码，这样 check-figure-facts.mjs 能断言的就是图上画的东西。
 */

const T = (v: boolean) => (v ? 'T' : 'F');

/* ==================================================================
 * 1.6 图 1：有效推理只排除一种情形
 * ================================================================== */

export function ValidityFigure() {
  const cells = [
    { p: true, q: true, ok: true, label: '前提真、结论真' },
    { p: true, q: false, ok: false, label: '前提真、结论假' },
    { p: false, q: true, ok: true, label: '前提假、结论真' },
    { p: false, q: false, ok: true, label: '前提假、结论假' },
  ];

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 300"
        role="img"
        aria-label="有效推理只排除前提全真而结论为假这一种情形，其余三种都不影响有效性"
      >
        <text x="20" y="26" className={styles.leadLabel}>
          把「前提全真而结论为假」叫作反例。有效推理 = 一个反例都没有。
        </text>

        {cells.map((c, i) => {
          const x = 20 + i * 174;
          return (
            <g key={`c-${i}`}>
              <rect
                x={x}
                y="48"
                width="160"
                height="150"
                rx="12"
                className={c.ok ? styles.ruleCardOk : styles.panelBad}
              />
              <text x={x + 80} y="76" className={styles.microCaption}>
                前提 {T(c.p)}
              </text>
              <text x={x + 80} y="98" className={styles.microCaption}>
                结论 {T(c.q)}
              </text>
              <text
                x={x + 80}
                y="140"
                className={`${styles.verdictBig} ${c.ok ? styles.verdictOk : styles.verdictBad}`}
              >
                {c.ok ? '不影响' : '反例'}
              </text>
              <text x={x + 80} y="170" className={styles.caseNote} textAnchor="middle">
                {c.label}
              </text>
            </g>
          );
        })}

        <text x="20" y="238" className={styles.captionLine}>
          「前提是假的」并不让推理失效——失效的是逻辑形式，不是前提的真假。
        </text>
        <text x="20" y="262" className={styles.captionLine}>
          所以论证有效 ≠ 结论为真：前提全假时，有效论证也能推出假结论。
        </text>
        <text x="20" y="286" className={styles.caseNote}>
          这是初学者最容易混淆的一点：有效性说的是「形式」，真假说的是「内容」。
        </text>
      </svg>
    </div>
  );
}

/* ==================================================================
 * 1.6 图 2：九条有效推理（数据驱动）
 * ================================================================== */

export function RulesGridFigure() {
  const valid = INFERENCE_RULES.filter((r) => r.valid);

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 390"
        role="img"
        aria-label="九条有效推理规则，每条给出前提与结论"
      >
        {valid.map((rule, i) => {
          const col = i % 3;
          const row = Math.floor(i / 3);
          const x = 20 + col * 234;
          const y = 30 + row * 118;
          return (
            <g key={rule.key}>
              <rect x={x} y={y} width="216" height="104" rx="10" className={styles.ruleCardOk} />
              <text x={x + 108} y={y + 22} className={styles.ruleName}>
                {rule.name}
              </text>
              <text x={x + 108} y={y + 38} className={styles.microCaption}>
                {rule.latin}
              </text>
              <text x={x + 108} y={y + 62} className={styles.formulaSmall}>
                {rule.premises.join('，')}
              </text>
              <line x1={x + 40} y1={y + 72} x2={x + 176} y2={y + 72} className={styles.flowSoft} />
              <text x={x + 108} y={y + 92} className={styles.formulaSmall}>
                ⊢ {rule.conclusion}
              </text>
            </g>
          );
        })}
        <text x="20" y="384" className={styles.caseNote}>
          判据：把每条规则写成 (前提₁ ∧ 前提₂ ∧ …) → 结论，它必须是重言式。
        </text>
      </svg>
    </div>
  );
}

/* ==================================================================
 * 1.6 图 3：有效规则 vs 两个高相似度的谬误
 * ================================================================== */

export function FallacyFigure() {
  const mp = INFERENCE_RULES.find((r) => r.key === 'mp');
  const ac = INFERENCE_RULES.find((r) => r.key === 'ac');
  const da = INFERENCE_RULES.find((r) => r.key === 'da');

  const panel = (x: number, rule: InferenceRule | undefined, ok: boolean) => {
    if (!rule) return null;
    return (
      <g key={rule.key}>
        <rect
          x={x}
          y="40"
          width="212"
          height="196"
          rx="12"
          className={ok ? styles.ruleCardOk : styles.ruleCardBad}
        />
        <text x={x + 106} y="66" className={styles.ruleName}>
          {rule.name}
        </text>
        <text x={x + 106} y="84" className={styles.microCaption}>
          {rule.latin}
        </text>
        <text x={x + 106} y="110" className={styles.formulaSmall}>
          {rule.premises.join('，')}
        </text>
        <line x1={x + 34} y1="120" x2={x + 178} y2="120" className={styles.flowSoft} />
        <text x={x + 106} y="144" className={styles.formulaSmall}>
          ⊢ {rule.conclusion}
        </text>
        <text
          x={x + 106}
          y="176"
          className={ok ? styles.caseOk : styles.caseBad}
          fontSize="15"
        >
          {ok ? '有效' : '谬误'}
        </text>
        {ruleShortLines(rule).map((line, i) => (
          <text
            key={`v-${i}`}
            x={x + 106}
            y={202 + i * 16}
            className={styles.caseNote}
            textAnchor="middle"
          >
            {line}
          </text>
        ))}
      </g>
    );
  };

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 300"
        role="img"
        aria-label="肯定前件有效，肯定后件与否定前件都是谬误"
      >
        {panel(20, mp, true)}
        {panel(254, ac, false)}
        {panel(488, da, false)}

        <text x="20" y="262" className={styles.captionLine}>
          三条规则的形状几乎一样，区别只在「动的是前件还是后件」。
        </text>
        <text x="20" y="286" className={styles.caseNote}>
          右边两条各有恰好一行赋值让前提全真、结论却为假——那一行就是反例。
        </text>
      </svg>
    </div>
  );
}

/* ==================================================================
 * 1.6 图 4：量词的四条推理规则
 * ================================================================== */

export function QuantifierRuleFigure() {
  /** SVG 的 text 不会自动换行，按字数手工折行。 */
  const wrap = (text: string, perLine: number): string[] => {
    const out: string[] = [];
    for (let i = 0; i < text.length; i += perLine) out.push(text.slice(i, i + perLine));
    return out;
  };

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 390"
        role="img"
        aria-label="全称实例化、全称泛化、存在实例化、存在泛化四条规则及各自的关键条件"
      >
        {QUANTIFIER_RULES.map((r, i) => {
          const y = 24 + i * 86;
          const guardWarn = r.key === 'ei' || r.key === 'ug';
          const noteLines = wrap(r.note, 26);
          return (
            <g key={r.key}>
              <rect x="16" y={y} width="688" height="78" rx="10" className={styles.ruleCard} />
              <text x="34" y={y + 26} className={`${styles.ruleName} ${styles.textStart}`}>
                {r.name}
              </text>
              <text x="34" y={y + 50} className={`${styles.formulaSmall} ${styles.textStart}`}>
                {r.from} ⊢ {r.to}
              </text>
              <text x="300" y={y + 24} className={guardWarn ? styles.caseWarn : styles.caseNote}>
                {r.guard}
              </text>
              {noteLines.map((line, k) => (
                <text key={`n-${k}`} x="300" y={y + 44 + k * 16} className={styles.caseNote}>
                  {line}
                </text>
              ))}
            </g>
          );
        })}
        <text x="16" y="378" className={styles.caseNote}>
          标黄的几条是「有条件」的：全称泛化要求 c 任意，存在实例化要求 c 是全新名字。
        </text>
      </svg>
    </div>
  );
}

/* ==================================================================
 * 1.6 图 5：一个形式证明
 * ================================================================== */

export function FormalProofFigure() {
  const lines = [
    { n: 1, text: 'p → q', reason: '前提' },
    { n: 2, text: 'q → r', reason: '前提' },
    { n: 3, text: 'p', reason: '前提' },
    { n: 4, text: 'q', reason: '由 1、3 肯定前件' },
    { n: 5, text: 'r', reason: '由 2、4 肯定前件' },
  ];

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 300"
        role="img"
        aria-label="形式证明：从三条前提用两次肯定前件推出 r"
      >
        <text x="20" y="26" className={styles.leadLabel}>
          形式证明 = 编号 + 每行写清理由。目标：r
        </text>

        {lines.map((l, i) => {
          const y = 44 + i * 46;
          const key = l.n >= 4;
          return (
            <g key={l.n}>
              <rect
                x="20"
                y={y}
                width="500"
                height="38"
                rx="8"
                className={key ? styles.stepBoxKey : styles.stepBox}
              />
              <text x="34" y={y + 24} className={styles.stepNum}>
                {l.n}.
              </text>
              <text x="56" y={y + 24} className={`${styles.formulaSmall} ${styles.textStart}`}>
                {l.text}
              </text>
              <text x="330" y={y + 24} className={styles.stepReason}>
                {l.reason}
              </text>
            </g>
          );
        })}

        <rect x="540" y="136" width="160" height="88" rx="10" className={styles.panelWarn} />
        <text x="620" y="162" className={styles.caseWarn} textAnchor="middle">
          每一步只做一件事
        </text>
        <text x="620" y="184" className={styles.caseNote} textAnchor="middle">
          理由必须写出来
        </text>
        <text x="620" y="206" className={styles.caseNote} textAnchor="middle">
          否则没人能复核
        </text>

        <text x="20" y="286" className={styles.captionLine}>
          第一条真正「推导」出来的 q 用了肯定前件，r 又用了一次——链条就这样一格一格接下去。
        </text>
      </svg>
    </div>
  );
}

/* ==================================================================
 * 1.7 图 1：定理家族
 * ================================================================== */

export function TheoremFamilyFigure() {
  const boxes: Array<{ key: string; x: number }> = [
    { key: 'axiom', x: 20 },
    { key: 'lemma', x: 196 },
    { key: 'theorem', x: 372 },
    { key: 'corollary', x: 548 },
  ];

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 268"
        role="img"
        aria-label="公理支撑引理，引理支撑定理，定理推出推论；猜想在主线之外"
      >
        <defs>
          <marker id="pf-fam-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 1 L 9 5 L 0 9 Z" className={styles.headOk} />
          </marker>
        </defs>

        {boxes.map((b, i) => {
          const part = THEOREM_PARTS.find((p) => p.key === b.key);
          if (!part) return null;
          return (
            <g key={b.key}>
              <rect x={b.x} y="36" width="152" height="86" rx="10" className={styles.ruleCardOk} />
              <text x={b.x + 76} y="62" className={styles.ruleName}>
                {part.name}
              </text>
              <text x={b.x + 76} y="84" className={styles.caseNote} textAnchor="middle">
                {part.role}
              </text>
              {i < boxes.length - 1 ? (
                <line
                  x1={b.x + 154}
                  y1="79"
                  x2={b.x + 190}
                  y2="79"
                  className={styles.flow}
                  markerEnd="url(#pf-fam-head)"
                />
              ) : null}
            </g>
          );
        })}

        <rect x="372" y="158" width="152" height="60" rx="10" className={styles.panelWarn} />
        <text x="448" y="182" className={styles.caseWarn} textAnchor="middle">
          猜想
        </text>
        <text x="448" y="202" className={styles.caseNote} textAnchor="middle">
          还没证，也没被推翻
        </text>
        <line x1="448" y1="156" x2="448" y2="126" className={styles.dashedSoft} />

        <text x="20" y="248" className={styles.captionLine}>
          读图：箭头表示「拿来用」。猜想站在链条外面——它一旦被证明，就会改名成「定理」。
        </text>
      </svg>
    </div>
  );
}

/* ==================================================================
 * 1.7 图 2：三种证明法的路径
 * ================================================================== */

export function ProofRouteFigure() {
  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 380"
        role="img"
        aria-label="直接证明、逆否证明、归谬法三种路径的假设、推导与终点对照"
      >
        {PROOF_ROUTES.map((r, i) => {
          const x = 16 + i * 232;
          return (
            <g key={r.key}>
              <rect x={x} y="30" width="220" height="290" rx="12" className={styles.ruleCard} />
              <text x={x + 110} y="56" className={styles.ruleName}>
                {r.name}
              </text>

              <rect x={x + 16} y="72" width="188" height="52" rx="8" className={styles.panelWarn} />
              <text x={x + 110} y="94" className={styles.caseWarn} textAnchor="middle">
                假设
              </text>
              <text x={x + 110} y="114" className={styles.caseNote} textAnchor="middle">
                {r.assume}
              </text>

              <text x={x + 110} y="146" className={styles.microCaption}>
                ↓
              </text>

              <rect x={x + 16} y="156" width="188" height="52" rx="8" className={styles.panelOk} />
              <text x={x + 110} y="178" className={styles.caseNote} textAnchor="middle">
                {r.derive}
              </text>
              <text x={x + 110} y="198" className={styles.caseNote} textAnchor="middle">
                （用定义、已知定理）
              </text>

              <text x={x + 110} y="230" className={styles.microCaption}>
                ↓
              </text>

              <rect x={x + 16} y="240" width="188" height="46" rx="8" className={styles.ruleCardOk} />
              <text x={x + 110} y="269" className={styles.caseOk}>
                {r.goal}
              </text>
            </g>
          );
        })}

        <text x="16" y="348" className={styles.captionLine}>
          逆否证明与归谬法常被混为一谈：前者只用逆否等价，后者要真的推出矛盾。
        </text>
        <text x="16" y="370" className={styles.caseNote}>
          后者的「矛盾」可以是任何形式——和已知条件冲突、和已证定理冲突、自相矛盾都算。
        </text>
      </svg>
    </div>
  );
}

/* ==================================================================
 * 1.7 图 3：直接证明的样板链
 * ================================================================== */

export function OddProofChainFigure() {
  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 340"
        role="img"
        aria-label="用六步直接证明 n 为奇数时 n 的平方为奇数，每步都标注理由"
      >
        <text x="20" y="24" className={styles.leadLabel}>
          命题：若 n 是奇数，则 n² 是奇数
        </text>

        {ODD_PROOF_STEPS.map((s, i) => {
          const y = 38 + i * 46;
          const first = i === 0;
          const last = i === ODD_PROOF_STEPS.length - 1;
          const cls = last ? styles.stepBoxKey : first ? styles.panelWarn : styles.stepBox;
          return (
            <g key={s.step}>
              <rect x="20" y={y} width="480" height="38" rx="8" className={cls} />
              <text x="34" y={y + 24} className={styles.stepNum}>
                {i + 1}.
              </text>
              <text x="56" y={y + 24} className={styles.stepText}>
                {s.step}
              </text>
              <text x="512" y={y + 24} className={styles.stepReason}>
                {s.reason}
              </text>
            </g>
          );
        })}

        <text x="20" y="330" className={styles.caseNote}>
          左列是式子，右列是「凭什么」。右侧那一栏才是证明的骨头——没有它，左列只是计算。
        </text>
      </svg>
    </div>
  );
}

/* ==================================================================
 * 1.7 图 4：√2 无理性的归谬链
 * ================================================================== */

export function Sqrt2Figure() {
  const steps = [
    { text: '假设 √2 是有理数', reason: '反证的开头' },
    { text: '√2 = p / q，p、q 互质', reason: '有理数总能约到最简' },
    { text: 'p² = 2q²', reason: '两边平方' },
    { text: '所以 p² 是偶数，p 也是偶数', reason: '偶数平方 ⇒ 原数偶数' },
    { text: '设 p = 2k，代回得 q² = 2k²', reason: '代入并整理' },
    { text: 'q 也是偶数 —— 与 p、q 互质矛盾', reason: '矛盾出现，假设不成立' },
  ];

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 360"
        role="img"
        aria-label="根号二是无理数的反证链条：假设可写成既约分数，推出分子分母都是偶数，与既约矛盾"
      >
        {steps.map((s, i) => {
          const y = 26 + i * 50;
          const last = i === steps.length - 1;
          return (
            <g key={s.text}>
              <rect
                x="20"
                y={y}
                width="470"
                height="40"
                rx="8"
                className={last ? styles.panelBad : styles.stepBox}
              />
              <text x="34" y={y + 25} className={styles.stepNum}>
                {i + 1}.
              </text>
              <text x="56" y={y + 25} className={last ? styles.caseWarn : styles.stepText}>
                {s.text}
              </text>
              <text x="504" y={y + 25} className={styles.stepReason}>
                {s.reason}
              </text>
            </g>
          );
        })}

        <text x="20" y="344" className={styles.caseNote}>
          注意矛头指向的是「p、q 互质」这个开头就定好的条件——反证必须真的和某个已知事实撞上。
        </text>
      </svg>
    </div>
  );
}

/* ==================================================================
 * 1.8 图 1：策略选择表
 * ================================================================== */

export function StrategyTableFigure() {
  const rows = [
    { when: '你怀疑它是假的（全称句）', how: '反例证伪', key: 'bad' },
    { when: '论域有限且很小', how: '穷举证明', key: 'ok' },
    { when: '结论是「存在一个」', how: '构造性 / 非构造性存在证明', key: 'ok' },
    { when: '结论是否定、「无限」「无理」', how: '归谬法', key: 'ok' },
    { when: '定义按情形分裂（正负、奇偶）', how: '分情形证明', key: 'ok' },
    { when: '条件与结论之间有直接通道', how: '直接证明', key: 'ok' },
    { when: '直接证不动，但结论取反很好用', how: '逆否证明', key: 'warn' },
  ];

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 372"
        role="img"
        aria-label="按命题形状选择证明策略的对照表"
      >
        <text x="20" y="24" className={styles.leadLabel}>
          先看命题长什么样，再决定用哪台机器——从上往下问，第一个匹配的就是答案。
        </text>

        {rows.map((r, i) => {
          const y = 38 + i * 46;
          const cls =
            r.key === 'bad' ? styles.panelBad : r.key === 'warn' ? styles.panelWarn : styles.panelOk;
          return (
            <g key={r.when}>
              <rect x="20" y={y} width="360" height="38" rx="8" className={styles.stepBox} />
              <text x="36" y={y + 24} className={styles.stepText}>
                {i + 1}. {r.when}
              </text>
              <line x1="386" y1={y + 19} x2="422" y2={y + 19} className={styles.flowSoft} />
              <text x="404" y={y + 14} className={styles.microCaption}>
                →
              </text>
              <rect x="430" y={y} width="270" height="38" rx="8" className={cls} />
              <text x="565" y={y + 24} className={styles.caseOk}>
                {r.how}
              </text>
            </g>
          );
        })}

        <text x="20" y="366" className={styles.caseNote}>
          最后一行是兜底：直接证不动时，把结论取反往往是突破口。
        </text>
      </svg>
    </div>
  );
}

/* ==================================================================
 * 1.8 图 2：分情形必须覆盖且互斥
 * ================================================================== */

export function CaseSplitFigure() {
  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 300"
        role="img"
        aria-label="分情形证明要求各情形合起来覆盖全部元素且彼此不重叠"
      >
        <text x="20" y="30" className={styles.leadLabel}>
          论域：全体整数（示例命题：对任意整数 n，n² ≥ n）
        </text>

        <rect x="20" y="48" width="680" height="72" rx="10" className={styles.panelOk} />
        {[0, 1, 2].map((i) => {
          const w = 680 / 3;
          return (
            <g key={`s-${i}`}>
              <rect
                x={20 + i * w}
                y="48"
                width={w}
                height="72"
                rx={i === 0 ? 10 : 0}
                className={styles.rowHotOk}
              />
              <text x={20 + i * w + w / 2} y="80" className={styles.caseOk}>
                {['n ≤ −1', 'n = 0', 'n ≥ 1'][i]}
              </text>
              <text x={20 + i * w + w / 2} y="102" className={styles.caseNote} textAnchor="middle">
                {['n² ≥ 1 > n', '0 ≥ 0', 'n² ≥ n'][i]}
              </text>
            </g>
          );
        })}

        <text x="20" y="150" className={`${styles.caseOk} ${styles.textStart}`}>
          ✅ 合起来是全部整数（覆盖），没有重叠（互斥）——可以逐个证。
        </text>

        <rect x="20" y="168" width="330" height="90" rx="10" className={styles.panelBad} />
        <text x="185" y="192" className={styles.caseWarn} textAnchor="middle">
          ✗ 漏了一种情形
        </text>
        <text x="185" y="216" className={styles.caseNote} textAnchor="middle">
          只证 n ≥ 0，n &lt; 0 没人管
        </text>
        <text x="185" y="240" className={styles.caseNote} textAnchor="middle">
          结论只被部分覆盖
        </text>

        <rect x="370" y="168" width="330" height="90" rx="10" className={styles.panelBad} />
        <text x="535" y="192" className={styles.caseWarn} textAnchor="middle">
          ✗ 情形有重叠
        </text>
        <text x="535" y="216" className={styles.caseNote} textAnchor="middle">
          n ≥ 0 与 n 是偶数分不开
        </text>
        <text x="535" y="240" className={styles.caseNote} textAnchor="middle">
          同一个 n 被证两遍，白做工
        </text>

        <text x="20" y="284" className={styles.caseNote}>
          分情形的两个硬指标：覆盖（union = 全集）、互斥（两两交集为空）。缺一个证明就不完整。
        </text>
      </svg>
    </div>
  );
}

/* ==================================================================
 * 1.8 图 3：构造性 vs 非构造性存在证明
 * ================================================================== */

export function ExistenceFigure() {
  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 320"
        role="img"
        aria-label="构造性存在证明直接给出对象，非构造性存在证明只断言一定存在"
      >
        <rect x="16" y="30" width="330" height="230" rx="12" className={styles.ruleCardOk} />
        <text x="181" y="56" className={styles.ruleName}>
          构造性
        </text>
        <text x="181" y="82" className={styles.caseNote} textAnchor="middle">
          命题：存在整数 n 使 n² = n + 2
        </text>
        <text x="181" y="112" className={styles.caseOk}>
          直接造出来：n = 2
        </text>
        <text x="181" y="138" className={styles.caseNote} textAnchor="middle">
          验证：2² = 4 = 2 + 2 ✓
        </text>
        <rect x="52" y="158" width="258" height="56" rx="8" className={styles.panelOk} />
        <text x="181" y="182" className={styles.caseNote} textAnchor="middle">
          优点：给出具体对象，可以代入检验
        </text>
        <text x="181" y="202" className={styles.caseNote} textAnchor="middle">
          代价：要真的找到它
        </text>
        <text x="181" y="242" className={styles.caseNote} textAnchor="middle">
          这一步「猜」出来往往靠试值
        </text>

        <rect x="366" y="30" width="330" height="230" rx="12" className={styles.ruleCard} />
        <text x="531" y="56" className={styles.ruleName}>
          非构造性
        </text>
        <text x="531" y="82" className={styles.caseNote} textAnchor="middle">
          命题：存在无理数 a、b 使 aᵇ 是有理数
        </text>
        <text x="531" y="112" className={styles.caseWarn} textAnchor="middle">
          令 c = (√2)^(√2)，不知道它是否有理
        </text>
        <rect x="398" y="126" width="266" height="98" rx="8" className={styles.panelWarn} />
        <text x="531" y="150" className={styles.caseNote} textAnchor="middle">
          若 c 有理：取 a = b = √2，成立
        </text>
        <text x="531" y="172" className={styles.caseNote} textAnchor="middle">
          若 c 无理：取 a = c、b = √2，
        </text>
        <text x="531" y="194" className={styles.caseNote} textAnchor="middle">
          则 aᵇ = 2 有理，也成立
        </text>
        <text x="531" y="242" className={styles.caseNote} textAnchor="middle">
          两种情况必有一种成立，但说不出是哪种
        </text>

        <text x="16" y="292" className={styles.captionLine}>
          非构造性证明听起来像耍赖，但它是合法的：排中律保证 c 要么有理要么无理，两边都能交差。
        </text>
      </svg>
    </div>
  );
}

/* ==================================================================
 * 1.8 图 4：唯一性证明的两步
 * ================================================================== */

export function UniquenessFigure() {
  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 286"
        role="img"
        aria-label="唯一性证明分两步：先证存在，再证任意两个满足条件的对象相等"
      >
        <text x="20" y="26" className={styles.leadLabel}>
          要证「存在唯一的 x 使 P(x)」，把它拆成两句独立的活
        </text>

        <rect x="20" y="42" width="330" height="150" rx="12" className={styles.ruleCardOk} />
        <text x="185" y="68" className={styles.ruleName}>
          第一步 · 存在性
        </text>
        <text x="185" y="96" className={styles.formulaSmall}>
          ∃x P(x)
        </text>
        <text x="185" y="126" className={styles.caseNote} textAnchor="middle">
          至少有一个对象满足条件
        </text>
        <text x="185" y="150" className={styles.caseNote} textAnchor="middle">
          通常用构造法：把那个 x 写出来
        </text>
        <text x="185" y="174" className={styles.caseNote} textAnchor="middle">
          证不出来，唯一性就无从谈起
        </text>

        <rect x="370" y="42" width="330" height="150" rx="12" className={styles.ruleCardOk} />
        <text x="535" y="68" className={styles.ruleName}>
          第二步 · 唯一性
        </text>
        <text x="535" y="96" className={styles.formulaSmall}>
          若 P(a) 且 P(b)，则 a = b
        </text>
        <text x="535" y="126" className={styles.caseNote} textAnchor="middle">
          随便取两个满足条件的，证明它们其实是同一个
        </text>
        <text x="535" y="150" className={styles.caseNote} textAnchor="middle">
          注意不要偷用「已经知道唯一」
        </text>
        <text x="535" y="174" className={styles.caseNote} textAnchor="middle">
          这是循环论证的重灾区
        </text>

        <text x="20" y="222" className={styles.captionLine}>
          例：每个实数 x 有唯一的相反数。存在性：−x 满足 x + (−x) = 0；
        </text>
        <text x="20" y="246" className={styles.captionLine}>
          唯一性：若 y 和 z 都满足 x + y = 0、x + z = 0，则 y = z（两边同减 x）。
        </text>
        <text x="20" y="272" className={styles.caseNote}>
          两步都不能省，也不能互相顶替。
        </text>
      </svg>
    </div>
  );
}
