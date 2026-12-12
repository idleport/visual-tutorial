// 集合运算的纯逻辑：讲义里的 SetAlgebraLab 与 scripts/check-set-algebra.mjs 共用。
// 零 import，node --experimental-strip-types 可直接加载。
// 元素一律用字符串，全集由调用方给出；所有函数都按全集顺序整理输出。

export type SetObj = readonly string[];

export const SET_UNIVERSE: readonly string[] = ['1', '2', '3', '4', '5', '6'];

/** 按全集顺序去重排序，便于显示与比较 */
export function tidy(set: SetObj, universe: SetObj = SET_UNIVERSE): string[] {
  const seen = new Set(set);
  return universe.filter((v) => seen.has(v));
}

export function union(a: SetObj, b: SetObj): string[] {
  return Array.from(new Set([...a, ...b]));
}

export function intersect(a: SetObj, b: SetObj): string[] {
  const bs = new Set(b);
  return a.filter((v) => bs.has(v));
}

export function difference(a: SetObj, b: SetObj): string[] {
  const bs = new Set(b);
  return a.filter((v) => !bs.has(v));
}

export function complement(a: SetObj, universe: SetObj = SET_UNIVERSE): string[] {
  const as = new Set(a);
  return universe.filter((v) => !as.has(v));
}

export function symDiff(a: SetObj, b: SetObj): string[] {
  return union(difference(a, b), difference(b, a));
}

export function equals(a: SetObj, b: SetObj): boolean {
  if (a.length !== b.length) return false;
  const bs = new Set(b);
  return a.every((v) => bs.has(v));
}

export type Triple = {A: string[]; B: string[]; C: string[]; U: string[]};

export type Identity = {
  id: string;
  /** 按钮上的短名 */
  label: string;
  /** 左边怎么写（教学用的 Markdown 记号，组件按需渲染成纯文本） */
  left: string;
  right: string;
  /** 一句话说明它为什么成立 / 为什么值得看 */
  note: string;
  evalLeft: (t: Triple) => string[];
  evalRight: (t: Triple) => string[];
  /** false 表示这是故意留的「不成立」对照 */
  holds: boolean;
};

export const IDENTITIES: Identity[] = [
  {
    id: 'demorgan-union',
    label: '德摩根 1',
    left: 'U − (A ∪ B)',
    right: '(U − A) ∩ (U − B)',
    note: '「不在 A 也不在 B」——两个否定用「且」连起来，这就是德摩根律。',
    evalLeft: (t) => complement(union(t.A, t.B), t.U),
    evalRight: (t) => intersect(complement(t.A, t.U), complement(t.B, t.U)),
    holds: true,
  },
  {
    id: 'demorgan-intersect',
    label: '德摩根 2',
    left: 'U − (A ∩ B)',
    right: '(U − A) ∪ (U − B)',
    note: '「不同时属于 A 和 B」，等价于「至少有一个不属于」——否定把「且」换成了「或」。',
    evalLeft: (t) => complement(intersect(t.A, t.B), t.U),
    evalRight: (t) => union(complement(t.A, t.U), complement(t.B, t.U)),
    holds: true,
  },
  {
    id: 'distributive',
    label: '分配律',
    left: 'A ∩ (B ∪ C)',
    right: '(A ∩ B) ∪ (A ∩ C)',
    note: '交对并可分配，并对交也一样。集合的分配律和数的乘法分配律长得几乎一样。',
    evalLeft: (t) => intersect(t.A, union(t.B, t.C)),
    evalRight: (t) => union(intersect(t.A, t.B), intersect(t.A, t.C)),
    holds: true,
  },
  {
    id: 'difference-as-intersect',
    label: '差集转交',
    left: 'A − B',
    right: 'A ∩ (U − B)',
    note: '差集没有新东西：把「减」翻译成「与补集相交」，后面所有恒等式都能用这条化简。',
    evalLeft: (t) => difference(t.A, t.B),
    evalRight: (t) => intersect(t.A, complement(t.B, t.U)),
    holds: true,
  },
  {
    id: 'absorption',
    label: '吸收律',
    left: 'A ∪ (A ∩ B)',
    right: 'A',
    note: '吸收律：A∩B 本来就在 A 里面，并上 A 不会长大。',
    evalLeft: (t) => union(t.A, intersect(t.A, t.B)),
    evalRight: (t) => [...t.A],
    holds: true,
  },
  {
    id: 'counter-difference',
    label: '反例：交换律',
    left: 'A − B',
    right: 'B − A',
    note: '差集不满足交换律。这组是故意留的反例——两边不一样才说明「顺序有关系」。',
    evalLeft: (t) => difference(t.A, t.B),
    evalRight: (t) => difference(t.B, t.A),
    holds: false,
  },
];

export type Verdict = {
  left: string[];
  right: string[];
  equal: boolean;
  /** 只在左边出现的元素 */
  leftOnly: string[];
  /** 只在右边出现的元素 */
  rightOnly: string[];
};

export function evaluate(identity: Identity, t: Triple): Verdict {
  const left = tidy(identity.evalLeft(t), t.U);
  const right = tidy(identity.evalRight(t), t.U);
  return {
    left,
    right,
    equal: equals(left, right),
    leftOnly: difference(left, right),
    rightOnly: difference(right, left),
  };
}

/** 显示用：{1, 3} / ∅ */
export function show(set: SetObj, universe: SetObj = SET_UNIVERSE): string {
  const ordered = tidy(set, universe);
  return ordered.length === 0 ? '∅' : `{${ordered.join(', ')}}`;
}
