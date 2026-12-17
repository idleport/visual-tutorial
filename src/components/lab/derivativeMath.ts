/** 第 2 章 2.1「导数的概念」的纯计算：差商、导数与左右导数。零 import，供图与 check-figure-facts 共用。 */

export const square = (x: number): number => x * x;

/** f(x)=x² 在 x0 处的差商 (f(x0+h)−f(x0))/h，化简后是 2*x0 + h。 */
export function secantSlopeSquare(x0: number, h: number): number {
  return (square(x0 + h) - square(x0)) / h;
}

/** (x²)′ = 2x。 */
export function derivativeSquare(x0: number): number {
  return 2 * x0;
}

/** f(x)=|x| 在 0 的左、右差商：各取到 −1 与 +1，所以极限不存在。 */
export function absLeftQuotient(): number {
  return (-1 - 0) / 1;
}

export function absRightQuotient(): number {
  return (1 - 0) / 1;
}

/** f(x)=1/x 在 x0 的差商 (1/(x0+h)−1/x0)/h = −1/(x0(x0+h))。 */
export function secantSlopeReciprocal(x0: number, h: number): number {
  return (1 / (x0 + h) - 1 / x0) / h;
}

export const derivativeReciprocal = (x: number): number => -1 / (x * x);

/** 2.1 图里用的 h 数列与对应差商（x0=1）。 */
export const H_SAMPLE = [1, 0.5, 0.1, 0.01] as const;
export const H_SAMPLE_VALUES = H_SAMPLE.map((h) => secantSlopeSquare(1, h));
