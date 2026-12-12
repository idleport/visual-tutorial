// 4 位行波进位加法器的回归检查。
// 直接导入讲义里那个实验台用的同一份纯逻辑（src/components/lab/adderMath.ts），
// 穷举 4 位补码的全部加减组合，并与数学上的 a±b 对照。
// 运行：node --experimental-strip-types scripts/check-adder.mjs

import {
  addSub4,
  bitsToSigned4,
  fullAdder,
  signedToBits4,
} from '../src/components/lab/adderMath.ts';

let checks = 0;
let failures = 0;

function check(label, condition, detail) {
  checks++;
  if (!condition) {
    failures++;
    console.error(`FAIL ${label}${detail ? ` — ${detail}` : ''}`);
  }
}

/** 数学结果 → 4 位补码里真正存下的值 */
function wrap(value) {
  return bitsToSigned4(signedToBits4(value));
}

// ① 全加器的 8 行真值表：和 = 三输入异或，进位 = 至少两个 1
for (let a = 0; a <= 1; a++) {
  for (let b = 0; b <= 1; b++) {
    for (let c = 0; c <= 1; c++) {
      const {sum, carryOut} = fullAdder(a, b, c);
      const total = a + b + c;
      check(`fullAdder(${a},${b},${c}).sum`, sum === (total & 1), `得到 ${sum}`);
      check(
        `fullAdder(${a},${b},${c}).cout`,
        carryOut === (total >= 2 ? 1 : 0),
        `得到 ${carryOut}`,
      );
    }
  }
}

// ② 穷举加法和减法：16 × 16 × 2 = 512 组
for (let a = -8; a <= 7; a++) {
  for (let b = -8; b <= 7; b++) {
    const aBits = signedToBits4(a);
    const bBits = signedToBits4(b);

    const sum = addSub4(aBits, bBits, false);
    const exactSum = a + b;
    check(
      `加法位串 ${a}+${b}`,
      sum.bits === signedToBits4(exactSum),
      `得到 ${sum.bits}，应为 ${signedToBits4(exactSum)}`,
    );
    check(
      `加法读数 ${a}+${b}`,
      sum.value === wrap(exactSum),
      `得到 ${sum.value}，应为 ${wrap(exactSum)}`,
    );
    check(
      `加法溢出 ${a}+${b}`,
      sum.overflow === (exactSum < -8 || exactSum > 7),
      `得到 ${sum.overflow}`,
    );

    const diff = addSub4(aBits, bBits, true);
    const exactDiff = a - b;
    check(
      `减法位串 ${a}-${b}`,
      diff.bits === signedToBits4(exactDiff),
      `得到 ${diff.bits}，应为 ${signedToBits4(exactDiff)}`,
    );
    check(
      `减法读数 ${a}-${b}`,
      diff.value === wrap(exactDiff),
      `得到 ${diff.value}，应为 ${wrap(exactDiff)}`,
    );
    check(
      `减法溢出 ${a}-${b}`,
      diff.overflow === (exactDiff < -8 || exactDiff > 7),
      `得到 ${diff.overflow}`,
    );

    // 进位链必须首尾相接：上一级的 carryOut 就是下一级的 carryIn
    for (const result of [sum, diff]) {
      for (let i = 1; i < result.stages.length; i++) {
        check(
          '进位链衔接',
          result.stages[i].carryIn === result.stages[i - 1].carryOut,
          `第 ${i} 级`,
        );
      }
    }
  }
}

// ③ 讲义里举的四个例子，逐个钉死
const examples = [
  {a: 5, b: 3, subtract: false, bits: '1000', value: -8, overflow: true, c3: 1, c4: 0},
  {a: 7, b: 7, subtract: false, bits: '1110', value: -2, overflow: true, c3: 1, c4: 0},
  {a: -4, b: -4, subtract: false, bits: '1000', value: -8, overflow: false, c3: 1, c4: 1},
  {a: -8, b: -1, subtract: false, bits: '0111', value: 7, overflow: true, c3: 0, c4: 1},
  {a: 7, b: 4, subtract: true, bits: '0011', value: 3, overflow: false, c3: 1, c4: 1},
];

for (const ex of examples) {
  const r = addSub4(signedToBits4(ex.a), signedToBits4(ex.b), ex.subtract);
  const label = `${ex.a} ${ex.subtract ? '−' : '+'} ${ex.b}`;
  check(`例题 ${label} 位串`, r.bits === ex.bits, `得到 ${r.bits}`);
  check(`例题 ${label} 读数`, r.value === ex.value, `得到 ${r.value}`);
  check(`例题 ${label} 溢出`, r.overflow === ex.overflow, `得到 ${r.overflow}`);
  check(`例题 ${label} c3`, r.stages[3].carryIn === ex.c3, `得到 ${r.stages[3].carryIn}`);
  check(`例题 ${label} c4`, r.carryOut === ex.c4, `得到 ${r.carryOut}`);
}

// ④ 边界与表示法自洽
check('signedToBits4(-8)', signedToBits4(-8) === '1000');
check('signedToBits4(7)', signedToBits4(7) === '0111');
check('bitsToSigned4(1000)', bitsToSigned4('1000') === -8);
check('往返一致', [-8, -5, -1, 0, 1, 7].every((n) => bitsToSigned4(signedToBits4(n)) === n));

console.log(`加法器检查：${checks} 项；FAIL ${failures} 项。`);
if (failures > 0) {
  process.exit(1);
}
console.log('✅ 全部通过（穷举 512 组加减 + 8 行真值表 + 5 个例题）。');
