/**
 * 第 1 章 1.3 图 1「三类公式」的数据源。
 *
 * 为什么单独放一个纯 TS 文件：
 *   真值表的行数必须等于 2^n（n = 变量个数），这个关系如果靠手写数组维持，
 *   迟早会写错（已经发生过一次：1 个变量的公式被画成 3 行）。
 *   放在这里由代码枚举，供组件渲染、也供 scripts/check-figure-facts.mjs 断言，
 *   两边读同一份数据，图和校验不可能各说各话。
 *
 * 本文件不得 import 任何 React / CSS / 组件——校验脚本要直接用 Node 加载它。
 */

export type Env = Record<string, boolean>;

export type FormulaSpec = {
  key: 'tautology' | 'contradiction' | 'contingent';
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
