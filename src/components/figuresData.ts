/**
 * 第 1 章图形数据源：所有会画进图里的「算出来的东西」都放这里。
 *
 * 为什么单独放一个纯 TS 文件：
 *   真值表的行数必须等于 2^n（n = 变量个数），这个关系如果靠手写数组维持，
 *   迟早会写错（已经发生过一次：1 个变量的公式被画成 3 行）。
 *   放在这里由代码枚举，供组件渲染、也供 scripts/check-figure-facts.mjs 断言，
 *   两边读同一份数据，图和校验不可能各说各话。
 *
 * 覆盖范围：
 *   - 1.3 三类公式（FORMULA_CLASSES）
 *   - 1.4 三段论的命题化（SYLLOGISM）、论域与谓词枚举（DOMAIN / PREDICATES）
 *   - 1.5 嵌套量词的布尔矩阵（NESTED_SAMPLES 与 quantify）
 *
 * 本文件不得 import 任何 React / CSS / 组件——校验脚本要直接用 Node 加载它。
 */

export type Env = Record<string, boolean>;

export type FormulaSpec = {
  key: string;
  title: string;
  formula: string;
  vars: readonly string[];
  /** 谓词：由公式语义决定真值，绝不在别处硬编码结果 */
  f: (env: Env) => boolean;
};

/** 按教科书顺序枚举全部赋值：第一个变量变化最慢。 */
export function allAssignments(vars: readonly string[]): boolean[][] {
  const n = vars.length;
  const total = 1 << n;
  const out: boolean[][] = [];
  for (let i = 0; i < total; i += 1) {
    const row: boolean[] = [];
    for (let j = 0; j < n; j += 1) {
      row.push(((i >> (n - 1 - j)) & 1) === 0);
    }
    out.push(row);
  }
  return out;
}

/** 一条公式的真值表：第 k 行就是第 k 组赋值算出来的结果。 */
export function truthRows(spec: FormulaSpec): Array<{ values: boolean[]; val: boolean }> {
  return allAssignments(spec.vars).map((values) => {
    const env: Env = {};
    spec.vars.forEach((name, i) => {
      env[name] = values[i];
    });
    return { values, val: spec.f(env) };
  });
}

/** 行数由变量个数推出，任何显示「共几行」的地方都必须用它。 */
export function rowCountOf(spec: FormulaSpec): number {
  return 1 << spec.vars.length;
}

export const FORMULA_CLASSES: FormulaSpec[] = [
  {
    key: 'tautology',
    title: '重言式',
    formula: 'p ∨ ¬p',
    vars: ['p'],
    f: (env) => env.p || !env.p,
  },
  {
    key: 'contradiction',
    title: '矛盾式',
    formula: 'p ∧ ¬p',
    vars: ['p'],
    f: (env) => env.p && !env.p,
  },
  {
    key: 'contingent',
    title: '可满足式',
    formula: 'p ∧ q',
    vars: ['p', 'q'],
    f: (env) => env.p && env.q,
  },
];

/** 图注里那行小字，行数与幂次都从数据算，不手写。 */
export function verdictText(spec: FormulaSpec): string {
  const rows = truthRows(spec);
  const n = spec.vars.length;
  const allTrue = rows.every((r) => r.val);
  const allFalse = rows.every((r) => !r.val);
  const shape = allTrue ? '全为真' : allFalse ? '全为假' : '有真有假';
  return `${rows.length} 行（${n} 个变量 → 2^${n}），${shape}`;
}

/* ==================================================================
 * 1.4 谓词与量词
 * ================================================================== */

/**
 * 三段论的「命题化」版本：(p ∧ q) → r。
 *
 * p：所有人都会死　q：苏格拉底是人　r：苏格拉底会死
 * 命题逻辑看不到 p 里面的「所有」结构，只能当成三个原子命题，
 * 于是它的真值表里必然出现「p 真、q 真、r 假」这一行——
 * 这一行就是「三段论不是命题逻辑的重言式」的机器证据。
 */
export const SYLLOGISM: FormulaSpec = {
  key: 'syllogism',
  title: '三段论的命题化',
  formula: '(p ∧ q) → r',
  vars: ['p', 'q', 'r'],
  f: (env) => !(env.p && env.q) || env.r,
};

/** 三段论真值表里为假的那些行（供图里高亮）。 */
export function falsifyingRows(spec: FormulaSpec): number[] {
  return truthRows(spec)
    .map((r, i) => (r.val ? -1 : i))
    .filter((i) => i >= 0);
}

/** 图注用：行数与「几行是假」都由数据算。 */
export function falsifyingText(spec: FormulaSpec): string {
  const rows = truthRows(spec);
  const bad = falsifyingRows(spec).length;
  return `${rows.length} 行（${spec.vars.length} 个变量 → 2^${spec.vars.length}），其中 ${bad} 行为假`;
}

/* ---------- 论域与谓词 ---------- */

function isPrime(n: number): boolean {
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i += 1) {
    if (n % i === 0) return false;
  }
  return true;
}

export type Predicate = {
  /** 变量名，用于实验台路由 */
  key: string;
  /** 显示名。SVG 里一律用 Unicode，不塞 LaTeX */
  label: string;
  /** x 是自然数，方便在论域上直接算 */
  f: (x: number) => boolean;
};

/** 演示用的论域：1 到 6。有限论域才能把 ∀ / ∃ 展开成 ∧ / ∨。 */
export const DOMAIN: readonly number[] = [1, 2, 3, 4, 5, 6];

export const PREDICATES: readonly Predicate[] = [
  { key: 'even', label: 'x 是偶数', f: (x) => x % 2 === 0 },
  { key: 'gt3', label: 'x > 3', f: (x) => x > 3 },
  { key: 'prime', label: 'x 是素数', f: isPrime },
  // 两个极端例子：在这个论域上恒真 / 恒假，用来演示 ∀ 真、∃ 假
  { key: 'pos', label: 'x > 0', f: (x) => x > 0 },
  { key: 'gt6', label: 'x > 6', f: (x) => x > 6 },
];

/** 论域里满足谓词的元素（∃ 的见证候选）。 */
export function satisfying(pred: Predicate, domain: readonly number[] = DOMAIN): number[] {
  return domain.filter((x) => pred.f(x));
}

/** 论域里不满足谓词的元素（∀ 的反例候选）。 */
export function falsifying(pred: Predicate, domain: readonly number[] = DOMAIN): number[] {
  return domain.filter((x) => !pred.f(x));
}

/** ∀x P(x) */
export function holdsForAll(pred: Predicate, domain: readonly number[] = DOMAIN): boolean {
  return domain.every((x) => pred.f(x));
}

/** ∃x P(x) */
export function holdsForSome(pred: Predicate, domain: readonly number[] = DOMAIN): boolean {
  return domain.some((x) => pred.f(x));
}

/** 有限论域上的展开式：∀ 是大合取。它必须与 holdsForAll 逐个元素吻合。 */
export function expandForAll(pred: Predicate, domain: readonly number[] = DOMAIN): boolean {
  return domain.map((x) => pred.f(x)).reduce((acc, v) => acc && v, true);
}

/** 有限论域上的展开式：∃ 是大析取。 */
export function expandForSome(pred: Predicate, domain: readonly number[] = DOMAIN): boolean {
  return domain.map((x) => pred.f(x)).reduce((acc, v) => acc || v, false);
}

/* ---------- 「所有」配 →、「存在」配 ∧ 的对照 ---------- */

export type Person = {
  key: string;
  name: string;
  /** S(x)：是学生 */
  student: boolean;
  /** C(x)：学过微积分 */
  calculus: boolean;
};

/**
 * 演示用的小论域：两个学生 + 一块石碑。
 * 石碑存在的意义：它让「∃x(S(x) → C(x))」永远为真——
 * 因为「石头是学生」为假，整句蕴含自动为真。这正是「存在配 →」错在哪。
 */
export const PEOPLE: readonly Person[] = [
  { key: 'socrates', name: '苏格拉底', student: true, calculus: true },
  { key: 'plato', name: '柏拉图', student: true, calculus: false },
  { key: 'stone', name: '石碑', student: false, calculus: false },
];

export const allStudentsTookCalculus = (): boolean =>
  PEOPLE.every((p) => !p.student || p.calculus);

export const someStudentTookCalculus = (): boolean =>
  PEOPLE.some((p) => p.student && p.calculus);

/** 错误的写法：把 ∧ 换成 →，看结果被谁「蒙对」了。 */
export const wrongExistsWithImplication = (): boolean =>
  PEOPLE.some((p) => !p.student || p.calculus);

/** 谁让错误的那个式子为真——图里要点名。 */
export const wrongExistsWitnesses = (): string[] =>
  PEOPLE.filter((p) => !p.student || p.calculus).map((p) => p.name);

/* ---------- 展开图用的小论域 ---------- */

/** 1.4 图 3 的论域：a 真、b 假、c 真。值写在这里，展式结果由 reduce 算出。 */
export const EXPAND_DEMO: readonly { name: string; val: boolean }[] = [
  { name: 'a', val: true },
  { name: 'b', val: false },
  { name: 'c', val: true },
];

export const EXPAND_DEMO_AND = EXPAND_DEMO.reduce((acc, e) => acc && e.val, true);
export const EXPAND_DEMO_OR = EXPAND_DEMO.reduce((acc, e) => acc || e.val, false);

/* ==================================================================
 * 1.5 嵌套量词
 * ================================================================== */

/**
 * 布尔矩阵：rows[x][y] 表示 P(x, y)。
 * 下标含义固定——第一个量词管行（x），第二个管列（y）。
 */
export type BoolMatrix = readonly (readonly boolean[])[];

export type QuantifierVerdict = {
  /** ∀x∀y P：全矩阵皆真 */
  forAllForAll: boolean;
  /** ∃x∀y P：存在某一行全真 */
  existsRowForAll: boolean;
  /** ∀x∃y P：每一行都至少有一个真 */
  forAllExists: boolean;
  /** ∃y∀x P：存在某一列全真 */
  existsColForAll: boolean;
  /** ∃x∃y P：至少一格真 */
  existsExists: boolean;
};

export function columns(m: BoolMatrix): boolean[][] {
  if (m.length === 0) return [];
  return m[0].map((_, j) => m.map((row) => row[j]));
}

export function quantify(m: BoolMatrix): QuantifierVerdict {
  const cols = columns(m);
  return {
    forAllForAll: m.every((row) => row.every((v) => v)),
    existsRowForAll: m.some((row) => row.every((v) => v)),
    forAllExists: m.every((row) => row.some((v) => v)),
    existsColForAll: cols.some((col) => col.every((v) => v)),
    existsExists: m.some((row) => row.some((v) => v)),
  };
}

/** 矩阵大小：方形才算干净，图里画格子也才对得齐。 */
export function matrixSize(m: BoolMatrix): { rows: number; cols: number } {
  return { rows: m.length, cols: m.length === 0 ? 0 : m[0].length };
}

export type NestedSample = {
  key: string;
  title: string;
  caption: string;
  rows: BoolMatrix;
};

/** 三个典型矩阵：分别让 ∀x∃y 真 / ∃y∀x 真 / ∀x∃y 假。 */
export const NESTED_SAMPLES: readonly NestedSample[] = [
  {
    key: 'diagonal',
    title: '每行都有真，却没有一列全真',
    caption: '∀x∃y 成立，∃y∀x 不成立：每个 x 都有自己的 y，但找不到一个 y 能伺候所有 x。',
    rows: [
      [true, false, false, false],
      [false, true, false, false],
      [false, false, true, false],
      [false, false, false, true],
    ],
  },
  {
    key: 'fullColumn',
    title: '有一整列全真',
    caption: '∃y∀x 成立，于是 ∀x∃y 也自动成立：同一个 y 对所有 x 都管用。',
    rows: [
      [true, false, false, false],
      [true, true, false, false],
      [true, false, true, false],
      [true, false, false, true],
    ],
  },
  {
    key: 'blocked',
    title: '有一整行全是假',
    caption: '那一行对应的 x 一个 y 都配不上，∀x∃y 立刻失败。',
    rows: [
      [true, false, false, false],
      [false, false, false, false],
      [false, true, false, false],
      [false, false, true, false],
    ],
  },
];

/** 图注 / 图内标签用：把四个量词的判定拼成一行短句。 */
export function verdictLine(m: BoolMatrix): string {
  const v = quantify(m);
  const mark = (b: boolean) => (b ? '真' : '假');
  return (
    `∀x∀y ${mark(v.forAllForAll)} · ∃x∀y ${mark(v.existsRowForAll)} · ` +
    `∃y∀x ${mark(v.existsColForAll)} · ∀x∃y ${mark(v.forAllExists)} · ∃x∃y ${mark(v.existsExists)}`
  );
}


/* ==================================================================
 * 1.6 推理规则
 * ================================================================== */

export type InferenceRule = {
  key: string;
  /** 中文名 */
  name: string;
  /** 拉丁/英文名，方便查英文教材 */
  latin: string;
  premises: readonly string[];
  conclusion: string;
  vars: readonly string[];
  /** 前提的真值谓词；与 premises 一一对应 */
  premiseFns: ReadonlyArray<(e: Env) => boolean>;
  conclusionFn: (e: Env) => boolean;
  /** true = 有效推理（前提全真必推出结论真）；false = 谬误（存在反例） */
  valid: boolean;
  note: string;
};

/**
 * 九条有效推理 + 两条典型谬误。
 * 有效性不靠人记：`counterexamples()` 会把全部赋值穷举一遍，
 * 有效规则应当一行反例都没有，谬误必须至少有一行。
 */
export const INFERENCE_RULES: readonly InferenceRule[] = [
  {
    key: 'mp',
    name: '肯定前件',
    latin: 'Modus ponens',
    premises: ['p', 'p → q'],
    conclusion: 'q',
    vars: ['p', 'q'],
    premiseFns: [(e) => e.p, (e) => !e.p || e.q],
    conclusionFn: (e) => e.q,
    valid: true,
    note: '最常见的一条：已知条件成立，又已知「条件蕴含结论」，就能拿到结论。',
  },
  {
    key: 'mt',
    name: '否定后件',
    latin: 'Modus tollens',
    premises: ['¬q', 'p → q'],
    conclusion: '¬p',
    vars: ['p', 'q'],
    premiseFns: [(e) => !e.q, (e) => !e.p || e.q],
    conclusionFn: (e) => !e.p,
    valid: true,
    note: '结论不成立，就说明条件也不成立——这是逆否的另一副面孔。',
  },
  {
    key: 'hs',
    name: '假言三段论',
    latin: 'Hypothetical syllogism',
    premises: ['p → q', 'q → r'],
    conclusion: 'p → r',
    vars: ['p', 'q', 'r'],
    premiseFns: [(e) => !e.p || e.q, (e) => !e.q || e.r],
    conclusionFn: (e) => !e.p || e.r,
    valid: true,
    note: '蕴含可以首尾相接，这正是后面「链式推导」能成立的原因。',
  },
  {
    key: 'ds',
    name: '析取三段论',
    latin: 'Disjunctive syllogism',
    premises: ['p ∨ q', '¬p'],
    conclusion: 'q',
    vars: ['p', 'q'],
    premiseFns: [(e) => e.p || e.q, (e) => !e.p],
    conclusionFn: (e) => e.q,
    valid: true,
    note: '两个里头必有一个，排掉一个，剩下的那个就成立。',
  },
  {
    key: 'add',
    name: '附加律',
    latin: 'Addition',
    premises: ['p'],
    conclusion: 'p ∨ q',
    vars: ['p', 'q'],
    premiseFns: [(e) => e.p],
    conclusionFn: (e) => e.p || e.q,
    valid: true,
    note: '析取只要一边真就算真，所以可以从 p 推出 p ∨ q，哪怕 q 是假的。',
  },
  {
    key: 'simp',
    name: '化简律',
    latin: 'Simplification',
    premises: ['p ∧ q'],
    conclusion: 'p',
    vars: ['p', 'q'],
    premiseFns: [(e) => e.p && e.q],
    conclusionFn: (e) => e.p,
    valid: true,
    note: '合取成立，两边各取其一都成立。',
  },
  {
    key: 'conj',
    name: '合取律',
    latin: 'Conjunction',
    premises: ['p', 'q'],
    conclusion: 'p ∧ q',
    vars: ['p', 'q'],
    premiseFns: [(e) => e.p, (e) => e.q],
    conclusionFn: (e) => e.p && e.q,
    valid: true,
    note: '两条都拿到了，就可以把它们打包成一条。',
  },
  {
    key: 'cd',
    name: '构造性二难',
    latin: 'Constructive dilemma',
    premises: ['p → q', 'r → s', 'p ∨ r'],
    conclusion: 'q ∨ s',
    vars: ['p', 'q', 'r', 's'],
    premiseFns: [(e) => !e.p || e.q, (e) => !e.r || e.s, (e) => e.p || e.r],
    conclusionFn: (e) => e.q || e.s,
    valid: true,
    note: '两条路各有一个后果，且至少走一条路，那么至少有一个后果成立。',
  },
  {
    key: 'res',
    name: '消解律',
    latin: 'Resolution',
    premises: ['p ∨ q', '¬p ∨ r'],
    conclusion: 'q ∨ r',
    vars: ['p', 'q', 'r'],
    premiseFns: [(e) => e.p || e.q, (e) => !e.p || e.r],
    conclusionFn: (e) => e.q || e.r,
    valid: true,
    note: '两句话里 p 一正一反，可以把它「消掉」，剩下的拼起来。这是自动定理证明器的核心一步。',
  },
  {
    key: 'ac',
    name: '肯定后件（谬误）',
    latin: 'Affirming the consequent',
    premises: ['q', 'p → q'],
    conclusion: 'p',
    vars: ['p', 'q'],
    premiseFns: [(e) => e.q, (e) => !e.p || e.q],
    conclusionFn: (e) => e.p,
    valid: false,
    note: '「放假 ⇒ 不上课」加上「今天不上课」，推不出「今天放假」——寒暑假也不上课。',
  },
  {
    key: 'da',
    name: '否定前件（谬误）',
    latin: 'Denying the antecedent',
    premises: ['¬p', 'p → q'],
    conclusion: '¬q',
    vars: ['p', 'q'],
    premiseFns: [(e) => !e.p, (e) => !e.p || e.q],
    conclusionFn: (e) => !e.q,
    valid: false,
    note: '前提不成立时整句蕴含已经为真，它什么都没说，自然推不出结论的否定。',
  },
];

/** 让结论为假、前提全真的那些行（有效规则应当为空）。 */
export function counterexamples(rule: InferenceRule): boolean[][] {
  return allAssignments(rule.vars).filter((values) => {
    const env: Env = {};
    rule.vars.forEach((name, i) => {
      env[name] = values[i];
    });
    return rule.premiseFns.every((f) => f(env)) && !rule.conclusionFn(env);
  });
}

/** 图注用：有效 → 「N 行赋值，无一行反例」；谬误 → 「第 k 行是反例」。 */
export function ruleVerdictText(rule: InferenceRule): string {
  const total = 1 << rule.vars.length;
  const bad = counterexamples(rule);
  if (rule.valid) {
    return `${total} 行赋值全部检查，无一行「前提全真而结论为假」`;
  }
  const idx = allAssignments(rule.vars).findIndex((values) => {
    const env: Env = {};
    rule.vars.forEach((name, i) => {
      env[name] = values[i];
    });
    return rule.premiseFns.every((f) => f(env)) && !rule.conclusionFn(env);
  });
  return `${total} 行赋值里有 ${bad.length} 行是反例，第 ${idx + 1} 行即可推翻`;
}

/** 卡片用的短判定：两行，宽度受控（长句在 SVG 里不会自动换行）。 */
export function ruleShortLines(rule: InferenceRule): [string, string] {
  const total = 1 << rule.vars.length;
  const bad = counterexamples(rule);
  if (rule.valid) return [`${total} 行赋值全查完`, '无反例'];
  const idx = allAssignments(rule.vars).findIndex((values) => {
    const env: Env = {};
    rule.vars.forEach((name, i) => {
      env[name] = values[i];
    });
    return rule.premiseFns.every((f) => f(env)) && !rule.conclusionFn(env);
  });
  return [`${total} 行里有 ${bad.length} 行反例`, `第 ${idx + 1} 行即可推翻`];
}

/* ---------- 量词的推理规则 ---------- */

export type QuantRule = {
  key: string;
  from: string;
  to: string;
  name: string;
  /** 关键条件，图里高亮 */
  guard: string;
  note: string;
};

export const QUANTIFIER_RULES: readonly QuantRule[] = [
  {
    key: 'ui',
    from: '∀x P(x)',
    to: 'P(c)',
    name: '全称实例化',
    guard: 'c 可以是论域里任意一个元素',
    note: '全称说了「每一个」，所以随便挑一个都成立——这是最安全的规则。',
  },
  {
    key: 'ug',
    from: 'P(c)（c 任意）',
    to: '∀x P(x)',
    name: '全称泛化',
    guard: 'c 必须是任意的，不能带任何额外假设',
    note: '要证「对所有」，就得让 c 保持「随便谁」的身份；一旦偷偷加了大前提就失效。',
  },
  {
    key: 'ei',
    from: '∃x P(x)',
    to: 'P(c)',
    name: '存在实例化',
    guard: 'c 必须是全新的名字，之前没出现过',
    note: '「存在一个」只保证有一个，不许假定它就是之前的某个特定元素。',
  },
  {
    key: 'eg',
    from: 'P(c)',
    to: '∃x P(x)',
    name: '存在泛化',
    guard: '找到谁就用谁，不需要新名',
    note: '有一个见证就够了，所以这条最省事——也正因为省事，它最容易掩盖漏洞。',
  },
];

/* ==================================================================
 * 1.7 证明导论
 * ================================================================== */

export type ProofPart = {
  key: string;
  name: string;
  role: string;
  note: string;
};

/** 定理家族：角色不同，地位也不同。 */
export const THEOREM_PARTS: readonly ProofPart[] = [
  { key: 'axiom', name: '公理', role: '不加证明就接受', note: '整套理论的起点，例如实数完备性。' },
  { key: 'lemma', name: '引理', role: '为证大结论而先证的小结论', note: '名字小，作用不小；很多引理后来比主定理还有名。' },
  { key: 'theorem', name: '定理', role: '要证明的重要命题', note: '通常一句陈述加一段证明，是正文的主角。' },
  { key: 'corollary', name: '推论', role: '由定理直接得到', note: '几乎不用再证，顺着定理推一步就行。' },
  { key: 'conjecture', name: '猜想', role: '尚未证明也未被推翻', note: '有大量证据但还没有证明，例如哥德巴赫猜想。' },
];

/** 三种基本证明法的路径：谁做起点、走哪条路、终点是什么。 */
export type ProofRoute = {
  key: string;
  name: string;
  assume: string;
  derive: string;
  goal: string;
  note: string;
};

export const PROOF_ROUTES: readonly ProofRoute[] = [
  {
    key: 'direct',
    name: '直接证明',
    assume: '假设 p 成立',
    derive: '用定义与已知定理往下推',
    goal: '推得 q 成立',
    note: '最自然也最优先的做法：从条件出发，一步步走到结论。',
  },
  {
    key: 'contra',
    name: '逆否证明（反证的前身）',
    assume: '假设 ¬q 成立',
    derive: '推出 ¬p',
    goal: '这等于证明了 p → q',
    note: '只用了逆否等价，没有引入矛盾——比归谬更「干净」。',
  },
  {
    key: 'contraD',
    name: '归谬法',
    assume: '假设 p 且 ¬q 同时成立',
    derive: '推出一个矛盾（r ∧ ¬r）',
    goal: '于是 p → q 成立',
    note: '和逆否不同：它假设的是「前提真而结论假」，推出来的矛盾可以是任何东西。',
  },
];

/** 直接证明的样板链：n 为奇数 ⇒ n² 为奇数。 */
export const ODD_PROOF_STEPS: readonly { step: string; reason: string }[] = [
  { step: '设 n 是奇数', reason: '证明的起点（假设前件）' },
  { step: '存在整数 k 使 n = 2k + 1', reason: '奇数的定义' },
  { step: 'n² = (2k + 1)² = 4k² + 4k + 1', reason: '展开平方' },
  { step: '4k² + 4k + 1 = 2(2k² + 2k) + 1', reason: '提出公因子 2' },
  { step: '2k² + 2k 是整数', reason: '整数对加法乘法封闭' },
  { step: '所以 n² 也是奇数', reason: '回到奇数的定义' },
];

/* ==================================================================
 * 1.8 证明的方法和策略
 * ================================================================== */

export type Strategy = {
  key: string;
  name: string;
  /** 什么时候该用它 */
  when: string;
  /** 一句话配方 */
  recipe: string;
};

export const STRATEGIES: readonly Strategy[] = [
  {
    key: 'direct',
    name: '直接证明',
    when: '前提和结论之间有清楚的代数或定义通道',
    recipe: '假设 p → 改写 → 用已知结论 → 得到 q',
  },
  {
    key: 'contra',
    name: '逆否证明',
    when: '结论是否定的，或「不是……就……不……」读起来更顺',
    recipe: '改证 ¬q → ¬p',
  },
  {
    key: 'contradiction',
    name: '归谬法',
    when: '结论是「不存在」「无理数」「无限多」这类否定性断言',
    recipe: '假设结论不成立 → 推出矛盾',
  },
  {
    key: 'cases',
    name: '分情形证明',
    when: '定义本身按情形分裂（正负、奇偶、大小关系）',
    recipe: '把论域切成覆盖全部、互不重叠的几块，逐块证',
  },
  {
    key: 'exhaustive',
    name: '穷举证明',
    when: '论域有限且很小',
    recipe: '一个一个验完',
  },
  {
    key: 'constructive',
    name: '构造性存在证明',
    when: '结论是「存在一个 x 使 P(x)」且能给出 x',
    recipe: '直接把 x 造出来，验证它满足 P',
  },
  {
    key: 'nonconstructive',
    name: '非构造性存在证明',
    when: '知道一定有，但说不出具体是哪个',
    recipe: '用排中律或计数/极限论证断言存在性',
  },
  {
    key: 'counterexample',
    name: '反例证伪',
    when: '命题是全称句，且你怀疑它不对',
    recipe: '只找一个反例，全称句立刻倒',
  },
];

export type StrategyCase = {
  key: string;
  claim: string;
  answer: string;
  why: string;
};

/** 策略选择实验台用的题库：声明 + 标准答案 + 理由。 */
export const STRATEGY_CASES: readonly StrategyCase[] = [
  {
    key: 'sqrt2',
    claim: '√2 不是有理数',
    answer: 'contradiction',
    why: '结论是否定性的（「不是有理数」），没有可用的正向结构；假设它是有理数 p/q 并推出矛盾最直接。',
  },
  {
    key: 'odd-square',
    claim: '若 n 是奇数，则 n² 是奇数',
    answer: 'direct',
    why: '「奇数」有现成的代数形式 n = 2k+1，代进去算一步就到，不需要绕。',
  },
  {
    key: 'three-n',
    claim: '若 3n + 2 是奇数，则 n 是奇数',
    answer: 'contra',
    why: '条件里那个 3n+2 不好直接拆；反过来设 n 是偶数，3n+2 立刻变成偶数，一步到位。',
  },
  {
    key: 'n3-n',
    claim: '对所有整数 n，n³ − n 能被 6 整除',
    answer: 'cases',
    why: '6 = 2 × 3，整除性按模 2 与模 3 分裂，分情形（n 的奇偶 / n 模 3 的余数）逐块验证最清楚。',
  },
  {
    key: 'small-domain',
    claim: '对所有小于 4 的正整数 n，n² − n 是偶数',
    answer: 'exhaustive',
    why: '论域只有 1、2、3 三个元素，逐个算一遍就完了，没必要上技巧。',
  },
  {
    key: 'two-parity',
    claim: '存在整数 n，使 n² = n + 2',
    answer: 'constructive',
    why: '能直接把 n = 2 造出来（4 = 2 + 2），构造性证明最省事。',
  },
  {
    key: 'inf-prime',
    claim: '素数有无穷多个',
    answer: 'contradiction',
    why: '结论是「无限多」，没有具体对象可构造；假设只有有限个并造出新的素数来制造矛盾是经典做法。',
  },
  {
    key: 'all-primes-odd',
    claim: '所有素数都是奇数',
    answer: 'counterexample',
    why: '这是个假全称句：2 是素数但是偶数，一个反例就推翻了。',
  },
];

/* ==================================================================
 * Python 编程 · 第 2 章 列表
 *
 * 列表图的共同原则：索引、切片结果、操作后的列表全部由这里的函数算出来，
 * 图上不出现手打的索引数字，check-figure-facts.mjs 断言的就是同一份数据。
 * ================================================================== */

/** 讲义里贯穿使用的示例列表。 */
export const LIST_SAMPLE: readonly string[] = ['A', 'B', 'C', 'D', 'E'];

export type IndexPair = {
  /** 非负下标 0..n-1 */
  index: number;
  /** 负下标 -n..-1 */
  negative: number;
  value: string;
};

/** 同一个元素的两个下标写法：a[i] 与 a[i-n] 指向同一个坑。 */
export function indexPairs(items: readonly string[]): IndexPair[] {
  return items.map((value, index) => ({
    index,
    negative: index - items.length,
    value,
  }));
}

export type SliceSpec = {
  start?: number;
  stop?: number;
  step?: number;
};

/**
 * 与 Python 切片语义一致地算出下标序列：
 *   - 缺省 start/stop 随步长方向变化；
 *   - 负下标先加长度；
 *   - 越界一律夹到边界，不报错；
 *   - step = 0 才报错（Python: ValueError）。
 */
export function sliceIndices(len: number, spec: SliceSpec = {}): number[] {
  const step = spec.step ?? 1;
  if (step === 0) throw new Error('步长不能为 0');
  const out: number[] = [];
  if (step > 0) {
    const norm = (v: number) => (v < 0 ? v + len : v);
    const start = Math.max(0, Math.min(len, spec.start === undefined ? 0 : norm(spec.start)));
    const stop = Math.max(0, Math.min(len, spec.stop === undefined ? len : norm(spec.stop)));
    for (let i = start; i < stop; i += step) out.push(i);
    return out;
  }
  const norm = (v: number) => (v < 0 ? v + len : v);
  const start = Math.max(-1, Math.min(len - 1, spec.start === undefined ? len - 1 : norm(spec.start)));
  const stop = Math.max(-1, Math.min(len - 1, spec.stop === undefined ? -1 : norm(spec.stop)));
  for (let i = start; i > stop; i += step) out.push(i);
  return out;
}

export function sliceValue<T>(items: readonly T[], spec: SliceSpec = {}): T[] {
  return sliceIndices(items.length, spec).map((i) => items[i]);
}

export type ListOpResult = {
  next: string[];
  /** 这一步「返回」了什么（None 也要写出来，这是常见误解） */
  result: string;
  note: string;
};

export type ListOp = {
  key: string;
  code: string;
  desc: string;
  apply: (items: readonly string[]) => ListOpResult;
};

const pyRepr = (items: readonly string[]) => `[${items.map((v) => `'${v}'`).join(', ')}]`;

/** 列表方法的语义沙盘：append / insert / pop / remove / sort。 */
export const LIST_OPS: readonly ListOp[] = [
  {
    key: 'append',
    code: "a.append('F')",
    desc: '在末尾加一个元素',
    apply: (items) => ({
      next: [...items, 'F'],
      result: 'None',
      note: 'append 原地修改列表，返回 None——所以 b = a.append(x) 会把 b 变成 None。',
    }),
  },
  {
    key: 'insert',
    code: "a.insert(1, 'X')",
    desc: '在下标 1 的位置插入，原来自 1 起的元素整体后移',
    apply: (items) => {
      const next = [...items];
      next.splice(Math.min(1, next.length), 0, 'X');
      return {
        next,
        result: 'None',
        note: 'insert(i, x) 插在「原下标 i 的元素之前」；i 越界则加在两端。长度加 1，后面的元素下标全部 +1。',
      };
    },
  },
  {
    key: 'pop',
    code: 'a.pop()',
    desc: '弹出末尾元素',
    apply: (items) => {
      if (items.length === 0) {
        return {next: [], result: 'IndexError', note: '空列表再 pop() 会抛 IndexError。'};
      }
      const next = [...items];
      const last = next.pop() as string;
      return {next, result: `'${last}'`, note: 'pop() 既删又返回；末尾弹出不需要移动任何元素。'};
    },
  },
  {
    key: 'pop2',
    code: 'a.pop(2)',
    desc: '弹出下标 2 的元素',
    apply: (items) => {
      if (items.length <= 2) {
        return {next: [...items], result: 'IndexError', note: '下标超出范围会抛 IndexError。'};
      }
      const next = [...items];
      const [gone] = next.splice(2, 1);
      return {
        next,
        result: `'${gone}'`,
        note: '中间弹出后，后面的元素整体前移一位：原下标 3 的元素变成 2。',
      };
    },
  },
  {
    key: 'remove',
    code: "a.remove('C')",
    desc: '按值删掉第一个 C',
    apply: (items) => {
      const at = items.indexOf('C');
      if (at < 0) {
        return {next: [...items], result: 'ValueError', note: 'remove 找不到这个值会抛 ValueError。'};
      }
      const next = [...items];
      next.splice(at, 1);
      return {
        next,
        result: 'None',
        note: `按值删除只删第一个（下标 ${at}），后面的元素前移；返回 None，不是被删的值。`,
      };
    },
  },
  {
    key: 'sort',
    code: 'a.sort(reverse=True)',
    desc: '原地按降序排',
    apply: (items) => ({
      next: [...items].sort((p, q) => (p < q ? 1 : p > q ? -1 : 0)),
      result: 'None',
      note: 'sort 原地排序、返回 None；要拿新列表用 sorted(a)——两者别混。',
    }),
  },
];

/** 图 4 用：别名与副本的区别。 */
export const LIST_ALIAS = {
  base: LIST_SAMPLE,
  /** b = a 时，b 与 a 是同一个对象 */
  aliasBefore: LIST_SAMPLE,
  aliasAfter: ['Z', ...LIST_SAMPLE.slice(1)],
  /** b = a[:] 时，各改各的 */
  copyBefore: LIST_SAMPLE,
  copyBAfter: ['Z', ...LIST_SAMPLE.slice(1)],
  copyAAfter: LIST_SAMPLE,
} as const;

/* ==================================================================
 * Python 编程 · 第 2 章 字典与集合
 *
 * 与列表那一节同一套原则：键值对、去重结果、交并差全部由这里的函数算出来，
 * 图上不手打，check-figure-facts.mjs 断言的就是同一份数据。
 * ================================================================== */

/** 字典的存储形态：一串保序的 (键, 值) 对。键是字符串，值是数字，像一份小账本。 */
export type DictPairs = ReadonlyArray<readonly [string, number]>;

/** 讲义里贯穿使用的示例字典。 */
export const DICT_SAMPLE: DictPairs = [
  ['apple', 3],
  ['banana', 5],
  ['cherry', 2],
  ['date', 7],
];

export type DictEntry = {key: string; value: number};

/** 把键值对摊成可渲染的条目，顺序与字典的插入序一致。 */
export function dictEntries(pairs: DictPairs): DictEntry[] {
  return pairs.map(([key, value]) => ({key, value}));
}

/** 字典的字面量写法，用于图注与实验台读数。 */
export function dictLiteral(pairs: DictPairs): string {
  return `{${pairs.map(([key, value]) => `'${key}': ${value}`).join(', ')}}`;
}

/** 按键取值；找不到返回 undefined（对应 Python 里抛 KeyError 的情形）。 */
export function dictPick(pairs: DictPairs, key: string): number | undefined {
  const hit = pairs.find((pair) => pair[0] === key);
  return hit ? hit[1] : undefined;
}

/** 按键写入：键已存在只换值，不存在才新增一项。 */
export function dictPut(pairs: DictPairs, key: string, value: number): DictPairs {
  const exists = pairs.some((pair) => pair[0] === key);
  if (!exists) return [...pairs, [key, value] as const];
  return pairs.map((pair) => (pair[0] === key ? ([key, value] as const) : pair));
}

/** 按键删除。 */
export function dictDrop(pairs: DictPairs, key: string): DictPairs {
  return pairs.filter((pair) => pair[0] !== key);
}

export type DictOpResult = {
  next: DictPairs;
  /** 这一步「返回」了什么（None、被删的值、默认值都要写出来） */
  result: string;
  note: string;
};

export type DictOp = {
  key: string;
  code: string;
  desc: string;
  apply: (pairs: DictPairs) => DictOpResult;
};

/** 字典操作的语义沙盘：赋值 / 新增 / pop / get / del。 */
export const DICT_OPS: readonly DictOp[] = [
  {
    key: 'set',
    code: "d['apple'] = 9",
    desc: '给已有的键换值',
    apply: (pairs) => ({
      next: dictPut(pairs, 'apple', 9),
      result: 'None',
      note: '键已存在时只替换值，键的个数不变，其它键一律不动。赋值语句本身没有返回值。',
    }),
  },
  {
    key: 'new',
    code: "d['elderberry'] = 1",
    desc: '给新键赋值（新增一项）',
    apply: (pairs) => ({
      next: dictPut(pairs, 'elderberry', 1),
      result: 'None',
      note: '键不存在时这条语句等于新增一项，长度加 1。同一条语句既能改也能加，靠键是否存在来分。',
    }),
  },
  {
    key: 'pop',
    code: "d.pop('cherry')",
    desc: '按键删掉，并把它的值返回',
    apply: (pairs) => {
      const value = dictPick(pairs, 'cherry');
      if (value === undefined) {
        return {
          next: pairs,
          result: 'KeyError',
          note: 'pop 找不到这个键会抛 KeyError，不会返回默认值；想安全删除就写 d.pop("k", 默认)。',
        };
      }
      return {
        next: dictDrop(pairs, 'cherry'),
        result: String(value),
        note: 'pop 既删又返回被删的值，可以当「取出并移除」用。',
      };
    },
  },
  {
    key: 'get',
    code: "d.get('grape', 0)",
    desc: '取值，缺键时给默认值',
    apply: (pairs) => {
      const value = dictPick(pairs, 'grape');
      return {
        next: pairs,
        result: value === undefined ? '0' : String(value),
        note: 'get 找不到键不报错，返回你给的默认值；不写默认值时返回 None。它是 d[k] 的「安全版」。',
      };
    },
  },
  {
    key: 'del',
    code: "del d['date']",
    desc: '按键删除（语句，无返回值）',
    apply: (pairs) => {
      if (dictPick(pairs, 'date') === undefined) {
        return {next: pairs, result: 'KeyError', note: 'del 找不到键会抛 KeyError。'};
      }
      return {
        next: dictDrop(pairs, 'date'),
        result: 'None',
        note: 'del 是语句不是函数，没有返回值，只负责把键从字典里拿掉。',
      };
    },
  },
];

/** 图 1 用：键是「门牌号」，值是门牌里的东西。 */
export const DICT_MAP_ROWS: readonly DictEntry[] = dictEntries(DICT_SAMPLE);

/** 图 2 用：同一把键写两次，列表会变长，字典不会。 */
export const DICT_OVERWRITE = {
  /** 场景：张三的成绩先记 90，后来更正为 95 */
  listOp: "records.append('张三')",
  listBefore: ['张三', '李四'],
  listAfter: ['张三', '李四', '张三'],
  dictOp: "grade['张三'] = 95",
  dictBefore: [['张三', 90], ['李四', 85]] as DictPairs,
  dictAfter: [['张三', 95], ['李四', 85]] as DictPairs,
  /** 列表多出 1 个元素，字典长度不变（键没多，只是值被覆盖） */
  listDelta: 1,
  dictDelta: 0,
  /** 被覆盖的那个键与前后值，供校验断言「值真的变了」 */
  overwriteKey: '张三',
  overwriteFrom: 90,
  overwriteTo: 95,
} as const;

/** 图 3 用：缺键时 d[k] 抛错，d.get 给默认值。 */
export const DICT_MISSING = {
  key: 'grape',
  defaultValue: 0,
  viaIndex: {ok: false, error: 'KeyError', text: "d['grape'] 抛 KeyError"},
  viaGet: {ok: true, value: 0, text: "d.get('grape', 0) 返回 0"},
} as const;

/** 图 1 用：一份带重复的列表，去重后剩几个。 */
export const PY_SET_LIST: readonly string[] = ['A', 'B', 'A', 'C', 'B', 'D'];

/** 按出现顺序去重（结果元素唯一，与 Python 集合的「不重复」对应）。 */
export function pyUnique(items: readonly string[]): string[] {
  const seen: string[] = [];
  for (const value of items) if (!seen.includes(value)) seen.push(value);
  return seen;
}

export const PY_SET_DEDUP: readonly string[] = pyUnique(PY_SET_LIST);

export type PyDupMark = {value: string; dup: boolean};

/** 标出列表里哪些是重复出现的：第一次出现不算，第二次及以后算重复。 */
export function pyDupMarks(items: readonly string[]): PyDupMark[] {
  const seen: string[] = [];
  return items.map((value) => {
    const dup = seen.includes(value);
    if (!dup) seen.push(value);
    return {value, dup};
  });
}

/** 去重时被丢掉的元素个数。 */
export function pyDuplicateCount(items: readonly string[]): number {
  return items.length - pyUnique(items).length;
}

export const PY_SET_COUNT = {
  listLen: PY_SET_LIST.length,
  setLen: PY_SET_DEDUP.length,
  removed: PY_SET_LIST.length - PY_SET_DEDUP.length,
} as const;

export const PY_SET_A: readonly string[] = ['apple', 'banana', 'cherry', 'date'];
export const PY_SET_B: readonly string[] = ['banana', 'cherry', 'elderberry'];

export function pyUnion(a: readonly string[], b: readonly string[]): string[] {
  return pyUnique([...a, ...b]);
}

export function pyIntersection(a: readonly string[], b: readonly string[]): string[] {
  return pyUnique(a.filter((value) => b.includes(value)));
}

export function pyDifference(a: readonly string[], b: readonly string[]): string[] {
  return pyUnique(a.filter((value) => !b.includes(value)));
}

export function pySymmetricDifference(a: readonly string[], b: readonly string[]): string[] {
  return pyUnique([...pyDifference(a, b), ...pyDifference(b, a)]);
}

export const PY_SET_RESULTS = {
  intersection: pyIntersection(PY_SET_A, PY_SET_B),
  union: pyUnion(PY_SET_A, PY_SET_B),
  difference: pyDifference(PY_SET_A, PY_SET_B),
  symmetricDifference: pySymmetricDifference(PY_SET_A, PY_SET_B),
} as const;

/** 集合的字面量写法，用于图注与实验台读数。 */
export function pySetLiteral(items: readonly string[]): string {
  return `{${items.map((value) => `'${value}'`).join(', ')}}`;
}

export type PySetOp = {
  key: string;
  code: string;
  desc: string;
  values: readonly string[];
};

/** 交并差四个运算符的结果，全部由 PY_SET_A / PY_SET_B 算出。 */
export const PY_SET_OPS: readonly PySetOp[] = [
  {
    key: 'inter',
    code: 'a & b',
    desc: '交集：两边都有的',
    values: PY_SET_RESULTS.intersection,
  },
  {
    key: 'union',
    code: 'a | b',
    desc: '并集：至少一边有的',
    values: PY_SET_RESULTS.union,
  },
  {
    key: 'diff',
    code: 'a - b',
    desc: '差集：只在 a 里的',
    values: PY_SET_RESULTS.difference,
  },
  {
    key: 'symdiff',
    code: 'a ^ b',
    desc: '对称差：只在某一边的',
    values: PY_SET_RESULTS.symmetricDifference,
  },
];

/** 推导用：在列表里找一个目标要比较几次，在集合里近似一次。 */
export const PY_SET_FIND = {
  target: 'cherry',
  listComparisons: PY_SET_A.indexOf('cherry') + 1,
  setComparisons: 1,
} as const;

/* ==================================================================
 * 离散数学 · 第 2 章 2.1 集合的概念与表示
 * ================================================================== */

/** 幂集：用位掩码枚举全部子集。 */
export function powerSet<T>(items: readonly T[]): T[][] {
  const out: T[][] = [];
  const total = 1 << items.length;
  for (let mask = 0; mask < total; mask += 1) {
    const subset: T[] = [];
    items.forEach((value, i) => {
      if ((mask >> i) & 1) subset.push(value);
    });
    out.push(subset);
  }
  return out;
}

export type SubsetRow = {size: number; subsets: string[][]};

/** 按基数分行：0 个的、1 个的、……，行内是全部子集。 */
export function subsetsBySize(base: readonly string[]): SubsetRow[] {
  const groups: SubsetRow[] = [];
  for (let size = 0; size <= base.length; size += 1) groups.push({size, subsets: []});
  for (const subset of powerSet(base)) groups[subset.length].subsets.push(subset);
  return groups;
}

/** 图里展示幂集的基准集合。 */
export const POWER_SET_BASE: readonly string[] = ['a', 'b', 'c'];

export function cartesian<A, B>(a: readonly A[], b: readonly B[]): [A, B][] {
  const out: [A, B][] = [];
  for (const x of a) for (const y of b) out.push([x, y]);
  return out;
}

/** 笛卡尔积图用：A = {1,2,3}，B = {a,b}，|A×B| = 6。 */
export const CARTESIAN_A: readonly number[] = [1, 2, 3];
export const CARTESIAN_B: readonly string[] = ['a', 'b'];
export const CARTESIAN_PAIRS = cartesian(CARTESIAN_A, CARTESIAN_B);

/** 子集判定图用。 */
export function isSubset(a: readonly string[], b: readonly string[]): boolean {
  return a.every((v) => b.includes(v));
}

/** 找出「在 A 但不在 B」的元素，也就是 A ⊆ B 不成立的反例。 */
export function subsetWitness(a: readonly string[], b: readonly string[]): string[] {
  return a.filter((v) => !b.includes(v));
}

/** 图 2 用：A ⊆ B 成立与不成立两个样本。 */
export const SUBSET_DEMO = {
  ok: {a: ['a', 'c'], b: ['a', 'b', 'c']},
  bad: {a: ['a', 'd'], b: ['a', 'b', 'c']},
} as const;

/** 集合与元素最常混的三组对照（图 3）。 */
export type MembershipCase = {
  expr: string;
  verdict: boolean;
  text: string;
};

export const MEMBERSHIP_CASES: readonly MembershipCase[] = [
  {expr: 'a ∈ {a, b}', verdict: true, text: 'a 是集合里列出的一个元素，成立。'},
  {expr: '{a} ⊆ {a, b}', verdict: true, text: '{a} 的每个元素都在右边，成立。'},
  {expr: 'a ⊆ {a, b}', verdict: false, text: 'a 不是集合，∈ 与 ⊆ 两侧不是一类东西。'},
  {expr: '∅ ⊆ {a}', verdict: true, text: '空集是任何集合的子集，它没有元素可以「漏掉」。'},
  {expr: '∅ ∈ {∅, a}', verdict: true, text: '∅ 也可以被当作一个元素列进集合，此时它是元素。'},
  {expr: '{a} ∈ {a, b}', verdict: false, text: '{a} 是个集合，而右边列的元素是 a 和 b，没有 {a} 这一项。'},
];

/* ==================================================================
 * 列表操作台 / 子集与幂集台的纯逻辑
 *
 * 放在这里而不是 src/components/lab/*：校验脚本用 Node 的 strip-types 直接加载，
 * 而 Node ESM 要求显式 .ts 扩展名，tsc 又不允许 .ts 扩展名。
 * 统一收进这份**零依赖**的数据模块，组件与 scripts/check_interactive_math.mjs 都从它导入。
 * ================================================================== */

export type OpLogEntry = {
  code: string;
  result: string;
  note: string;
};

/** 依次执行若干列表操作，返回最终列表与每一步的日志。 */
export function applyOps(
  items: readonly string[],
  keys: readonly string[],
): {items: string[]; log: OpLogEntry[]} {
  let current = [...items];
  const log: OpLogEntry[] = [];
  for (const key of keys) {
    const op = LIST_OPS.find((o) => o.key === key);
    if (!op) throw new Error(`未知的列表操作：${key}`);
    const out = op.apply(current);
    log.push({code: op.code, result: out.result, note: out.note});
    current = out.next;
  }
  return {items: current, log};
}

export type SliceProbe = {
  indices: number[];
  values: string[];
  ok: boolean;
  error: string | null;
  expr: string;
};

/** 把切片探针的三个数字变成一次真实切片（步长 0 返回 ok: false）。 */
export function probeSlice(items: readonly string[], spec: SliceSpec): SliceProbe {
  const {start, stop, step} = spec;
  const expr = `a[${start === undefined ? '' : start}:${stop === undefined ? '' : stop}${
    step === undefined || step === 1 ? '' : `:${step}`
  }]`;
  try {
    const indices = sliceIndices(items.length, spec);
    return {indices, values: indices.map((i) => items[i]), ok: true, error: null, expr};
  } catch (error) {
    return {
      indices: [],
      values: [],
      ok: false,
      error: error instanceof Error ? error.message : '无法切片',
      expr,
    };
  }
}

export type SetSummary = {
  size: number;
  powerRows: SubsetRow[];
  powerCount: number;
  /** 2^|A|，与 powerCount 交叉验证 */
  powerExpected: number;
  subset: {holds: boolean; witness: string[]};
  cartesian: [string, string][];
  cartesianCount: number;
};

/** 从一个集合出发，把 2.1 的四个量一次算清。 */
export function summarizeSet(a: readonly string[], b: readonly string[]): SetSummary {
  const all = powerSet(a);
  const powerRows: SubsetRow[] = [];
  for (let size = 0; size <= a.length; size += 1) powerRows.push({size, subsets: []});
  for (const subset of all) powerRows[subset.length].subsets.push(subset);

  const pairs = cartesian(a, b);
  return {
    size: a.length,
    powerRows,
    powerCount: all.length,
    powerExpected: 1 << a.length,
    subset: {holds: isSubset(a, b), witness: subsetWitness(a, b)},
    cartesian: pairs,
    cartesianCount: pairs.length,
  };
}

/** 幂集里子集的写法：∅ 与 {a, b}。 */
export function subsetLabel(subset: readonly string[]): string {
  return subset.length === 0 ? '∅' : `{${subset.join(', ')}}`;
}

/* ==================================================================
 * 离散数学 2.2：容斥原理的体检数据
 * 三条数字（全班、近视、牙齿不齐、两项都有）是图与讲义共用的唯一来源，
 * 并集与「两项都没有」全部由它们算出来，不手写。
 * ================================================================== */

export const SET_SURVEY = {
  total: 45,
  myopic: 34,
  teeth: 26,
  both: 18,
} as const;

/** 至少一项 = |A| + |B| − |A∩B| */
export const SET_SURVEY_UNION =
  SET_SURVEY.myopic + SET_SURVEY.teeth - SET_SURVEY.both;

/** 两项都没有 = 总数 − 至少一项 */
export const SET_SURVEY_NEITHER = SET_SURVEY.total - SET_SURVEY_UNION;

export type SurveyBar = {key: string; label: string; n: number};

export const SET_SURVEY_BARS: readonly SurveyBar[] = [
  {key: 'myopic', label: '近视', n: SET_SURVEY.myopic},
  {key: 'teeth', label: '牙齿不齐', n: SET_SURVEY.teeth},
  {key: 'both', label: '两项都有', n: SET_SURVEY.both},
  {key: 'union', label: '至少有一项', n: SET_SURVEY_UNION},
  {key: 'neither', label: '两项都没有', n: SET_SURVEY_NEITHER},
];

/** 条形图最长的条：用来把像素宽度按比例分配 */
export const SET_SURVEY_MAX = Math.max(...SET_SURVEY_BARS.map((bar) => bar.n));

/* ==================================================================
 * 高等数学 第 8 章 08「多元复合函数求导」的静态图数据
 *
 * 「有几条路径」不手写：给一张有向的依赖图（外层 → 内层），用 DFS 数出来。
 * 图上那句「通到 x：2 条路」的数字来自 countChainPaths，check-figure-facts 断言同一份。
 * ================================================================== */

export type ChainStructureDef = {
  key: string;
  name: string;
  /** 每条边 [从, 到]：外层节点 → 内层节点 */
  edges: readonly (readonly [string, string])[];
  /** 这一列要数的目标变量 */
  target: string;
};

export const CHAIN_STRUCTURES: readonly ChainStructureDef[] = [
  {
    key: 'single',
    name: '一个中间变量',
    edges: [
      ['z', 'u'],
      ['u', 'x'],
      ['u', 'y'],
    ],
    target: 'x',
  },
  {
    key: 'double',
    name: '两个中间变量',
    edges: [
      ['z', 'u'],
      ['z', 'v'],
      ['u', 'x'],
      ['u', 'y'],
      ['v', 'x'],
      ['v', 'y'],
    ],
    target: 'x',
  },
  {
    key: 'total',
    name: '全导数',
    edges: [
      ['z', 'x'],
      ['z', 'y'],
      ['x', 't'],
      ['y', 't'],
    ],
    target: 't',
  },
];

/** 数一数从 from 走到 to 一共有多少条路径（有向无环图的 DFS）。 */
export function countChainPaths(
  edges: readonly (readonly [string, string])[],
  from: string,
  to: string,
): number {
  const out = new Map<string, string[]>();
  for (const [a, b] of edges) {
    if (!out.has(a)) out.set(a, []);
    out.get(a)!.push(b);
  }
  let n = 0;
  const walk = (node: string) => {
    if (node === to) {
      n += 1;
      return;
    }
    for (const next of out.get(node) ?? []) walk(next);
  };
  walk(from);
  return n;
}

/** 这一层的函数有几个输入：该节点在依赖图里往下连了几个不同的孩子。 */
export function countChainInputs(
  edges: readonly (readonly [string, string])[],
  node: string,
): number {
  const next = new Set<string>();
  for (const [a, b] of edges) {
    if (a === node) next.add(b);
  }
  return next.size;
}

/** 三条骨架的路径数（图注里的「N 条路」必须是这里算出来的）。 */
export const CHAIN_STRUCTURE_PATHS: readonly number[] = CHAIN_STRUCTURES.map((s) =>
  countChainPaths(s.edges, 'z', s.target),
);

/** 08 图 2 用的两条路径：从 z 到 x，把每条路的边连乘写成一项。 */
export const CHAIN_TWO_PATHS = [
  {via: 'u', path: 'z → u → x', term: '∂f/∂u · ∂u/∂x'},
  {via: 'v', path: 'z → v → x', term: '∂f/∂v · ∂v/∂x'},
] as const;

/* ==================================================================
 * 高等数学 第 8 章 09「隐函数求导公式」的静态图数据
 * 圆 x²+y²=1 上取勾股点 (3/5, 4/5)，切线斜率 y′ = −x/y = −3/4。
 * 数字都是算出来的；check-figure-facts 断言「点在圆上 + 斜率对得上」。
 * ================================================================== */

export const IMPLICIT_CIRCLE_DEMO = {
  x: 3 / 5,
  y: 4 / 5,
  slope: -3 / 4,
  xLabel: '3/5',
  yLabel: '4/5',
  slopeLabel: '−3/4',
} as const;

/** 隐函数公式给出的圆上切线斜率：−x / y。 */
export function implicitCircleSlope(x: number, y: number): number {
  return -x / y;
}

/* ==================================================================
 * Python 编程 第 1 章「变量、数据类型与运算」的静态图数据
 *
 * 图里的数字都必须算出来：
 *   · // 与 % 用 floor 复算（Python 的 // 是向下取整，不是向零截断）；
 *   · 0.1 的二进制展开用长除法算（1/10 在二进制里循环）；
 *   · 浮点位的十六进制模式用 DataView 读真实的 64 位（JS 的 number
 *     与 Python 的 float 同为 IEEE-754 双精度）。
 * check-figure-facts 对同一份数据做断言。
 * ================================================================== */

/** Python 的 //：向下取整。 */
export function pyFloorDiv(a: number, b: number): number {
  return Math.floor(a / b);
}

/** Python 的 %：满足 a === b * (a // b) + (a % b) 的那个余数。 */
export function pyFloorMod(a: number, b: number): number {
  return a - b * pyFloorDiv(a, b);
}

export type PyDivCase = {
  a: number;
  b: number;
  /** 显示用的被除数（负号用 U+2212，和正文一致） */
  aText: string;
  exact: number;
  q: number;
  r: number;
};

export const PY_DIV_CASES: readonly PyDivCase[] = [
  {a: 7, b: 2, aText: '7', exact: 7 / 2, q: pyFloorDiv(7, 2), r: pyFloorMod(7, 2)},
  {a: -7, b: 2, aText: '−7', exact: -7 / 2, q: pyFloorDiv(-7, 2), r: pyFloorMod(-7, 2)},
];

/** 十进制 1/10 的二进制展开（长除法，精确）。0.1 = 0.0001100110011… */
export function tenthBinaryBits(numberOfBits: number): string {
  let remainder = 1;
  let bits = '';
  for (let i = 0; i < numberOfBits; i += 1) {
    remainder *= 2;
    if (remainder >= 10) {
      bits += '1';
      remainder -= 10;
    } else {
      bits += '0';
    }
  }
  return bits;
}

/** IEEE-754 双精度的 16 位十六进制模式（大端写出来，和 Python 的 float.hex() 对照习惯一致）。 */
export function pyFloatBits(x: number): string {
  const view = new DataView(new ArrayBuffer(8));
  view.setFloat64(0, x);
  let hex = '';
  for (let i = 0; i < 8; i += 1) {
    hex += view.getUint8(i).toString(16).padStart(2, '0');
  }
  return hex;
}

export const PY_FLOAT_DEMO = {
  tenthBits: tenthBinaryBits(32),
  tenthHex: pyFloatBits(0.1),
  sumText: String(0.1 + 0.2),
  threeText: String(0.3),
  sumHex: pyFloatBits(0.1 + 0.2),
  threeHex: pyFloatBits(0.3),
  sumEqualsThree: 0.1 + 0.2 === 0.3,
  gap: Math.abs(0.1 + 0.2 - 0.3),
} as const;

/** 第 1 章 1.2 优先级图：** 右结合，而一元负号比它低。 */
export const PY_PRECEDENCE_DEMO = {
  rightAssoc: 2 ** 3 ** 2,
  grouped: 2 ** (3 ** 2),
  negPow: -(2 ** 2),
  negGrouped: (-2) ** 2,
} as const;

/** 第 1 章 1.4 字符串切片图：'hello'[1:4] === 'ell'。 */
export const PY_STRING_DEMO = {
  word: 'hello',
  start: 1,
  stop: 4,
  picked: 'hello'.slice(1, 4),
  length: 'hello'.length,
} as const;

/** 用 Python 的真值规则复算：0、空串、空容器、None、False 是假。 */
export function pyTruthy(value: unknown): boolean {
  if (value === null || value === undefined) return false;
  if (typeof value === 'number') return value !== 0;
  if (typeof value === 'string') return value.length > 0;
  if (typeof value === 'boolean') return value;
  if (Array.isArray(value)) return value.length > 0;
  if (value instanceof Set) return value.size > 0;
  if (typeof value === 'object') return Object.keys(value as object).length > 0;
  return true;
}

const PY_TRUTH_INPUTS: readonly {label: string; value: unknown}[] = [
  {label: '0', value: 0},
  {label: '0.0', value: 0},
  {label: "''", value: ''},
  {label: '[]', value: []},
  {label: '{}', value: {}},
  {label: '()', value: []},
  {label: 'set()', value: new Set()},
  {label: 'None', value: null},
  {label: 'False', value: false},
  {label: '1', value: 1},
  {label: "'0'", value: '0'},
  {label: "[0]", value: [0]},
  {label: "'False'", value: 'False'},
  {label: "{'a': 1}", value: {a: 1}},
  {label: '(0,)', value: [0]},
];

export const PY_TRUTH_CASES = PY_TRUTH_INPUTS.map((c) => ({
  ...c,
  truthy: pyTruthy(c.value),
}));

/** 第 1 章 1.5 短路图：x != 0 and 10 / x > 1 在 x=0 时右边根本不执行。 */
export const PY_SHORT_CIRCUIT_DEMO = [
  {x: 0, left: false, rightText: '不求值', result: 'False，不报错'},
  {x: 2, left: true, rightText: '10 / 2 > 1 → True', result: 'True'},
] as const;
