// 4 位行波进位加法器的纯逻辑。
// 零 import：组件与 scripts/check-adder.mjs 共用，node --experimental-strip-types 可直接加载。

export type Bit = 0 | 1;

export type Stage = {
  /** 位权位置：0 是最低位，3 是符号位 */
  index: number;
  a: Bit;
  /** 减法模式下这里是取反后的 b */
  b: Bit;
  carryIn: Bit;
  sum: Bit;
  carryOut: Bit;
};

export type AdderResult = {
  /** 4 位结果的位串，最高位在左 */
  bits: string;
  /** 从最低位到最高位的四级全加器 */
  stages: Stage[];
  /** 符号位往外产生的进位 c4 */
  carryOut: Bit;
  /** 进入符号位的进位 c3 与 c4 不同则为真 */
  overflow: boolean;
  /** 结果按 4 位补码解释的数值 */
  value: number;
  /** 操作数 A 按补码解释的数值 */
  operandA: number;
  /** 操作数 B 按补码解释的数值；减法模式下是 −B */
  operandB: number;
};

/** 从位串里取第 index 位（0 是最低位） */
export function bitAt(bits: string, index: number): Bit {
  return bits[bits.length - 1 - index] === '1' ? 1 : 0;
}

/** −8…7 的整数 → 4 位补码位串 */
export function signedToBits4(n: number): string {
  const v = ((n % 16) + 16) % 16;
  return v.toString(2).padStart(4, '0');
}

/** 4 位补码位串 → −8…7 的整数 */
export function bitsToSigned4(bits: string): number {
  const v = Number.parseInt(bits, 2);
  return v >= 8 ? v - 16 : v;
}

/** 一位全加器：三个输入，两个输出 */
export function fullAdder(a: Bit, b: Bit, carryIn: Bit): {sum: Bit; carryOut: Bit} {
  const total = a + b + carryIn;
  return {sum: (total & 1) as Bit, carryOut: (total >= 2 ? 1 : 0) as Bit};
}

/**
 * 4 位行波进位加法器。
 * subtract 为真时按补码做减法：B 逐位取反，并把初始进位 c0 置 1（即“取反加一”）。
 */
export function addSub4(aBits: string, bBits: string, subtract: boolean): AdderResult {
  const stages: Stage[] = [];
  const sumBits: Bit[] = [];
  let carry: Bit = subtract ? 1 : 0;

  for (let i = 0; i < 4; i++) {
    const a = bitAt(aBits, i);
    const rawB = bitAt(bBits, i);
    const b = (subtract ? rawB ^ 1 : rawB) as Bit;
    const {sum, carryOut} = fullAdder(a, b, carry);
    stages.push({index: i, a, b, carryIn: carry, sum, carryOut});
    sumBits.push(sum);
    carry = carryOut;
  }

  const bits = sumBits.slice().reverse().join('');
  const signIn = stages[3].carryIn;
  const signOut = stages[3].carryOut;

  return {
    bits,
    stages,
    carryOut: carry,
    overflow: signIn !== signOut,
    value: bitsToSigned4(bits),
    operandA: bitsToSigned4(aBits),
    operandB: subtract ? -bitsToSigned4(bBits) : bitsToSigned4(bBits),
  };
}
