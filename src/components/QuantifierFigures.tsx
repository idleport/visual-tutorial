import React from 'react';
// @ts-ignore
import styles from './QuantifierFigures.module.css';
import {
  SYLLOGISM,
  truthRows,
  falsifyingRows,
  DOMAIN,
  PREDICATES,
  satisfying,
  falsifying,
  holdsForAll,
  holdsForSome,
  expandForAll,
  expandForSome,
  PEOPLE,
  allStudentsTookCalculus,
  someStudentTookCalculus,
  wrongExistsWithImplication,
  wrongExistsWitnesses,
  EXPAND_DEMO,
  EXPAND_DEMO_AND,
  EXPAND_DEMO_OR,
  NESTED_SAMPLES,
  quantify,
} from './figuresData';

/**
 * 第 1 章 1.4「谓词与量词」+ 1.5「嵌套量词」的静态解释图。
 *
 * 约定：
 *   - 纯手绘 SVG，不交互；SVG 里一律 Unicode（∀ ∃ ∧ ∨ ¬ ≡ →），不塞 KaTeX。
 *   - 图里出现的真值 / 判定一律来自 figuresData 的计算，不在本文件硬编码结果；
 *     这样 check-figure-facts.mjs 能断言的正是图上画的东西。
 */

const T = (v: boolean) => (v ? 'T' : 'F');

/* ==================================================================
 * 1.4 图 1：三段论被命题逻辑弄丢的那一层
 * ================================================================== */

export function SyllogismFigure() {
  const rows = truthRows(SYLLOGISM);
  const bad = new Set(falsifyingRows(SYLLOGISM));
  const rowH = 24;
  const top = 108;

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 352"
        role="img"
        aria-label="三段论被拆成三个原子命题后，真值表里出现一行反例，说明它不是命题逻辑的重言式"
      >
        <rect x="24" y="24" width="196" height="44" rx="10" className={styles.chip} />
        <text x="122" y="52" className={styles.chipText}>
          p　所有人都会死
        </text>

        <text x="232" y="55" className={styles.formulaBig}>
          ∧
        </text>

        <rect x="250" y="24" width="178" height="44" rx="10" className={styles.chip} />
        <text x="339" y="52" className={styles.chipText}>
          q　苏格拉底是人
        </text>

        <text x="440" y="55" className={styles.formulaBig}>
          →
        </text>

        <rect x="458" y="24" width="178" height="44" rx="10" className={styles.chip} />
        <text x="547" y="52" className={styles.chipText}>
          r　苏格拉底会死
        </text>

        {/* 真值表 */}
        {rows.map((row, i) => (
          <rect
            key={`bg-${i}`}
            x="32"
            y={top + i * rowH}
            width="230"
            height={rowH}
            className={bad.has(i) ? styles.rowHot : styles.rowBg}
          />
        ))}

        <text x="53" y="100" className={styles.thCell}>
          p
        </text>
        <text x="95" y="100" className={styles.thCell}>
          q
        </text>
        <text x="137" y="100" className={styles.thCell}>
          r
        </text>
        <text x="210" y="100" className={styles.thCell}>
          p∧q→r
        </text>

        {rows.map((row, i) => {
          const y = 124 + i * rowH;
          const hot = bad.has(i);
          return (
            <g key={`row-${i}`}>
              <text x="53" y={y} className={hot ? styles.tdCellHot : styles.tdCell}>
                {T(row.values[0])}
              </text>
              <text x="95" y={y} className={hot ? styles.tdCellHot : styles.tdCell}>
                {T(row.values[1])}
              </text>
              <text x="137" y={y} className={hot ? styles.tdCellHot : styles.tdCell}>
                {T(row.values[2])}
              </text>
              <text x="210" y={y} className={hot ? styles.tdCellHot : styles.tdCell}>
                {T(row.val)}
              </text>
            </g>
          );
        })}

        <rect x="282" y="84" width="406" height="216" rx="12" className={styles.panelWarn} />
        <text x="300" y="112" className={`${styles.colTitle} ${styles.textStart}`}>
          命题逻辑只看见三个原子
        </text>
        <text x="300" y="142" className={styles.captionLine}>
          p、q、r 被当作三个互不相干的命题，
        </text>
        <text x="300" y="168" className={styles.captionLine}>
          p 里那个「所有」的结构被抹掉了。
        </text>
        <text x="300" y="200" className={styles.captionLine}>
          于是真值表里必然出现一行反例：
        </text>
        <text x="300" y="226" className={styles.caseBad}>
          p 真、q 真、r 假 → 整式为假。
        </text>
        <text x="300" y="256" className={styles.captionLine}>
          一行反例就否定了「恒真」，
        </text>
        <text x="300" y="282" className={styles.captionLine}>
          所以三段论不是命题逻辑的定理。
        </text>
      </svg>
    </div>
  );
}

/* ==================================================================
 * 1.4 图 2：论域、谓词、见证与反例
 * ================================================================== */

export function DomainFigure() {
  const pred = PREDICATES[0];
  const yes = satisfying(pred);
  const no = falsifying(pred);
  const all = holdsForAll(pred);
  const some = holdsForSome(pred);
  const step = (664 - 28) / (DOMAIN.length + 0);

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 300"
        role="img"
        aria-label="论域 1 到 6 里，偶数被涂色：一个反例就否证全称，一个见证就证实存在"
      >
        <rect x="28" y="40" width="664" height="104" rx="14" className={styles.domainBox} />
        <text x="46" y="64" className={styles.leadLabel}>
          论域 U = {`{ ${DOMAIN.join(', ')} }`}
        </text>

        {DOMAIN.map((x, i) => {
          const cx = 28 + (step * (i + 0.5)) ;
          const on = pred.f(x);
          return (
            <g key={x}>
              <circle cx={cx} cy="106" r="26" className={on ? styles.dotOn : styles.dotOff} />
              <text
                x={cx}
                y="112"
                className={`${styles.dotText} ${on ? styles.dotTextOn : styles.dotTextOff}`}
              >
                {x}
              </text>
            </g>
          );
        })}

        <text x="28" y="176" className={styles.captionLine}>
          P(x)：x 是偶数。涂色 = 满足 P；虚线空心 = 不满足。
        </text>

        <rect x="28" y="192" width="326" height="76" rx="12" className={styles.panelBad} />
        <text x="46" y="220" className={styles.caseBad}>
          ∀x P(x) = {all ? '真' : '假'}
        </text>
        <text x="46" y="244" className={styles.caseNote}>
          {all
            ? '每个元素都满足，没有反例。'
            : `${no.join('、')} 不满足 —— 拿出一个就否证了。`}
        </text>

        <rect x="366" y="192" width="326" height="76" rx="12" className={styles.resultOk} />
        <text x="384" y="220" className={`${styles.resultOkText} ${styles.textStart}`}>
          ∃x P(x) = {some ? '真' : '假'}
        </text>
        <text x="384" y="244" className={styles.caseNote}>
          {some
            ? `${yes.join('、')} 满足 —— 拿出一个就等于证明了。`
            : '一个都找不到，所以为假。'}
        </text>
      </svg>
    </div>
  );
}

/* ==================================================================
 * 1.4 图 3：有限论域上的展开
 * ================================================================== */

export function ExpansionFigure() {
  const andVal = EXPAND_DEMO_AND;
  const orVal = EXPAND_DEMO_OR;

  const col = (x0: number, label: string, i: number, val: boolean) => {
    const x = x0 + i * 74;
    return (
      <g key={`${label}-${i}`}>
        <rect x={x} y="82" width="62" height="34" rx="8" className={styles.chip} />
        <text x={x + 31} y="104" className={styles.chipText}>
          {label}
        </text>
        <rect x={x} y="128" width="62" height="34" rx="8" className={val ? styles.tagOk : styles.tagBad} />
        <text x={x + 31} y="151" className={val ? styles.valTrue : styles.valFalse}>
          {T(val)}
        </text>
      </g>
    );
  };

  const conj = (i: number, mid: number) =>
    i < EXPAND_DEMO.length - 1 ? (
      <text key={`c-${mid}-${i}`} x={mid + i * 74} y="104" className={styles.chipText}>
        ∧
      </text>
    ) : null;

  const disj = (i: number, mid: number) =>
    i < EXPAND_DEMO.length - 1 ? (
      <text key={`d-${mid}-${i}`} x={mid + i * 74} y="104" className={styles.chipText}>
        ∨
      </text>
    ) : null;

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 318"
        role="img"
        aria-label="论域只有三个元素时，全称量词就是三个合取项的与，存在量词就是三个析取项的或"
      >
        <line x1="360" y1="24" x2="360" y2="214" className={styles.divider} />

        <text x="24" y="30" className={styles.leadLabel}>
          ∀x P(x)　全称：一个都不能少
        </text>
        {EXPAND_DEMO.map((e, i) => col(24, `P(${e.name})`, i, e.val))}
        {EXPAND_DEMO.map((e, i) => conj(i, 100))}
        <text x="24" y="196" className={`${styles.valFalse} ${styles.textStart}`}>
          = {T(andVal)}
        </text>
        <text x="86" y="196" className={styles.caseNote}>
          （P(b) 一项为假，整个合取就塌了）
        </text>

        <text x="384" y="30" className={styles.leadLabel}>
          ∃x P(x)　存在：有一个就够
        </text>
        {EXPAND_DEMO.map((e, i) => col(384, `P(${e.name})`, i, e.val))}
        {EXPAND_DEMO.map((e, i) => disj(i, 460))}
        <text x="384" y="196" className={`${styles.valTrue} ${styles.textStart}`}>
          = {T(orVal)}
        </text>
        <text x="446" y="196" className={styles.caseNote}>
          （P(b) 为假不影响，P(a) 一带就成真）
        </text>

        <text x="24" y="244" className={styles.captionLine}>
          论域有限时，「对所有」就是一路与下去，「存在」就是一路或下去——
        </text>
        <text x="24" y="268" className={styles.captionLine}>
          量词不是新运算，只是 ∧ 与 ∨ 的批量写法。
        </text>
        <text x="24" y="292" className={styles.caseNote}>
          论域一换成无限集合（比如全体实数），这条展开就没有了，只能靠推理。
        </text>
      </svg>
    </div>
  );
}

/* ==================================================================
 * 1.4 图 4：量词的否定（与德摩根同构）
 * ================================================================== */

export function QuantifierNegationFigure() {
  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 300"
        role="img"
        aria-label="否定穿过全称量词变成存在量词，否定穿过存在量词变成全称量词"
      >
        <rect x="24" y="44" width="330" height="190" rx="14" className={styles.panelOk} />
        <text x="189" y="76" className={styles.microCaption}>
          否定在 ∀ 外面
        </text>
        <text x="189" y="112" className={styles.formulaBig} textAnchor="middle">
          ¬∀x P(x)
        </text>
        <text x="189" y="142" className={styles.microCaption}>
          ↓　∀ 换 ∃，否定推进去
        </text>
        <text x="189" y="178" className={styles.formulaBig} textAnchor="middle">
          ≡ ∃x ¬P(x)
        </text>
        <text x="189" y="208" className={styles.caseNote} textAnchor="middle">
          并非所有都满足
        </text>
        <text x="189" y="228" className={styles.caseBad} textAnchor="middle">
          = 至少有一个不满足
        </text>

        <rect x="366" y="44" width="330" height="190" rx="14" className={styles.panelOk} />
        <text x="531" y="76" className={styles.microCaption}>
          否定在 ∃ 外面
        </text>
        <text x="531" y="112" className={styles.formulaBig} textAnchor="middle">
          ¬∃x P(x)
        </text>
        <text x="531" y="142" className={styles.microCaption}>
          ↓　∃ 换 ∀，否定推进去
        </text>
        <text x="531" y="178" className={styles.formulaBig} textAnchor="middle">
          ≡ ∀x ¬P(x)
        </text>
        <text x="531" y="208" className={styles.caseNote} textAnchor="middle">
          一个都没有
        </text>
        <text x="531" y="228" className={styles.caseBad} textAnchor="middle">
          = 全都不满足
        </text>

        <text x="360" y="272" className={styles.captionLine} textAnchor="middle">
          和德摩根同一条思路：否定穿过量词，∀ 与 ∃ 互换。
        </text>
      </svg>
    </div>
  );
}

/* ==================================================================
 * 1.4 图 5：「所有」配 →、「存在」配 ∧
 * ================================================================== */

export function QuantifierTemplateFigure() {
  const all = allStudentsTookCalculus();
  const some = someStudentTookCalculus();
  const wrong = wrongExistsWithImplication();
  const witnesses = wrongExistsWitnesses();

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 420"
        role="img"
        aria-label="全称句要配蕴含，存在句要配合取；把存在句写成蕴含会被非学生蒙成真"
      >
        <text x="24" y="28" className={styles.caseNote}>
          ① 所有学生都学过微积分
        </text>
        <text x="24" y="62" className={styles.formulaBig} textAnchor="start">
          ∀x (S(x) → C(x))
        </text>
        <text x="24" y="88" className={styles.caseOk} textAnchor="start">
          全称配 →：不是学生的不冤枉
        </text>

        <text x="384" y="28" className={styles.caseNote}>
          ② 有些学生学过微积分
        </text>
        <text x="384" y="62" className={styles.formulaBig} textAnchor="start">
          ∃x (S(x) ∧ C(x))
        </text>
        <text x="384" y="88" className={styles.caseOk} textAnchor="start">
          存在配 ∧：必须真有一个
        </text>

        <line x1="24" y1="108" x2="696" y2="108" className={styles.divider} />

        <text x="24" y="136" className={styles.captionLine}>
          若把「存在」也配 →，会出什么事？用下面这个小论域走一遍：
        </text>

        <text x="56" y="168" className={styles.thCell}>
          名字
        </text>
        <text x="160" y="168" className={styles.thCell}>
          是学生 S
        </text>
        <text x="264" y="168" className={styles.thCell}>
          学过 C
        </text>
        <text x="376" y="168" className={styles.thCell}>
          S→C
        </text>
        <text x="480" y="168" className={styles.thCell}>
          S∧C
        </text>

        {PEOPLE.map((p, i) => {
          const y = 176 + i * 30;
          const impl = !p.student || p.calculus;
          const conj = p.student && p.calculus;
          const fakeWitness = !p.student && impl;
          return (
            <g key={p.key}>
              <rect
                x="36"
                y={y}
                width="500"
                height="28"
                className={fakeWitness ? styles.rowHot : styles.rowBg}
              />
              <text x="56" y={y + 19} className={`${styles.tdCell} ${styles.textStart}`}>
                {p.name}
              </text>
              <text x="160" y={y + 19} className={styles.tdCell}>
                {T(p.student)}
              </text>
              <text x="264" y={y + 19} className={styles.tdCell}>
                {T(p.calculus)}
              </text>
              <text x="376" y={y + 19} className={fakeWitness ? styles.tdCellHot : styles.tdCell}>
                {T(impl)}
              </text>
              <text x="480" y={y + 19} className={conj ? styles.tdCell : styles.tdCellHot}>
                {T(conj)}
              </text>
            </g>
          );
        })}

        <rect x="36" y="282" width="648" height="104" rx="12" className={styles.panelWarn} />
        <text x="54" y="308" className={styles.caseWarn}>
          {witnesses.length > 0
            ? `${witnesses.join('、')} 让 S→C 为真 —— 石碑不是学生，蕴含自动成立，`
            : '这一行在演示数据里没有出现。'}
        </text>
        <text x="54" y="332" className={styles.captionLine}>
          于是 ∃x(S→C) 被蒙成真，但根本没有学生学过微积分。
        </text>
        <text x="54" y="360" className={styles.captionLine}>
          而 ∃x(S∧C) 要求同一个人既「是学生」又「学过」，石碑两样都不占，蒙不了。
        </text>

        <text x="36" y="408" className={`${styles.microCaption} ${styles.textStart}`}>
          {`当前论域下：∀x(S→C) = ${T(all)}，∃x(S∧C) = ${T(some)}，∃x(S→C) = ${T(wrong)}`}
        </text>
      </svg>
    </div>
  );
}

/* ==================================================================
 * 1.5 图 1：两个矩阵，看出量词顺序不能换
 * ================================================================== */

export function MatrixOrderFigure() {
  const cell = 36;
  const size = cell * 4;

  const drawGrid = (rows: readonly (readonly boolean[])[], x0: number, y0: number) => (
    <g>
      {[0, 1, 2, 3].map((j) => (
        <text key={`cx-${x0}-${j}`} x={x0 + cell * j + cell / 2} y={y0 - 8} className={styles.axisIndex}>
          {j + 1}
        </text>
      ))}
      {[0, 1, 2, 3].map((i) => (
        <text
          key={`rx-${x0}-${i}`}
          x={x0 - 10}
          y={y0 + cell * i + cell / 2 + 4}
          className={`${styles.axisIndex} ${styles.textEnd}`}
        >
          {i + 1}
        </text>
      ))}
      {rows.map((row, i) =>
        row.map((v, j) => {
          const x = x0 + cell * j;
          const y = y0 + cell * i;
          return (
            <g key={`c-${x0}-${i}-${j}`}>
              <rect x={x} y={y} width={cell} height={cell} className={v ? styles.cellTrue : styles.cellFalse} />
              <text
                x={x + cell / 2}
                y={y + cell / 2 + 4}
                className={v ? styles.cellTextTrue : styles.cellTextFalse}
              >
                {T(v)}
              </text>
            </g>
          );
        }),
      )}
    </g>
  );

  const a = NESTED_SAMPLES[0];
  const b = NESTED_SAMPLES[1];
  const qa = quantify(a.rows);
  const qb = quantify(b.rows);

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 316"
        role="img"
        aria-label="两个 4 乘 4 矩阵：左边每行都有真但没有整列全真，右边有整列全真，说明两种量词顺序不等价"
      >
        <text x="185" y="26" className={styles.colTitle}>
          样本 A
        </text>
        <text x="535" y="26" className={styles.colTitle}>
          样本 B
        </text>

        {drawGrid(a.rows, 113, 56)}
        {drawGrid(b.rows, 463, 56)}

        <text x="113" y="248" className={`${styles.microCaption} ${styles.textStart}`}>
          行 = x，列 = y，格子 = P(x, y)
        </text>
        <text x="463" y="248" className={`${styles.microCaption} ${styles.textStart}`}>
          行 = x，列 = y，格子 = P(x, y)
        </text>

        <text x="185" y="278" className={qa.forAllExists ? styles.caseOk : styles.caseBad} textAnchor="middle">
          {`∀x∃y = ${qa.forAllExists ? '真（每行都有真）' : '假'}`}
        </text>
        <text x="185" y="298" className={qa.existsColForAll ? styles.caseOk : styles.caseBad} textAnchor="middle">
          {`∃y∀x = ${qa.existsColForAll ? '真（有整列全真）' : '假（没有整列全真）'}`}
        </text>

        <text x="535" y="278" className={qb.forAllExists ? styles.caseOk : styles.caseBad} textAnchor="middle">
          {`∀x∃y = ${qb.forAllExists ? '真（每行都有真）' : '假'}`}
        </text>
        <text x="535" y="298" className={qb.existsColForAll ? styles.caseOk : styles.caseBad} textAnchor="middle">
          {`∃y∀x = ${qb.existsColForAll ? '真（有整列全真）' : '假（没有整列全真）'}`}
        </text>
      </svg>
    </div>
  );
}

/* ==================================================================
 * 1.5 图 2：每个人都有妈妈 vs 有一个大家的妈妈
 * ================================================================== */

export function MotherFigure() {
  const people = [
    { key: 'm1', name: '小明', mom: '妈妈 A' },
    { key: 'm2', name: '小红', mom: '妈妈 B' },
    { key: 'm3', name: '小刚', mom: '妈妈 C' },
    { key: 'm4', name: '小丽', mom: '妈妈 D' },
  ];

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 320"
        role="img"
        aria-label="左边四个人各自指向不同的妈妈，右边四个人都指向同一个妈妈，对应两种不同的量词顺序"
      >
        <defs>
          <marker id="qf-mom-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 1 L 9 5 L 0 9 Z" className={styles.headOk} />
          </marker>
        </defs>

        <text x="185" y="26" className={styles.colTitle}>
          ∀x∃y M(x, y)
        </text>
        <text x="535" y="26" className={styles.colTitle}>
          ∃y∀x M(x, y)
        </text>

        {people.map((p, i) => {
          const y = 44 + i * 54;
          return (
            <g key={p.key}>
              <rect x="40" y={y} width="92" height="34" rx="9" className={styles.personNode} />
              <text x="86" y={y + 22} className={styles.nodeText}>
                {p.name}
              </text>
              <rect x="250" y={y} width="92" height="34" rx="9" className={styles.momNode} />
              <text x="296" y={y + 22} className={styles.nodeText}>
                {p.mom}
              </text>
              <line
                x1="134"
                y1={y + 17}
                x2="244"
                y2={y + 17}
                className={styles.flow}
                markerEnd="url(#qf-mom-head)"
              />
            </g>
          );
        })}

        {people.map((p, i) => {
          const y = 44 + i * 54;
          return (
            <g key={`r-${p.key}`}>
              <rect x="390" y={y} width="92" height="34" rx="9" className={styles.personNode} />
              <text x="436" y={y + 22} className={styles.nodeText}>
                {p.name}
              </text>
              <line
                x1="482"
                y1={y + 17}
                x2="596"
                y2="137"
                className={styles.flow}
                markerEnd="url(#qf-mom-head)"
              />
            </g>
          );
        })}

        <rect x="600" y="112" width="96" height="50" rx="10" className={styles.momNode} />
        <text x="648" y="134" className={styles.nodeText}>
          妈妈 X
        </text>
        <text x="648" y="152" className={styles.microCaption}>
          同一个
        </text>

        <text x="185" y="278" className={styles.caseNote} textAnchor="middle">
          每个人都有妈妈，但各是各的
        </text>
        <text x="535" y="278" className={styles.caseNote} textAnchor="middle">
          有一个人，她是所有人的妈妈
        </text>

        <text x="360" y="306" className={styles.captionLine} textAnchor="middle">
          左真、右假 —— 两句话差的只是量词顺序。
        </text>
      </svg>
    </div>
  );
}

/* ==================================================================
 * 1.5 图 3：否定逐层穿进去
 * ================================================================== */

export function NegationLadderFigure() {
  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 310"
        role="img"
        aria-label="否定量词句时，最外层量词先翻面，然后否定继续向里推，逐个翻转"
      >
        <defs>
          <marker id="qf-ladder-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 1 L 9 5 L 0 9 Z" className={styles.headOk} />
          </marker>
        </defs>

        <rect x="48" y="30" width="300" height="44" rx="10" className={styles.stepChip} />
        <text x="198" y="58" className={styles.formulaBig} textAnchor="middle">
          ¬∀x∃y P(x, y)
        </text>

        <line x1="198" y1="78" x2="198" y2="106" className={styles.flow} markerEnd="url(#qf-ladder-head)" />

        <rect x="48" y="112" width="300" height="44" rx="10" className={styles.stepChip} />
        <text x="198" y="140" className={styles.formulaBig} textAnchor="middle">
          ∃x ¬∃y P(x, y)
        </text>

        <line x1="198" y1="160" x2="198" y2="188" className={styles.flow} markerEnd="url(#qf-ladder-head)" />

        <rect x="48" y="194" width="300" height="44" rx="10" className={styles.stepChipEnd} />
        <text x="198" y="222" className={styles.formulaBig} textAnchor="middle">
          ∃x∀y ¬P(x, y)
        </text>

        <text x="180" y="96" className={`${styles.edgeLabelBad} ${styles.textEnd}`}>
          ∀ 翻成 ∃
        </text>
        <text x="180" y="178" className={`${styles.edgeLabelBad} ${styles.textEnd}`}>
          ∃ 翻成 ∀
        </text>

        <text x="380" y="58" className={styles.captionLine}>
          最外层的 ∀ 先被否定
        </text>
        <text x="380" y="140" className={styles.captionLine}>
          否定再往里推，∃ 也翻过去
        </text>
        <text x="380" y="222" className={styles.captionLine}>
          否定落到最里面，只作用在 P 上
        </text>

        <text x="360" y="272" className={styles.captionLine} textAnchor="middle">
          规则：¬ 每穿过一个量词，就把它翻面（∀ ↔ ∃），和德摩根同一个动作。
        </text>
        <text x="360" y="294" className={styles.caseNote} textAnchor="middle">
          数一下量词个数，就能预料要翻几次。
        </text>
      </svg>
    </div>
  );
}

/* ==================================================================
 * 1.5 图 4：两种顺序的强弱关系
 * ================================================================== */

export function OrderImplicationFigure() {
  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 280"
        role="img"
        aria-label="存在一个对所有成立能推出对所有存在某成立，反过来不成立"
      >
        <defs>
          <marker id="qf-imp-ok" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 1 L 9 5 L 0 9 Z" className={styles.headOk} />
          </marker>
          <marker id="qf-imp-bad" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 1 L 9 5 L 0 9 Z" className={styles.headBad} />
          </marker>
        </defs>

        <rect x="40" y="40" width="230" height="64" rx="12" className={styles.resultOk} />
        <text x="155" y="68" className={styles.formulaBig} textAnchor="middle">
          ∃y∀x P(x, y)
        </text>
        <text x="155" y="90" className={styles.caseNote} textAnchor="middle">
          一个 y 管住所有 x
        </text>

        <rect x="450" y="40" width="230" height="64" rx="12" className={styles.panelOk} />
        <text x="565" y="68" className={styles.formulaBig} textAnchor="middle">
          ∀x∃y P(x, y)
        </text>
        <text x="565" y="90" className={styles.caseNote} textAnchor="middle">
          每个 x 各找各的 y
        </text>

        <line x1="276" y1="72" x2="442" y2="72" className={styles.flow} markerEnd="url(#qf-imp-ok)" />
        <text x="359" y="62" className={styles.edgeLabel} textAnchor="middle">
          一定推出
        </text>

        <line x1="444" y1="140" x2="278" y2="140" className={styles.dashedBad} markerEnd="url(#qf-imp-bad)" />
        <text x="361" y="132" className={styles.edgeLabelBad} textAnchor="middle">
          不一定（有反例）
        </text>

        <text x="360" y="180" className={styles.captionLine} textAnchor="middle">
          左边更强：同一个 y 能伺候所有人，当然每个人都有自己的 y。
        </text>
        <text x="360" y="204" className={styles.captionLine} textAnchor="middle">
          反过来不行：每人各有各的 y，不代表存在一个共同的 y。
        </text>

        <rect x="60" y="222" width="600" height="44" rx="10" className={styles.panelWarn} />
        <text x="360" y="249" className={styles.caseWarn} textAnchor="middle">
          反例就是上图的样本 A：每人配一个不同的 y，但没有共同的 y。
        </text>
      </svg>
    </div>
  );
}
