// 离散数学 2.3「函数与映射」的纯逻辑：零 import，供图、实验台与校验脚本共用。

export type MapPair = readonly [string, string];

/** 图与实验台共用的域与陪域。 */
export const MAP_DOMAIN: readonly string[] = ['1', '2', '3', '4'];
export const MAP_CODOMAIN: readonly string[] = ['a', 'b', 'c', 'd'];

/** 合法函数：1→a, 2→b, 3→a, 4→c。多对一（1、3 都到 a）允许；b 可以有多个原像。 */
export const MAP_GOOD: readonly MapPair[] = [
  ['1', 'a'],
  ['2', 'b'],
  ['3', 'a'],
  ['4', 'c'],
];

/** 不是函数：1 同时指向 a 和 b（一对多）。 */
export const MAP_MULTI: readonly MapPair[] = [
  ['1', 'a'],
  ['1', 'b'],
  ['2', 'b'],
  ['3', 'c'],
  ['4', 'c'],
];

/** 不是函数：4 没有像（不是从 A 到 B 处处有定义）。 */
export const MAP_MISSING: readonly MapPair[] = [
  ['1', 'a'],
  ['2', 'b'],
  ['3', 'c'],
];

export type MappingCheck = {
  isFunction: boolean;
  /** 有几个像的输入 */
  multi: string[];
  /** 没有像的输入 */
  missing: string[];
  /** 每个输入的像，按出现顺序 */
  images: Map<string, string[]>;
  /** 值域 f(A)，按陪域顺序 */
  range: string[];
};

/** 按「每个输入恰好一个像」检查一张关系。 */
export function analyzeMapping(
  pairs: readonly MapPair[],
  domain: readonly string[],
  codomain: readonly string[],
): MappingCheck {
  const images = new Map<string, string[]>();
  for (const x of domain) images.set(x, []);
  for (const [x, y] of pairs) {
    if (images.has(x) && codomain.includes(y) && !images.get(x)!.includes(y)) {
      images.get(x)!.push(y);
    }
  }
  const multi = domain.filter((x) => (images.get(x) ?? []).length > 1);
  const missing = domain.filter((x) => (images.get(x) ?? []).length === 0);
  const hit = new Set<string>();
  for (const x of domain) for (const y of images.get(x) ?? []) hit.add(y);
  const range = codomain.filter((y) => hit.has(y));
  return {
    isFunction: multi.length === 0 && missing.length === 0,
    multi,
    missing,
    images,
    range,
  };
}

/** 子集 S ⊆ A 的像 f(S) = {f(x) | x ∈ S}，按陪域顺序返回。 */
export function imageOf(
  pairs: readonly MapPair[],
  subset: readonly string[],
  codomain: readonly string[],
): string[] {
  const hit = new Set<string>();
  for (const [x, y] of pairs) if (subset.includes(x)) hit.add(y);
  return codomain.filter((y) => hit.has(y));
}

/** 子集 T ⊆ B 的原像 f⁻¹(T) = {x ∈ A | f(x) ∈ T}，按定义域顺序返回。 */
export function preimageOf(
  pairs: readonly MapPair[],
  target: readonly string[],
  domain: readonly string[],
): string[] {
  const hit = new Set<string>();
  for (const [x, y] of pairs) if (target.includes(y)) hit.add(x);
  return domain.filter((x) => hit.has(x));
}

/** 每个 b∈B 的原像 f⁻¹({b})。 */
export function preimageMap(
  pairs: readonly MapPair[],
  domain: readonly string[],
  codomain: readonly string[],
): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const y of codomain) out.set(y, preimageOf(pairs, [y], domain));
  return out;
}

/** 从 m 元集到 n 元集的函数总数 n^m。 */
export function countFunctions(m: number, n: number): number {
  return n ** m;
}

/** 穷举所有从 domain 到 codomain 的映射（不含多值），用于核对 n^m。 */
export function allFunctions(
  domain: readonly string[],
  codomain: readonly string[],
): MapPair[][] {
  let acc: MapPair[][] = [[]];
  for (const x of domain) {
    const next: MapPair[][] = [];
    for (const prefix of acc) for (const y of codomain) next.push([...prefix, [x, y]]);
    acc = next;
  }
  return acc;
}

export type ComposeDemo = {
  A: readonly string[];
  B: readonly string[];
  C: readonly string[];
  f: readonly MapPair[];
  g: readonly MapPair[];
  composed: MapPair[];
};

/** 复合 g∘f：(g∘f)(x) = g(f(x))。f: A→B，g: B→C。 */
export const MAP_COMPOSE: ComposeDemo = (() => {
  const A = ['1', '2', '3'];
  const B = ['x', 'y'];
  const C = ['p', 'q', 'r'];
  const f: MapPair[] = [
    ['1', 'x'],
    ['2', 'x'],
    ['3', 'y'],
  ];
  const g: MapPair[] = [
    ['x', 'p'],
    ['y', 'q'],
  ];
  const composed: MapPair[] = A.map((x) => {
    const mid = f.find(([fx]) => fx === x)?.[1] ?? '';
    const out = g.find(([gy]) => gy === mid)?.[1] ?? '';
    return [x, out] as const;
  });
  return {A, B, C, f, g, composed};
})();
