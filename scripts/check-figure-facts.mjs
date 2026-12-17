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
  SET_SURVEY,
  SET_SURVEY_BARS,
  SET_SURVEY_MAX,
  SET_SURVEY_UNION,
  SET_SURVEY_NEITHER,
  EXPAND_DEMO_OR,
  NESTED_SAMPLES,
  quantify,
  columns,
  matrixSize,
  verdictLine,
  INFERENCE_RULES,
  counterexamples,
  ruleVerdictText,
  QUANTIFIER_RULES,
  THEOREM_PARTS,
  PROOF_ROUTES,
  ODD_PROOF_STEPS,
  STRATEGIES,
  STRATEGY_CASES,
  LIST_SAMPLE,
  indexPairs,
  sliceValue,
  LIST_OPS,
  DICT_SAMPLE,
  DICT_MAP_ROWS,
  DICT_OPS,
  DICT_OVERWRITE,
  DICT_MISSING,
  dictLiteral,
  dictPut,
  PY_SET_LIST,
  PY_SET_DEDUP,
  PY_SET_COUNT,
  PY_SET_A,
  PY_SET_B,
  PY_SET_OPS,
  PY_SET_FIND,
  pyUnique,
  pyDupMarks,
  pySetLiteral,
  pyIntersection,
  pyUnion,
  pyDifference,
  pySymmetricDifference,
  subsetsBySize,
  POWER_SET_BASE,
  CARTESIAN_A,
  CARTESIAN_B,
  CARTESIAN_PAIRS,
  SUBSET_DEMO,
  isSubset,
  subsetWitness,
  MEMBERSHIP_CASES,
  CHAIN_STRUCTURES,
  CHAIN_STRUCTURE_PATHS,
  countChainPaths,
  countChainInputs,
  CHAIN_TWO_PATHS,
  IMPLICIT_CIRCLE_DEMO,
  implicitCircleSlope,
  PY_DIV_CASES,
  PY_FLOAT_DEMO,
  pyFloorDiv,
  pyFloorMod,
  tenthBinaryBits,
  pyFloatBits,
  PY_PRECEDENCE_DEMO,
  PY_STRING_DEMO,
  PY_TRUTH_CASES,
  PY_SHORT_CIRCUIT_DEMO,
  pyTruthy,
} from '../src/components/figuresData.ts';
import {
  encodeFloat32,
  partsOf,
  toBinary,
  exactDecimal,
  multiplyByTwoBits,
  longDivisionOf10th,
} from '../src/components/lab/floatMath.ts';
import {firstN, deltaFor, bisectionStep} from '../src/components/lab/limitMath.ts';
import {
  secantSlopeSquare,
  derivativeSquare,
  absLeftQuotient,
  absRightQuotient,
  secantSlopeReciprocal,
  derivativeReciprocal,
  H_SAMPLE,
  H_SAMPLE_VALUES,
} from '../src/components/lab/derivativeMath.ts';
import {
  MAP_DOMAIN,
  MAP_CODOMAIN,
  MAP_GOOD,
  MAP_MULTI,
  MAP_MISSING,
  MAP_COMPOSE,
  analyzeMapping,
  imageOf,
  preimageOf,
  preimageMap,
  countFunctions,
  allFunctions,
} from '../src/components/lab/functionMap.ts';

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


/* ==================================================================
 * 1.6 推理规则 / 1.7 证明导论 / 1.8 证明策略
 * ================================================================== */

// 每条规则的有效性必须与穷举结果一致：有效 ⇒ 0 反例；谬误 ⇒ 至少 1 反例。
{
  const seen = new Set();
  for (const rule of INFERENCE_RULES) {
    if (seen.has(rule.key)) fail(`推理规则：key 重复（${rule.key}）`);
    seen.add(rule.key);

    if (rule.premises.length !== rule.premiseFns.length) {
      fail(`推理规则「${rule.name}」：前提文字 ${rule.premises.length} 条，谓词 ${rule.premiseFns.length} 个，对不上`);
    }
    if (rule.vars.length === 0) {
      fail(`推理规则「${rule.name}」：没有声明变量，无法穷举`);
    }

    const bad = counterexamples(rule).length;
    if (rule.valid && bad > 0) {
      fail(`推理规则「${rule.name}」：标为有效，却存在 ${bad} 行反例`);
    }
    if (!rule.valid && bad === 0) {
      fail(`推理规则「${rule.name}」：标为谬误，却找不到任何反例——它其实是有效的`);
    }
    // 图注文案与穷举结果一致
    const text = ruleVerdictText(rule);
    if (rule.valid && !text.includes('无一行')) {
      fail(`推理规则「${rule.name}」：图注「${text}」与「有效」不一致`);
    }
    if (!rule.valid && !text.includes('反例')) {
      fail(`推理规则「${rule.name}」：图注「${text}」没有指出反例`);
    }
  }

  // 题库里的规则名必须唯一（图上按名字渲染卡片）
  const names = INFERENCE_RULES.map((r) => r.name);
  if (new Set(names).size !== names.length) {
    fail('推理规则：名称有重复，图上会出现两张同名卡片');
  }

  // 有效与谬误都要有，否则图 1 的对照失去意义
  if (!INFERENCE_RULES.some((r) => r.valid)) fail('推理规则：缺少有效规则');
  if (!INFERENCE_RULES.some((r) => !r.valid)) fail('推理规则：缺少谬误');
}

// 量词规则：四条，且 EI / UG 必须带「条件」说明（它们是唯一两条有守卫的）
{
  const keys = QUANTIFIER_RULES.map((r) => r.key);
  for (const k of ['ui', 'ug', 'ei', 'eg']) {
    if (!keys.includes(k)) fail(`量词规则：缺少 ${k}`);
  }
  for (const r of QUANTIFIER_RULES) {
    if (!r.guard || !r.from || !r.to || !r.note) {
      fail(`量词规则「${r.name}」：字段不完整`);
    }
  }
}

// 1.7：定理家族与证明路径
{
  if (THEOREM_PARTS.length !== 5) fail(`定理家族：应有 5 类（公理/引理/定理/推论/猜想），实际 ${THEOREM_PARTS.length}`);
  if (!THEOREM_PARTS.some((p) => p.key === 'axiom') || !THEOREM_PARTS.some((p) => p.key === 'conjecture')) {
    fail('定理家族：必须同时包含「公理」和「猜想」两个极端');
  }
  if (PROOF_ROUTES.length !== 3) fail(`证明路径：应 3 条，实际 ${PROOF_ROUTES.length}`);
  const routeKeys = PROOF_ROUTES.map((r) => r.key);
  for (const k of ['direct', 'contra', 'contraD']) {
    if (!routeKeys.includes(k)) fail(`证明路径：缺少 ${k}`);
  }
  if (ODD_PROOF_STEPS.length < 4) fail('奇数平方证明：步骤太少，画不成链条');
  // 链条最后一步必须落在「奇数」这个结论上
  const lastStep = ODD_PROOF_STEPS[ODD_PROOF_STEPS.length - 1].step;
  if (!lastStep.includes('奇数')) {
    fail(`奇数平方证明：最后一步应回到「奇数」的定义，实际是「${lastStep}」`);
  }
}

// 1.8：策略与题库
{
  const strategyKeys = new Set(STRATEGIES.map((s) => s.key));
  if (strategyKeys.size !== STRATEGIES.length) fail('策略：key 有重复');
  const caseKeys = new Set();
  for (const c of STRATEGY_CASES) {
    if (caseKeys.has(c.key)) fail(`策略题库：key 重复（${c.key}）`);
    caseKeys.add(c.key);
    if (!strategyKeys.has(c.answer)) {
      fail(`策略题库「${c.claim}」：答案 ${c.answer} 不在策略表里`);
    }
    if (!c.why || c.why.length < 10) {
      fail(`策略题库「${c.claim}」：缺少解释`);
    }
  }
  // 题库不能只覆盖一种策略，否则实验台没有区分度
  const used = new Set(STRATEGY_CASES.map((c) => c.answer));
  if (used.size < 4) {
    fail(`策略题库：只覆盖了 ${used.size} 种策略，至少应有 4 种`);
  }
}

// 2.1（Python 列表）：索引尺与切片
{
  const pairs = indexPairs(LIST_SAMPLE);
  if (pairs.length !== LIST_SAMPLE.length) fail('列表索引：正负下标对数与元素个数不一致');
  for (const p of pairs) {
    if (p.negative !== p.index - LIST_SAMPLE.length) {
      fail(`列表索引：${p.value} 的负下标 ${p.negative} 应为 ${p.index - LIST_SAMPLE.length}`);
    }
  }
  const a = ['A', 'B', 'C', 'D', 'E'];
  const cases = [
    [{start: 1, stop: 3}, ['B', 'C']],
    [{start: 1, stop: 4, step: 2}, ['B', 'D']],
    [{step: -1}, ['E', 'D', 'C', 'B', 'A']],
    [{start: 3, stop: 1}, []],
    [{start: -2}, ['D', 'E']],
    [{stop: 2}, ['A', 'B']],
  ];
  for (const [spec, want] of cases) {
    const got = sliceValue(a, spec);
    if (JSON.stringify(got) !== JSON.stringify(want)) {
      fail(`列表切片 a[${JSON.stringify(spec)}] 得到 ${JSON.stringify(got)}，应为 ${JSON.stringify(want)}`);
    }
  }
  if (sliceValue(a, {start: 3, stop: 1, step: -1}).length !== 2) {
    fail('列表切片：a[3:1:-1] 应取到 2 个元素');
  }
  // 图上画的下标必须与实际长度一致：insert 后长度 +1、pop 后 -1
  for (const op of LIST_OPS) {
    const out = op.apply(LIST_SAMPLE);
    const delta = out.next.length - LIST_SAMPLE.length;
    const expected = op.key === 'append' || op.key === 'insert' ? 1 : op.key === 'sort' ? 0 : -1;
    if (delta !== expected) fail(`列表操作 ${op.code}：长度变化 ${delta}，应为 ${expected}`);
    if (!out.result) fail(`列表操作 ${op.code}：缺少返回值说明`);
  }
}

// 2.2（Python 字典）：键值对、覆盖、缺键
{
  // 示例字典本身：键唯一、条目与渲染行一一对应
  const keys = DICT_SAMPLE.map((p) => p[0]);
  if (new Set(keys).size !== keys.length) fail('字典：示例字典里存在重复的键');
  if (DICT_SAMPLE.length !== 4) fail(`字典：示例字典应有 4 个键，实际 ${DICT_SAMPLE.length}`);

  const rows = DICT_MAP_ROWS;
  if (rows.length !== DICT_SAMPLE.length) fail('字典：图 1 的行数与示例字典的键数不一致');
  DICT_SAMPLE.forEach(([key, value], i) => {
    if (rows[i].key !== key || rows[i].value !== value) {
      fail(`字典：图 1 第 ${i + 1} 行的键值对与示例字典不一致`);
    }
  });

  const literal = dictLiteral(DICT_SAMPLE);
  if (!literal.startsWith('{') || !literal.endsWith('}')) fail(`字典：字面量 ${literal} 缺少花括号`);
  if (literal.split(',').length !== DICT_SAMPLE.length) fail('字典：字面量的条目数与键数不一致');

  // 五个操作的返回值与键数变化
  const expectedDelta = {set: 0, new: 1, pop: -1, get: 0, del: -1};
  for (const op of DICT_OPS) {
    const out = op.apply(DICT_SAMPLE);
    const delta = out.next.length - DICT_SAMPLE.length;
    if (delta !== expectedDelta[op.key]) {
      fail(`字典操作 ${op.code}：键数变化 ${delta}，应为 ${expectedDelta[op.key]}`);
    }
    if (!out.result || !out.note) fail(`字典操作 ${op.code}：缺少返回值或说明`);
    // 键仍然唯一
    const nextKeys = out.next.map((p) => p[0]);
    if (new Set(nextKeys).size !== nextKeys.length) fail(`字典操作 ${op.code}：操作后出现重复键`);
  }

  // 赋值只换值、不增键；新增才加键
  const setOut = DICT_OPS.find((o) => o.key === 'set').apply(DICT_SAMPLE);
  if (setOut.next.length !== DICT_SAMPLE.length) fail('字典：同键赋值不应改变键的个数');
  if (setOut.next.find((p) => p[0] === 'apple')[1] !== 9) fail('字典：同键赋值应把值换成 9');
  if (setOut.next.find((p) => p[0] === 'banana')[1] !== 5) fail('字典：同键赋值不应动其它键的值');
  const newOut = DICT_OPS.find((o) => o.key === 'new').apply(DICT_SAMPLE);
  if (newOut.next.length !== DICT_SAMPLE.length + 1) fail('字典：新键赋值应让键数加 1');
  if (dictPut(DICT_SAMPLE, 'apple', 9).length !== DICT_SAMPLE.length) {
    fail('字典：dictPut 对已存在的键不应新增条目');
  }

  // 图 2：列表变长、字典不变，且被覆盖的键确实换了值
  if (DICT_OVERWRITE.listAfter.length !== DICT_OVERWRITE.listBefore.length + DICT_OVERWRITE.listDelta) {
    fail('字典覆盖：列表的长度变化与登记值不一致');
  }
  if (DICT_OVERWRITE.dictAfter.length !== DICT_OVERWRITE.dictBefore.length) {
    fail('字典覆盖：同键赋值后字典长度不应变化');
  }
  if (DICT_OVERWRITE.dictDelta !== 0) fail('字典覆盖：dictDelta 应为 0');
  {
    const before = DICT_OVERWRITE.dictBefore.find((p) => p[0] === DICT_OVERWRITE.overwriteKey);
    const after = DICT_OVERWRITE.dictAfter.find((p) => p[0] === DICT_OVERWRITE.overwriteKey);
    if (!before || !after) {
      fail('字典覆盖：被覆盖的键在赋值前后都应存在');
    } else {
      if (before[1] !== DICT_OVERWRITE.overwriteFrom) fail('字典覆盖：覆盖前的旧值与登记值不符');
      if (after[1] !== DICT_OVERWRITE.overwriteTo) fail('字典覆盖：覆盖后的新值与登记值不符');
      if (before[1] === after[1]) fail('字典覆盖：同键赋值后值应真的改变，否则示例看不出「覆盖」');
    }
    if (DICT_OVERWRITE.listAfter.filter((x) => x === DICT_OVERWRITE.overwriteKey).length !== 2) {
      fail('字典覆盖：列表里被登记两次的那个值应出现两次');
    }
  }

  // 图 3：缺键时一个抛错、一个给默认值
  if (DICT_MISSING.viaIndex.ok !== false) fail('字典缺键：d[k] 应标记为抛错');
  if (DICT_MISSING.viaGet.ok !== true) fail('字典缺键：d.get 应标记为成功');
  if (DICT_MISSING.viaGet.value !== DICT_MISSING.defaultValue) {
    fail('字典缺键：d.get 的返回值应等于给的默认值');
  }
}

// 2.3（Python 集合）：去重、交并差、查找
{
  // 去重：结果元素唯一、是原列表的子集、长度自洽
  if (new Set(PY_SET_DEDUP).size !== PY_SET_DEDUP.length) fail('集合：去重结果里仍有重复元素');
  for (const v of PY_SET_DEDUP) {
    if (!PY_SET_LIST.includes(v)) fail(`集合：去重结果里的 ${v} 不在原列表中`);
  }
  if (PY_SET_COUNT.listLen !== PY_SET_LIST.length) fail('集合：图注的列表长度与数据不一致');
  if (PY_SET_COUNT.setLen !== PY_SET_DEDUP.length) fail('集合：图注的集合长度与数据不一致');
  if (PY_SET_COUNT.removed !== PY_SET_COUNT.listLen - PY_SET_COUNT.setLen) {
    fail('集合：被丢掉的个数应等于列表长度减集合长度');
  }
  if (PY_SET_DEDUP.length !== pyUnique(PY_SET_LIST).length) fail('集合：去重结果与 pyUnique 不一致');

  // 重复标记：第一次出现不标，第二次及以后标，标出的个数等于被丢掉的个数
  const marks = pyDupMarks(PY_SET_LIST);
  if (marks.length !== PY_SET_LIST.length) fail('集合：重复标记的行数与列表长度不一致');
  const dupCount = marks.filter((m) => m.dup).length;
  if (dupCount !== PY_SET_COUNT.removed) {
    fail(`集合：标为重复的有 ${dupCount} 个，应为 ${PY_SET_COUNT.removed} 个`);
  }
  const seen = [];
  marks.forEach((m) => {
    if (m.dup && !seen.includes(m.value)) fail(`集合：${m.value} 第一次出现却被标为重复`);
    if (!seen.includes(m.value)) seen.push(m.value);
  });

  // 四个运算：集合律与容斥
  const inter = pyIntersection(PY_SET_A, PY_SET_B);
  const union = pyUnion(PY_SET_A, PY_SET_B);
  const diff = pyDifference(PY_SET_A, PY_SET_B);
  const sym = pySymmetricDifference(PY_SET_A, PY_SET_B);

  for (const v of inter) {
    if (!PY_SET_A.includes(v) || !PY_SET_B.includes(v)) fail(`集合交集：${v} 并不在两边都有`);
  }
  for (const v of union) {
    if (!PY_SET_A.includes(v) && !PY_SET_B.includes(v)) fail(`集合并集：${v} 两边都没有`);
  }
  for (const v of diff) {
    if (!PY_SET_A.includes(v) || PY_SET_B.includes(v)) fail(`集合差集：${v} 不满足「只在 a 里」`);
  }
  for (const v of sym) {
    if (PY_SET_A.includes(v) === PY_SET_B.includes(v)) fail(`集合对称差：${v} 在两边的归属相同`);
  }
  if (inter.length + union.length !== PY_SET_A.length + PY_SET_B.length) {
    fail('集合：容斥 |A∩B| + |A∪B| 应等于 |A| + |B|');
  }
  if (sym.length !== PY_SET_A.length + PY_SET_B.length - 2 * inter.length) {
    fail('集合：|A ^ B| 应等于 |A| + |B| − 2|A∩B|');
  }
  if (sym.length !== union.length - inter.length) fail('集合：对称差应等于并集减交集');
  if (union.length !== pyUnique([...PY_SET_A, ...PY_SET_B]).length) {
    fail('集合：并集应等于两集合合并后去重');
  }

  // 图 2 的四个运算结果与函数一致
  for (const op of PY_SET_OPS) {
    const want =
      op.key === 'inter' ? inter : op.key === 'union' ? union : op.key === 'diff' ? diff : sym;
    if (JSON.stringify([...op.values]) !== JSON.stringify(want)) {
      fail(`集合运算 ${op.code}：图上结果与函数算出的不一致`);
    }
    if (!op.code || !op.desc) fail(`集合运算 ${op.code}：缺少写法或说明`);
  }
  if (new Set(PY_SET_OPS.map((o) => o.key)).size !== PY_SET_OPS.length) fail('集合：四个运算的 key 有重复');

  // 图 3：查找比较次数
  if (!PY_SET_A.includes(PY_SET_FIND.target)) {
    fail(`集合查找：目标 ${PY_SET_FIND.target} 不在示例集合 a 里，比较次数无从谈起`);
  }
  if (PY_SET_FIND.listComparisons !== PY_SET_A.indexOf(PY_SET_FIND.target) + 1) {
    fail('集合查找：列表比较次数应等于目标下标加一');
  }
  if (PY_SET_FIND.listComparisons < 1) fail('集合查找：比较次数至少应为 1');
  if (PY_SET_FIND.listComparisons > PY_SET_A.length) fail('集合查找：比较次数超过了列表长度');
  if (PY_SET_FIND.setComparisons !== 1) fail('集合查找：集合判定应记为 1 次');

  // 两个示例集合自身：元素唯一，字面量条目数与数据一致
  for (const [name, set] of [['a', PY_SET_A], ['b', PY_SET_B]]) {
    if (new Set(set).size !== set.length) fail(`集合：示例集合 ${name} 里有重复元素`);
    const literal = pySetLiteral(set);
    if (literal.split(',').length !== set.length) {
      fail(`集合：示例集合 ${name} 的字面量条目数与数据不一致`);
    }
  }
  if (PY_SET_OPS.length !== 4) fail(`集合：运算表应有 4 项，实际 ${PY_SET_OPS.length}`);
}

// 2.1（集合）：幂集、子集判定、笛卡尔积
{
  const n = POWER_SET_BASE.length;
  const rows = subsetsBySize(POWER_SET_BASE);
  if (rows.length !== n + 1) fail(`幂集：分组数应为 n+1=${n + 1}，实际 ${rows.length}`);
  const total = rows.reduce((sum, r) => sum + r.subsets.length, 0);
  if (total !== 1 << n) fail(`幂集：子集总数 ${total}，应为 2^${n}=${1 << n}`);
  // 二项式系数：第 k 组应有 C(n,k) 个
  const choose = (m, k) => {
    let v = 1;
    for (let i = 1; i <= k; i += 1) v = (v * (m - k + i)) / i;
    return Math.round(v);
  };
  rows.forEach((r) => {
    const want = choose(n, r.size);
    if (r.subsets.length !== want) {
      fail(`幂集：${r.size} 个元素的子集应 ${want} 个，实际 ${r.subsets.length}`);
    }
  });
  // 同一个基数里两行不能重复
  for (const r of rows) {
    const keys = r.subsets.map((s) => s.join(','));
    if (new Set(keys).size !== keys.length) fail(`幂集：${r.size} 个元素的分组里有重复子集`);
  }

  if (isSubset(SUBSET_DEMO.ok.a, SUBSET_DEMO.ok.b) !== true) fail('子集：示例① 应为成立');
  if (isSubset(SUBSET_DEMO.bad.a, SUBSET_DEMO.bad.b) !== false) fail('子集：示例② 应不成立');
  if (subsetWitness(SUBSET_DEMO.bad.a, SUBSET_DEMO.bad.b).join('') !== 'd') {
    fail('子集：示例② 的见证元素应为 d');
  }

  if (CARTESIAN_A.length * CARTESIAN_B.length !== CARTESIAN_PAIRS.length) {
    fail(`笛卡尔积：${CARTESIAN_A.length}×${CARTESIAN_B.length} 应得 ${CARTESIAN_A.length * CARTESIAN_B.length} 个有序对`);
  }
  const pairKeys = CARTESIAN_PAIRS.map(([x, y]) => `${x}|${y}`);
  if (new Set(pairKeys).size !== pairKeys.length) fail('笛卡尔积：有序对有重复');

  // ∈ / ⊆ 六组对照的判定必须与集合语义一致
  const truth = {
    'a ∈ {a, b}': true,
    '{a} ⊆ {a, b}': true,
    'a ⊆ {a, b}': false,
    '∅ ⊆ {a}': true,
    '∅ ∈ {∅, a}': true,
    '{a} ∈ {a, b}': false,
  };
  for (const c of MEMBERSHIP_CASES) {
    if (!(c.expr in truth)) fail(`属于/包含：未登记的写法 ${c.expr}`);
    else if (c.verdict !== truth[c.expr]) fail(`属于/包含：${c.expr} 判定写错`);
  }
  if (MEMBERSHIP_CASES.length !== Object.keys(truth).length) fail('属于/包含：对照行数与会话不一致');
}

// 2.2（小数表示）：位域、循环节、ulp
{
  const one = encodeFloat32(1);
  const tenth = encodeFloat32(0.1);
  const groups = (bits) => {
    const bin = toBinary(bits);
    return [bin.slice(0, 1), bin.slice(1, 9), bin.slice(9)];
  };

  const oneGroups = groups(one);
  if (oneGroups.join('') !== '00111111100000000000000000000000') {
    fail(`浮点：1.0 的位模式画出 ${oneGroups.join('')}，应为 0x3F800000`);
  }
  if (oneGroups[1] !== '01111111') fail('浮点：1.0 的阶码字段应为 01111111');

  const tenthGroups = groups(tenth);
  if (tenthGroups[1] !== '01111011') fail('浮点：0.1 的阶码字段应为 01111011');
  if (tenthGroups[2].length !== 23) fail('浮点：0.1 的尾数字段应为 23 位');
  if (exactDecimal(tenth) !== '0.100000001490116119384765625') {
    fail(`浮点：图上写的 0.1 精确值不对（${exactDecimal(tenth)}）`);
  }

  // 图 3 右侧标注的「阶码字段 / 实际指数」必须与位域解析一致
  const tenthParts = partsOf(tenth);
  if (tenthParts.expField !== 123) {
    fail(`浮点：0.1 的阶码字段应为 123，实际 ${tenthParts.expField}`);
  }
  if (tenthParts.exponent !== -4) {
    fail(`浮点：0.1 的实际指数应为 −4，实际 ${tenthParts.exponent}`);
  }
  const oneParts = partsOf(one);
  if (oneParts.expField !== 127 || oneParts.exponent !== 0) {
    fail('浮点：1.0 的阶码字段应为 127、实际指数应为 0');
  }

  // 图 4 的三行数字必须与 floatMath 的判定一致
  const rows = [1, 2 ** 23, 2 ** 24].map((v) => partsOf(encodeFloat32(v)).ulp);
  if (!(rows[0] === Math.pow(2, -23) && rows[1] === 1 && rows[2] === 2)) {
    fail(`浮点：ulp 阶梯应为 [2^-23, 1, 2]，实际 ${JSON.stringify(rows)}`);
  }
  // 2^24 与 2^23 的间距关系决定「+1 是否被吃掉」
  if (encodeFloat32(2 ** 24 + 1) !== encodeFloat32(2 ** 24)) {
    fail('浮点：2^24+1 应被舍入回 2^24');
  }
  if (encodeFloat32(2 ** 23 + 1) === encodeFloat32(2 ** 23)) {
    fail('浮点：2^23+1 不应被吃掉');
  }

  // 图 2 的 16 位与循环节
  const bits = multiplyByTwoBits(0.1, 16);
  if (bits.join('') !== longDivisionOf10th(16).join('')) {
    fail('浮点：长除序列与乘 2 取整不一致');
  }
  for (const start of [1, 5, 9]) {
    if (bits.slice(start, start + 4).join('') !== '0011') {
      fail(`浮点：第 ${start + 1} 位起的循环节应为 0011`);
    }
  }

  // 图 1 的定点格点：1/10 落在 1/16 与 2/16 之间，误差 0.0375 / 0.025
  const steps = 16;
  const lo = Math.floor(0.1 * steps) / steps;
  const hi = Math.ceil(0.1 * steps) / steps;
  if (lo !== 0.0625 || hi !== 0.125) fail('定点：1/10 的相邻格点应为 0.0625 与 0.125');
  if (Math.abs(0.1 - lo - 0.0375) > 1e-12 || Math.abs(hi - 0.1 - 0.025) > 1e-12) {
    fail('定点：1/10 的误差应为 0.0375 与 0.025');
  }
}

// ---------- 离散数学 2.2：容斥条形图 ----------
// 两条大字（42 与 3）都是算出来的，不是画的时候写死的；这里倒回去核对一遍。
if (SET_SURVEY_UNION !== SET_SURVEY.myopic + SET_SURVEY.teeth - SET_SURVEY.both) {
  fail('容斥：并集应等于 34 + 26 − 18');
}
if (SET_SURVEY_NEITHER !== SET_SURVEY.total - SET_SURVEY_UNION) {
  fail('容斥：两项都没有应等于 45 − 42');
}
if (SET_SURVEY_UNION !== 42 || SET_SURVEY_NEITHER !== 3) {
  fail('容斥：讲义里的 42 与 3 必须与数据一致');
}
if (SET_SURVEY_BARS.find((b) => b.key === 'union')?.n !== SET_SURVEY_UNION) {
  fail('容斥图：并集那根条与并集数字不一致');
}
if (SET_SURVEY_MAX !== SET_SURVEY_UNION) {
  fail('容斥图：最长条应是并集那根');
}
for (const bar of SET_SURVEY_BARS) {
  if (bar.n < 0 || bar.n > SET_SURVEY.total) fail(`容斥图：${bar.label} 的数值超出全班人数`);
}

// ---------- 高等数学 8-08：链式法则依赖树的路径数 ----------
{
  if (CHAIN_STRUCTURES.length !== 3) fail('链式结构：应有 3 种骨架');
  const expect = [1, 2, 2];
  CHAIN_STRUCTURE_PATHS.forEach((n, i) => {
    const s = CHAIN_STRUCTURES[i];
    if (n !== expect[i]) {
      fail(`链式结构 ${s.name}：通到 ${s.target} 应有 ${expect[i]} 条路，countChainPaths 得 ${n}`);
    }
    if (countChainPaths(s.edges, 'z', s.target) !== n) {
      fail(`链式结构 ${s.name}：图上的路径数与 countChainPaths 不一致`);
    }
  });
  if (CHAIN_TWO_PATHS.length !== 2) fail('链式路径图：应正好两条路');
  CHAIN_TWO_PATHS.forEach((p) => {
    if (!p.path.includes(p.via)) fail(`链式路径图：路径 ${p.path} 里没提到 ${p.via}`);
    if (!p.term.includes('∂f/∂' + p.via)) fail(`链式路径图：项 ${p.term} 与经 ${p.via} 的路对不上`);
  });
  // 记号判据图：每一层「输入个数」来自依赖图的出度，不是手写
  if (countChainInputs(CHAIN_STRUCTURES[0].edges, 'z') !== 1) {
    fail('链式记号图：z=u³ 这一层应只有 1 个输入');
  }
  if (countChainInputs(CHAIN_STRUCTURES[0].edges, 'u') !== 2) {
    fail('链式记号图：u=x²+y 这一层应有 2 个输入');
  }
  if (countChainInputs(CHAIN_STRUCTURES[2].edges, 'z') !== 2) {
    fail('链式记号图：z=f(x,y) 这一层应有 2 个输入');
  }
  if (countChainInputs(CHAIN_STRUCTURES[2].edges, 'x') !== 1) {
    fail('链式记号图：x=x(t) 这一层应有 1 个输入');
  }
}

// ---------- 高等数学 8-09：隐函数求导的圆上点 ----------
{
  const d = IMPLICIT_CIRCLE_DEMO;
  if (Math.abs(d.x * d.x + d.y * d.y - 1) > 1e-12) fail('隐函数圆：示例点不在单位圆上');
  if (Math.abs(implicitCircleSlope(d.x, d.y) - d.slope) > 1e-12) {
    fail('隐函数圆：切线斜率应等于 −x/y');
  }
  if (Math.abs(d.slope + 3 / 4) > 1e-12) fail('隐函数圆：示例斜率应为 −3/4');
}

// ---------- 第 1 章 03–08：新静态图里算出来的数 ----------
{
  if (firstN((n) => 1 / n, 0, 0.1) !== 10) fail('数列带子：1/n 在 ε=0.1 下的 N 应为 10');
  if (Math.abs(deltaFor('linear', 0.1) - 0.05) > 1e-12) fail('ε-δ 带子：2x+1 的 δ 应为 ε/2=0.05');
  let a = 1;
  let b = 2;
  const f = (t) => t ** 3 - t - 1;
  for (let i = 0; i < 4; i += 1) {
    const st = bisectionStep(f, a, b);
    a = st.a;
    b = st.b;
  }
  if (a !== 1.3125 || b !== 1.375) fail(`二分区间：4 步后应为 [1.3125, 1.375]，得 [${a}, ${b}]`);
}

// ---------- 高数第 2 章 2.1：差商 → 导数 ----------
{
  if (H_SAMPLE.length !== 4) fail('2.1 割线图：h 样本应为 4 个');
  const expected = [3, 2.5, 2.1, 2.01];
  H_SAMPLE.forEach((h, i) => {
    if (Math.abs(H_SAMPLE_VALUES[i] - expected[i]) > 1e-12) {
      fail(`2.1 割线图：h=${h} 的差商应为 ${expected[i]}，得 ${H_SAMPLE_VALUES[i]}`);
    }
    if (Math.abs(secantSlopeSquare(1, h) - (2 + h)) > 1e-12) {
      fail(`2.1 割线图：x0=1 的差商 2+h 与 secantSlopeSquare 不一致（h=${h}）`);
    }
    if (!(secantSlopeSquare(1, h) > derivativeSquare(1))) {
      fail(`2.1 割线图：h>0 时差不该小于切线斜率（h=${h}）`);
    }
  });
  if (derivativeSquare(3) !== 6) fail('2.1：f(x)=x² 的 f′(3) 应为 6');
  if (Math.abs(secantSlopeSquare(3, 0.1) - 6.1) > 1e-12) fail('2.1 定义三步图：h=0.1 的差商应为 6.1');
  if (Math.abs(secantSlopeSquare(3, 0.01) - 6.01) > 1e-12) fail('2.1 定义三步图：h=0.01 的差商应为 6.01');
  if (absLeftQuotient() !== -1 || absRightQuotient() !== 1) {
    fail('2.1：|x| 在 0 的左右差商应为 −1 与 +1');
  }
  if (Math.abs(secantSlopeReciprocal(1, 1e-4) - derivativeReciprocal(1)) > 1e-3) {
    fail('2.1：1/x 在 1 的差商应趋于 −1');
  }
  if (Math.abs(derivativeReciprocal(1) + 1) > 1e-12) fail('2.1：(1/x)′ 在 1 应为 −1');
}

// ---------- Python 第 1 章：// % 与浮点位模式 ----------
{
  if (PY_DIV_CASES.length !== 2) fail('第 1 章：除法图应有 7÷2 与 −7÷2 两行');
  for (const c of PY_DIV_CASES) {
    if (c.q !== pyFloorDiv(c.a, c.b)) fail(`第 1 章：${c.aText}÷${c.b} 的 // 与 pyFloorDiv 不一致`);
    if (c.r !== pyFloorMod(c.a, c.b)) fail(`第 1 章：${c.aText}%${c.b} 与 pyFloorMod 不一致`);
    if (c.a !== c.b * c.q + c.r) {
      fail(`第 1 章：${c.aText} 应满足 a = b*q + r，实际 ${c.b}×${c.q}+${c.r} ≠ ${c.a}`);
    }
  }
  if (PY_DIV_CASES[0].q !== 3 || PY_DIV_CASES[0].r !== 1) fail('第 1 章：7 // 2 应为 3，7 % 2 应为 1');
  if (PY_DIV_CASES[1].q !== -4 || PY_DIV_CASES[1].r !== 1) {
    fail('第 1 章：−7 // 2 应为 −4（向下取整），−7 % 2 应为 1');
  }
  if (PY_DIV_CASES[0].exact !== 3.5 || PY_DIV_CASES[1].exact !== -3.5) {
    fail('第 1 章：7/2 与 −7/2 的精确值应为 3.5 与 −3.5');
  }

  // 0.1 的二进制是 0.0001 1001 1001…：从第 4 位起每 4 位循环 1100
  const bits = tenthBinaryBits(48);
  if (bits.slice(0, 4) !== '0001') fail('第 1 章：0.1 的二进制前 4 位应为 0001');
  if (bits.slice(3, 43) !== '1100'.repeat(10)) {
    fail('第 1 章：0.1 的二进制应从第 4 位起按 1100 循环');
  }

  // IEEE-754 双精度位模式：0.1+0.2 与 0.3 只差最后一位
  if (PY_FLOAT_DEMO.tenthHex !== '3fb999999999999a') fail('第 1 章：0.1 的双精度位模式应为 3fb999999999999a');
  if (PY_FLOAT_DEMO.threeHex !== '3fd3333333333333') fail('第 1 章：0.3 的双精度位模式应为 3fd3333333333333');
  if (PY_FLOAT_DEMO.sumHex !== '3fd3333333333334') {
    fail('第 1 章：0.1+0.2 的双精度位模式应为 3fd3333333333334（比 0.3 大最后一位）');
  }
  if (PY_FLOAT_DEMO.sumEqualsThree) fail('第 1 章：0.1+0.2 不应等于 0.3');
  if (PY_FLOAT_DEMO.sumText !== '0.30000000000000004') fail('第 1 章：0.1+0.2 的打印值应为 0.30000000000000004');
  if (PY_FLOAT_DEMO.gap !== 5.551115123125783e-17) fail('第 1 章：0.1+0.2 与 0.3 的差应为 5.551115123125783e-17');
  if (pyFloatBits(0.1) !== PY_FLOAT_DEMO.tenthHex) fail('第 1 章：pyFloatBits(0.1) 与数据不一致');

  // 优先级图：2 ** 3 ** 2 右结合 = 512；-2 ** 2 = -4；(-2) ** 2 = 4
  if (PY_PRECEDENCE_DEMO.rightAssoc !== 512) fail('第 1 章：2 ** 3 ** 2 应为 512');
  if (PY_PRECEDENCE_DEMO.grouped !== PY_PRECEDENCE_DEMO.rightAssoc) fail('第 1 章：右结合应等于 2 ** (3 ** 2)');
  if (PY_PRECEDENCE_DEMO.negPow !== -4) fail('第 1 章：-2 ** 2 应为 -4');
  if (PY_PRECEDENCE_DEMO.negGrouped !== 4) fail('第 1 章：(-2) ** 2 应为 4');

  // 切片图：hello[1:4] 是 ell，长度 5
  if (PY_STRING_DEMO.picked !== 'ell') fail('第 1 章：hello[1:4] 应为 ell');
  if (PY_STRING_DEMO.length !== 5) fail('第 1 章：hello 的长度应为 5');
  if (PY_STRING_DEMO.stop - PY_STRING_DEMO.start !== PY_STRING_DEMO.picked.length) {
    fail('第 1 章：切片的长度应等于 stop - start');
  }

  // 真值表：假 9 个、真 6 个
  if (PY_TRUTH_CASES.length !== 15) fail('第 1 章：真值图应有 15 个样本');
  if (PY_TRUTH_CASES.filter((c) => !c.truthy).length !== 9) fail('第 1 章：真值图应有 9 个假值');
  if (PY_TRUTH_CASES.filter((c) => c.truthy).length !== 6) fail('第 1 章：真值图应有 6 个真值');
  for (const c of PY_TRUTH_CASES) {
    if (c.truthy !== pyTruthy(c.value)) fail(`第 1 章：真值图 ${c.label} 的 bool 值不一致`);
  }
  if (PY_TRUTH_CASES.find((c) => c.label === "'0'")?.truthy !== true) fail('第 1 章：bool(\'0\') 应为 True');
  if (PY_TRUTH_CASES.find((c) => c.label === 'None')?.truthy !== false) fail('第 1 章：bool(None) 应为 False');

  // 短路图
  if (PY_SHORT_CIRCUIT_DEMO[0].left !== false || PY_SHORT_CIRCUIT_DEMO[0].result !== 'False，不报错') {
    fail('第 1 章：x=0 时左边为假，短路图不该说右式会求值');
  }
  if (PY_SHORT_CIRCUIT_DEMO[1].left !== true || PY_SHORT_CIRCUIT_DEMO[1].x !== 2) {
    fail('第 1 章：x=2 时左边为真，短路图应继续算右边');
  }
}

// ---------- 离散数学 2.3：函数与映射 ----------
{
  const good = analyzeMapping(MAP_GOOD, MAP_DOMAIN, MAP_CODOMAIN);
  if (!good.isFunction) fail('2.3：MAP_GOOD 应当是函数');
  if (good.multi.length !== 0 || good.missing.length !== 0) {
    fail('2.3：MAP_GOOD 不应有漏定义或多值的输入');
  }
  if (good.range.join(',') !== 'a,b,c') fail(`2.3：MAP_GOOD 的值域应为 a,b,c，得 ${good.range.join(',')}`);

  const multi = analyzeMapping(MAP_MULTI, MAP_DOMAIN, MAP_CODOMAIN);
  if (multi.isFunction) fail('2.3：MAP_MULTI 一对多，不应算函数');
  if (multi.multi.join(',') !== '1') fail(`2.3：MAP_MULTI 的多值输入应为 1，得 ${multi.multi.join(',')}`);
  if (multi.missing.length !== 0) fail('2.3：MAP_MULTI 不该有缺像输入');

  const missing = analyzeMapping(MAP_MISSING, MAP_DOMAIN, MAP_CODOMAIN);
  if (missing.isFunction) fail('2.3：MAP_MISSING 漏了 4，不应算函数');
  if (missing.missing.join(',') !== '4') fail(`2.3：MAP_MISSING 的缺像输入应为 4，得 ${missing.missing.join(',')}`);
  if (missing.multi.length !== 0) fail('2.3：MAP_MISSING 不该有多值输入');

  if (imageOf(MAP_GOOD, ['1', '3'], MAP_CODOMAIN).join(',') !== 'a') {
    fail('2.3：f({1,3}) 应为 {a}');
  }
  if (imageOf(MAP_GOOD, MAP_DOMAIN, MAP_CODOMAIN).join(',') !== good.range.join(',')) {
    fail('2.3：f(A) 应等于值域 range');
  }
  if (preimageOf(MAP_GOOD, ['a', 'b'], MAP_DOMAIN).join(',') !== '1,2,3') {
    fail('2.3：f⁻¹({a,b}) 应为 {1,2,3}');
  }
  if (preimageOf(MAP_GOOD, ['d'], MAP_DOMAIN).length !== 0) {
    fail('2.3：f⁻¹({d}) 应为空集');
  }
  const pmap = preimageMap(MAP_GOOD, MAP_DOMAIN, MAP_CODOMAIN);
  if (pmap.get('a')?.join(',') !== '1,3' || pmap.get('b')?.join(',') !== '2') {
    fail('2.3：单元素原像 f⁻¹(a)={1,3}、f⁻¹(b)={2} 不成立');
  }

  // 函数个数 n^m：穷举与公式互相核对
  for (const [m, n] of [[3, 2], [4, 2], [3, 3], [4, 4]]) {
    const all = allFunctions(MAP_DOMAIN.slice(0, m), MAP_CODOMAIN.slice(0, n));
    if (all.length !== countFunctions(m, n)) {
      fail(`2.3：${m}→${n} 个函数应有 ${countFunctions(m, n)} 个，枚举得 ${all.length}`);
    }
    if (!all.every((fn) => analyzeMapping(fn, MAP_DOMAIN.slice(0, m), MAP_CODOMAIN.slice(0, n)).isFunction)) {
      fail(`2.3：${m}→${n} 的枚举里出现了不是函数的关系`);
    }
  }
  if (countFunctions(3, 3) !== 27) fail('2.3：3 元集到 3 元集应有 27 个函数');

  // 复合：g∘f
  const expected = [['1', 'p'], ['2', 'p'], ['3', 'q']];
  if (JSON.stringify(MAP_COMPOSE.composed) !== JSON.stringify(expected)) {
    fail('2.3：复合 g∘f 应为 1↦p, 2↦p, 3↦q');
  }
  for (const [x, y] of MAP_COMPOSE.composed) {
    const mid = MAP_COMPOSE.f.find(([fx]) => fx === x)?.[1];
    const out = MAP_COMPOSE.g.find(([gy]) => gy === mid)?.[1];
    if (y !== out) fail(`2.3：复合在 x=${x} 处不对：g(f(${x})) 应为 ${out}`);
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
