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

