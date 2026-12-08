#!/usr/bin/env node
/**
 * 图形数据自检：检查「图里的真值表」与语义是否自洽。
 *
 * 由来：1.3 的图 1 曾把 1 个变量的公式画成 3 行、把 p∧q 画成 3 行（应为 4 行）。
 * 根因是行数靠手写数组维持，没人算过 2^n。现在行数由 figuresData 枚举得出，
 * 这个脚本再从同一份数据出发做断言，让「图和数据对不上」在 CI 里就失败。
 *
 * 检查内容：
 *   1. 每条公式的行数 === 2^(变量个数)；
 *   2. 每行赋值互不重复，且覆盖全部组合；
 *   3. 重言式逐行全真、矛盾式逐行全假、其余必须有真有假；
 *   4. 图注文字里的「N 行」与「2^n」和实际行数一致。
 *
 * 用法：node --experimental-strip-types scripts/check-figure-facts.mjs
 */
import {
  FORMULA_CLASSES,
  truthRows,
  rowCountOf,
  verdictText,
  allAssignments,
  SYLLOGISM,
  falsifyingRows,
  falsifyingText,
  DOMAIN,
  PREDICATES,
  holdsForAll,
  holdsForSome,
  expandForAll,
  expandForSome,
  satisfying,
  falsifying,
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
  columns,
  matrixSize,
  verdictLine,
} from '../src/components/figuresData.ts';

const errors = [];

function fail(msg) {
  errors.push(msg);
}

for (const spec of FORMULA_CLASSES) {
  const rows = truthRows(spec);
  const n = spec.vars.length;
  const expected = 2 ** n;

  // 1. 行数 = 2^n
  if (rows.length !== expected) {
    fail(`${spec.title} ${spec.formula}：${rows.length} 行，应为 2^${n} = ${expected} 行`);
  }
  if (rowCountOf(spec) !== expected) {
    fail(`${spec.title} ${spec.formula}：rowCountOf 返回 ${rowCountOf(spec)}，应为 ${expected}`);
  }

  // 2. 赋值互不重复且覆盖全集
  const keys = new Set(rows.map((r) => r.values.map((v) => (v ? 1 : 0)).join('')));
  if (keys.size !== rows.length) {
    fail(`${spec.title} ${spec.formula}：存在重复的赋值行`);
  }
  if (keys.size !== allAssignments(spec.vars).length) {
    fail(`${spec.title} ${spec.formula}：赋值未覆盖全部 ${expected} 种组合`);
  }

  // 3. 分类与逐行真值一致
  const allTrue = rows.every((r) => r.val);
  const allFalse = rows.every((r) => !r.val);
  if (spec.key === 'tautology' && !allTrue) {
    fail(`${spec.title} ${spec.formula}：标为重言式，但存在为假的行`);
  }
  if (spec.key === 'contradiction' && !allFalse) {
    fail(`${spec.title} ${spec.formula}：标为矛盾式，但存在为真的行`);
  }
  if (spec.key === 'contingent' && (allTrue || allFalse)) {
    fail(`${spec.title} ${spec.formula}：标为可满足式，但真值全部相同`);
  }

  // 4. 图注文字与实际行数一致
  const text = verdictText(spec);
  if (!text.includes(`${rows.length} 行`)) {
    fail(`${spec.title} ${spec.formula}：图注「${text}」里的行数与实际 ${rows.length} 不符`);
  }
  if (!text.includes(`2^${n}`)) {
    fail(`${spec.title} ${spec.formula}：图注「${text}」里的幂次与 ${n} 个变量不符`);
  }
}

/* ==================================================================
 * 1.4 谓词与量词
 * ================================================================== */

// 三段论：8 行，恰好 1 行为假，且那一行必须是 p 真、q 真、r 假
{
  const rows = truthRows(SYLLOGISM);
  const bad = falsifyingRows(SYLLOGISM);
  if (rows.length !== 8) {
    fail(`三段论：${rows.length} 行，应为 2^3 = 8 行`);
  }
  if (bad.length !== 1) {
    fail(`三段论：有 ${bad.length} 行为假，p∧q→r 应恰好 1 行为假`);
  } else {
    const r = rows[bad[0]];
    const [p, q, rr] = r.values;
    if (!(p === true && q === true && rr === false)) {
      fail(`三段论：反例行不是「p 真、q 真、r 假」，而是 ${r.values.map((v) => (v ? 'T' : 'F')).join('')}`);
    }
  }
  if (!falsifyingText(SYLLOGISM).includes('1 行为假')) {
    fail(`三段论：图注「${falsifyingText(SYLLOGISM)}」与「1 行为假」不一致`);
  }
}

// 每个谓词：∀ / ∃ 的两种算法必须一致，满足集与反例集必须互补且覆盖论域
for (const pred of PREDICATES) {
  if (holdsForAll(pred) !== expandForAll(pred)) {
    fail(`谓词「${pred.label}」：holdsForAll 与大合取展开不一致`);
  }
  if (holdsForSome(pred) !== expandForSome(pred)) {
    fail(`谓词「${pred.label}」：holdsForSome 与大析取展开不一致`);
  }
  const yes = satisfying(pred);
  const no = falsifying(pred);
  if (yes.length + no.length !== DOMAIN.length) {
    fail(`谓词「${pred.label}」：满足 ${yes.length} 个、不满足 ${no.length} 个，加起来不等于论域 ${DOMAIN.length}`);
  }
  if (yes.some((x) => no.includes(x))) {
    fail(`谓词「${pred.label}」：同一个元素同时出现在满足集与反例集里`);
  }
  // ∀ 为假 ⇔ 反例非空；∃ 为真 ⇔ 满足集非空
  if (holdsForAll(pred) !== (no.length === 0)) {
    fail(`谓词「${pred.label}」：∀ 的真值与「有没有反例」不一致`);
  }
  if (holdsForSome(pred) !== (yes.length > 0)) {
    fail(`谓词「${pred.label}」：∃ 的真值与「有没有见证」不一致`);
  }
}

// 「所有学生都学过微积分」和「有些学生学过微积分」必须一假一真，
// 且「存在配 →」这个错误写法确实会被非学生蒙成真（图里就是要点出这件事）
{
  if (allStudentsTookCalculus()) {
    fail('模板图：∀x(S→C) 在演示论域上应为假（柏拉图是学生却没学过）');
  }
  if (!someStudentTookCalculus()) {
    fail('模板图：∃x(S∧C) 在演示论域上应为真（苏格拉底）');
  }
  if (!wrongExistsWithImplication()) {
    fail('模板图：∃x(S→C) 本应被石碑蒙成真，演示数据没能复现这个漏洞');
  }
  const witnesses = wrongExistsWitnesses();
  if (!PEOPLE.some((p) => !p.student && witnesses.includes(p.name))) {
    fail('模板图：错误写法的「见证」里应该出现非学生（石碑），否则演示说明不成立');
  }
}

// 展开图：三个元素的合取应为假、析取应为真
{
  if (EXPAND_DEMO.length !== 3) {
    fail(`展开图：论域应有 3 个元素，实际 ${EXPAND_DEMO.length}`);
  }
  if (EXPAND_DEMO_AND) fail('展开图：P(a)∧P(b)∧P(c) 应为假');
  if (!EXPAND_DEMO_OR) fail('展开图：P(a)∨P(b)∨P(c) 应为真');
}

/* ==================================================================
 * 1.5 嵌套量词
 * ================================================================== */

for (const sample of NESTED_SAMPLES) {
  const { rows, cols } = matrixSize(sample.rows);
  if (rows !== cols) {
    fail(`矩阵「${sample.title}」：${rows}×${cols}，不是方阵，图里画不齐`);
  }
  if (rows === 0) {
    fail(`矩阵「${sample.title}」：空矩阵`);
    continue;
  }
  if (columns(sample.rows).length !== cols) {
    fail(`矩阵「${sample.title}」：columns() 返回 ${columns(sample.rows).length} 列，应为 ${cols}`);
  }

  const v = quantify(sample.rows);
  // 逻辑关系：∃y∀x ⇒ ∀x∃y（一列全真 ⇒ 每行都有真）；∀x∀y ⇒ ∀x∃y；∃x∀y ⇒ ∃x∃y
  if (v.existsColForAll && !v.forAllExists) {
    fail(`矩阵「${sample.title}」：∃y∀x 为真却推出 ∀x∃y 为假，违反单向蕴含`);
  }
  if (v.forAllForAll && !v.forAllExists) {
    fail(`矩阵「${sample.title}」：全真却达不到「每行都有真」`);
  }
  if (v.existsRowForAll && !v.existsExists) {
    fail(`矩阵「${sample.title}」：有整行全真却说不出「至少一格真」`);
  }
  // 图注里那行判定必须与数据一致
  const line = verdictLine(sample.rows);
  const expectAll = v.forAllForAll ? '∀x∀y 真' : '∀x∀y 假';
  const expectAE = v.forAllExists ? '∀x∃y 真' : '∀x∃y 假';
  const expectCE = v.existsColForAll ? '∃y∀x 真' : '∃y∀x 假';
  if (!line.includes(expectAll) || !line.includes(expectAE) || !line.includes(expectCE)) {
    fail(`矩阵「${sample.title}」：判定行「${line}」与计算结果不一致`);
  }
}

// 两个样本必须真的演示出「顺序不能换」的对比
{
  const a = NESTED_SAMPLES.find((s) => s.key === 'diagonal');
  const b = NESTED_SAMPLES.find((s) => s.key === 'fullColumn');
  const c = NESTED_SAMPLES.find((s) => s.key === 'blocked');
  if (!a || !b || !c) {
    fail('嵌套量词样本：缺少 diagonal / fullColumn / blocked 之一');
  } else {
    const va = quantify(a.rows);
    const vb = quantify(b.rows);
    const vc = quantify(c.rows);
    if (!(va.forAllExists && !va.existsColForAll)) {
      fail('样本 A：应满足「∀x∃y 真、∃y∀x 假」，否则演示不了顺序不能换');
    }
    if (!vb.existsColForAll) {
      fail('样本 B：应有整列全真');
    }
    if (vc.forAllExists) {
      fail('样本 C：应有整行全假，从而 ∀x∃y 为假');
    }
  }
}

if (errors.length > 0) {
  console.error('❌ 图形数据自检失败：');
  for (const e of errors) console.error(`   - ${e}`);
  process.exit(1);
}

const summary = FORMULA_CLASSES.map(
  (spec) => `${spec.title} ${truthRows(spec).length} 行`,
).join('、');
console.log(`✅ 图形数据自检通过：${summary}，行数均等于 2^变量个数。`);
process.exit(0);
