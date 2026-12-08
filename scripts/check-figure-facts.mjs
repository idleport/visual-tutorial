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
