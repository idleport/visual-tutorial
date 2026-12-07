/**
 * 第 1 章实验台共用的纯数学逻辑（不依赖 React / CSS）。
 * 抽出来是为了让 `scripts/check_interactive_math.mjs` 能直接跑断言，
 * 而不是只靠截图「看着像对」。
 */

export type BisectionStep = {a: number; b: number; m: number; fm: number};
export type DeltaKind = 'linear' | 'quad' | 'sin' | 'jump';

/** 最小的 N，使 n>N（且 n≤nMax）时 |a(n)-L|<eps；找不到返回 null。 */
export function firstN(
  a: (n: number) => number,
  L: number,
  eps: number,
  nMax = 5000,
): number | null {
  // 尾部必须留够样本：否则 N 接近 nMax 时只剩一两项，
  // 像 (−1)^n 这种“最后一项恰好合格”的数列会被误判为收敛。
  const MIN_TAIL = 50;
  for (let N = 0; N <= nMax - MIN_TAIL; N += 1) {
    let ok = true;
    for (let n = N + 1; n <= nMax; n += 1) {
      if (Math.abs(a(n) - L) >= eps) {
        ok = false;
        break;
      }
    }
    if (ok) return N;
  }
  return null;
}

/** ε-δ 实验台的 δ 闭式；跳跃函数没有 δ。 */
export function deltaFor(kind: DeltaKind, eps: number): number {
  switch (kind) {
    case 'linear':
      return eps / 2;
    case 'quad':
      return Math.min(1, eps / 5);
    case 'sin':
      return eps;
    default:
      return NaN;
  }
}

/** 在 x0±δ 内等距采样，返回 |f-A| 的最大值与有效样本数。 */
export function sampleWorst(
  f: (x: number) => number,
  x0: number,
  A: number,
  delta: number,
  samples = 400,
): {worst: number; checked: number} {
  if (!Number.isFinite(delta) || delta <= 0) return {worst: Infinity, checked: 0};
  let worst = 0;
  let checked = 0;
  for (let i = 1; i <= samples; i += 1) {
    const t = -1 + (2 * i) / (samples + 1);
    if (Math.abs(t) < 1e-9) continue;
    const v = f(x0 + t * delta);
    if (!Number.isFinite(v)) continue;
    checked += 1;
    worst = Math.max(worst, Math.abs(v - A));
  }
  return {worst, checked};
}

/** 二分一步：保留与 f(a) 异号的那一半。 */
export function bisectionStep(f: (x: number) => number, a: number, b: number): BisectionStep {
  const m = (a + b) / 2;
  const fm = f(m);
  const fa = f(a);
  if (Math.abs(fa) < 1e-15) return {a, b, m: a, fm: fa};
  if (Math.abs(fm) < 1e-15) return {a: m, b: m, m, fm};
  const same = Math.sign(fm) === Math.sign(fa);
  return same ? {a: m, b, m, fm} : {a, b: m, m, fm};
}