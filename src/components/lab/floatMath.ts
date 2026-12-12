/**
 * IEEE 754 单精度的位运算工具（零 import，供组件与 scripts/check_interactive_math.mjs 共用）。
 *
 * 只处理 32 位：1 位符号 + 8 位阶码（偏置 127）+ 23 位尾数。
 * 所有「图里/台里显示的数」都由这里的函数算出来，不手写位模式。
 */

export const FLOAT32_SIGN_BITS = 1;
export const FLOAT32_EXP_BITS = 8;
export const FLOAT32_FRAC_BITS = 23;
export const FLOAT32_BIAS = 127;

export type FloatKind = 'zero' | 'subnormal' | 'normal' | 'infinity' | 'nan';

export type FloatParts = {
  bits: number;
  /** '0' | '1' */
  sign: 0 | 1;
  /** 阶码字段 0..255 */
  expField: number;
  /** 尾数字段 0..2^23-1 */
  fracField: number;
  /** 实际指数（规格化时 = expField - 127） */
  exponent: number;
  /** 有效数 1 + frac/2^23（规格化），非规格化为 frac/2^23 */
  significand: number;
  kind: FloatKind;
  /** 相邻可表示数的间距 */
  ulp: number;
  /** 精确十进制展开（可能很长） */
  exact: string;
};

const view = new DataView(new ArrayBuffer(4));

/** 把一个 JS number 转成 float32 的 32 位整数表示（含舍入）。 */
export function encodeFloat32(value: number): number {
  view.setFloat32(0, value, false);
  return view.getUint32(0, false);
}

/** 32 位模式还原成 JS number（按单精度值精确读出，不带额外精度）。 */
export function decodeFloat32(bits: number): number {
  view.setUint32(0, bits >>> 0, false);
  return view.getFloat32(0, false);
}

export function toHex(bits: number): string {
  return `0x${(bits >>> 0).toString(16).toUpperCase().padStart(8, '0')}`;
}

export function toBinary(bits: number): string {
  return (bits >>> 0).toString(2).padStart(32, '0');
}

const pow2 = (n: number): bigint => 1n << BigInt(n);

/** 精确十进制：把尾数 × 2^指数 展开成完整小数（BigInt，无浮点误差）。 */
export function exactDecimal(bits: number): string {
  const sign = (bits >>> 31) & 1;
  const expField = (bits >>> 23) & 0xff;
  const fracField = bits & 0x7fffff;
  const negative = sign === 1 ? '-' : '';

  if (expField === 0xff) {
    if (fracField !== 0) return 'NaN';
    return `${negative}Infinity`;
  }
  if (expField === 0 && fracField === 0) return negative ? '-0' : '0';

  // 非规格化：0.frac × 2^-126；规格化：(1 + 0.frac) × 2^(e-127)
  const mantissa = expField === 0 ? BigInt(fracField) : pow2(23) + BigInt(fracField);
  const exponent = expField === 0 ? -149 : expField - 127 - 23;

  if (exponent >= 0) {
    return negative + (mantissa << BigInt(exponent)).toString();
  }
  const k = -exponent;
  // mantissa / 2^k = mantissa × 5^k / 10^k
  const scaled = (mantissa * 5n ** BigInt(k)).toString();
  const padded = scaled.padStart(k + 1, '0');
  const intPart = padded.slice(0, padded.length - k);
  const fracPart = padded.slice(padded.length - k).replace(/0+$/, '');
  return negative + (fracPart ? `${intPart}.${fracPart}` : intPart);
}

/** 拆开 32 位模式；kind 与 ulp 都由位域直接判定。 */
export function partsOf(bits: number): FloatParts {
  const sign = ((bits >>> 31) & 1) as 0 | 1;
  const expField = (bits >>> 23) & 0xff;
  const fracField = bits & 0x7fffff;

  let kind: FloatKind;
  if (expField === 0xff) kind = fracField === 0 ? 'infinity' : 'nan';
  else if (expField === 0) kind = fracField === 0 ? 'zero' : 'subnormal';
  else kind = 'normal';

  const exponent = kind === 'normal' ? expField - FLOAT32_BIAS : kind === 'subnormal' ? -126 : 0;
  const significand =
    kind === 'normal'
      ? 1 + fracField / (1 << FLOAT32_FRAC_BITS)
      : fracField / (1 << FLOAT32_FRAC_BITS);
  const ulp =
    kind === 'normal'
      ? Math.pow(2, expField - FLOAT32_BIAS - FLOAT32_FRAC_BITS)
      : Math.pow(2, -149);

  return {
    bits: bits >>> 0,
    sign,
    expField,
    fracField,
    exponent,
    significand,
    kind,
    ulp,
    exact: exactDecimal(bits >>> 0),
  };
}

export const KIND_LABEL: Record<FloatKind, string> = {
  zero: '零',
  subnormal: '非规格化数',
  normal: '规格化数',
  infinity: '无穷大',
  nan: 'NaN（不是一个数）',
};

/** 0.1 的二进制长除：返回每一步的商位与余数，用于「无限循环」那张图。 */
export function longDivisionOf10th(steps: number): number[] {
  const bits: number[] = [];
  let remainder = 1; // 0.1 = 1/10，从 1 ÷ 10 开始
  for (let i = 0; i < steps; i += 1) {
    remainder *= 2;
    const bit = Math.floor(remainder / 10);
    bits.push(bit);
    remainder %= 10;
  }
  return bits;
}

/** 十进制小数转二进制位的「乘 2 取整」序列（用于对照长除）。 */
export function multiplyByTwoBits(value: number, steps: number): number[] {
  const bits: number[] = [];
  let frac = value;
  for (let i = 0; i < steps; i += 1) {
    frac *= 2;
    const bit = Math.floor(frac);
    bits.push(bit);
    frac -= bit;
  }
  return bits;
}
