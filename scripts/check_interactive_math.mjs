#!/usr/bin/env node
/**
 * 第 1 章交互实验台的数学逻辑回归测试。
 *
 * 这些函数被 React 组件直接调用；这里用 Node 跑同一份源码，
 * 避免“截图看着对、交互逻辑其实错了”。
 *
 * 运行：node --experimental-strip-types scripts/check_interactive_math.mjs
 */
import assert from 'node:assert/strict';
import {firstN, deltaFor, sampleWorst, bisectionStep} from '../src/components/lab/limitMath.ts';
import {applyOps, probeSlice, summarizeSet, subsetLabel} from '../src/components/figuresData.ts';
import {
  encodeFloat32,
  decodeFloat32,
  partsOf,
  exactDecimal,
  longDivisionOf10th,
  multiplyByTwoBits,
} from '../src/components/lab/floatMath.ts';

const cases = [];
function check(name, fn) {
  try {
    fn();
    cases.push({name, ok: true});
  } catch (error) {
    cases.push({name, ok: false, message: error.message});
  }
}

const seq = {
  invn: (n) => 1 / n,
  oneplus: (n) => 1 + 1 / n,
  flip: (n) => 1 + (n % 2 === 0 ? 1 : -1) / n,
  shift: (n) => n / (n + 2),
  sinn: (n) => Math.sin(n) / n,
  alt: (n) => (n % 2 === 0 ? 1 : -1),
  n: (n) => n,
};

check('firstN(1/n, ε=0.1)=10', () => assert.equal(firstN(seq.invn, 0, 0.1, 5000), 10));
check('firstN(1/n, ε=0.01)=100', () => assert.equal(firstN(seq.invn, 0, 0.01, 5000), 100));
check('firstN(1+1/n, ε=0.1)=10', () => assert.equal(firstN(seq.oneplus, 1, 0.1, 5000), 10));
check('firstN(1+(−1)^n/n, ε=0.1)=10', () => assert.equal(firstN(seq.flip, 1, 0.1, 5000), 10));
check('firstN(n/(n+2), ε=0.01)=198', () => assert.equal(firstN(seq.shift, 1, 0.01, 5000), 198));
check('firstN(sin n/n, ε=0.1)=8', () => assert.equal(firstN(seq.sinn, 0, 0.1, 5000), 8));
check('firstN(sin n/n, ε=0.01)=99', () => assert.equal(firstN(seq.sinn, 0, 0.01, 5000), 99));
check('(−1)^n 找不到 N', () => assert.equal(firstN(seq.alt, 1, 0.5, 5000), null));
check('n 找不到 N', () => assert.equal(firstN(seq.n, 0, 1, 5000), null));

const cubic = (t) => t ** 3 - t - 1;
const cosine = (t) => Math.cos(t) - t;
function bisect(f, a, b, steps) {
  const out = [];
  for (let i = 0; i < steps; i += 1) {
    const step = bisectionStep(f, a, b);
    out.push(step);
    a = step.a;
    b = step.b;
  }
  return out;
}

check('x³−x−1 二分 3 步 = [1.25,1.375]', () => {
  const steps = bisect(cubic, 1, 2, 3);
  assert.deepEqual(
    steps.map((s) => [s.a, s.b]),
    [
      [1, 1.5],
      [1.25, 1.5],
      [1.25, 1.375],
    ],
  );
});
check('cos x−x 二分 3 步 = [0.625,0.75]', () => {
  const steps = bisect(cosine, 0, 1, 3);
  assert.deepEqual(
    steps.map((s) => [s.a, s.b]),
    [
      [0.5, 1],
      [0.5, 0.75],
      [0.625, 0.75],
    ],
  );
});

check('δ(linear, 0.1)=0.05', () => assert.equal(deltaFor('linear', 0.1), 0.05));
check('δ(quad, 0.1)=0.02', () => assert.equal(deltaFor('quad', 0.1), 0.02));
check('δ(sin, 0.1)=0.1', () => assert.equal(deltaFor('sin', 0.1), 0.1));
check('δ(jump) 不存在', () => assert.ok(Number.isNaN(deltaFor('jump', 0.1))));

check('线性函数带内采样全部 < ε', () => {
  const worst = sampleWorst((t) => 2 * t + 1, 1, 3, deltaFor('linear', 0.1));
  assert.equal(worst.checked, 400);
  assert.ok(worst.worst < 0.1, `worst=${worst.worst}`);
});
check('x² 在 x0=2 带内采样全部 < ε', () => {
  const worst = sampleWorst((t) => t * t, 2, 4, deltaFor('quad', 0.1));
  assert.equal(worst.checked, 400);
  assert.ok(worst.worst < 0.1, `worst=${worst.worst}`);
});
check('sin x 在 0 带内采样全部 < ε', () => {
  const worst = sampleWorst(Math.sin, 0, 0, deltaFor('sin', 0.1));
  assert.equal(worst.checked, 400);
  assert.ok(worst.worst < 0.1, `worst=${worst.worst}`);
});
check('跳跃函数没有可用的 δ', () => {
  const worst = sampleWorst((t) => (Math.abs(t) < 1e-12 ? NaN : Math.abs(t) / t), 0, 0, NaN);
  assert.equal(worst.checked, 0);
  assert.equal(worst.worst, Infinity);
});

/* ---------------- Python 列表操作台 ---------------- */
const L = ['A', 'B', 'C', 'D', 'E'];

check("insert(1,'X') 插在下标 1，后面整体后移", () => {
  const out = applyOps(L, ['insert']);
  assert.deepEqual(out.items, ['A', 'X', 'B', 'C', 'D', 'E']);
  assert.equal(out.log[0].result, 'None');
});
check("append('F') 加在末尾", () => {
  const out = applyOps(L, ['append']);
  assert.deepEqual(out.items, ['A', 'B', 'C', 'D', 'E', 'F']);
});
check('pop() 弹出末尾并返回它', () => {
  const out = applyOps(L, ['pop']);
  assert.deepEqual(out.items, ['A', 'B', 'C', 'D']);
  assert.equal(out.log[0].result, "'E'");
});
check('pop(2) 弹出下标 2 的 C', () => {
  const out = applyOps(L, ['pop2']);
  assert.deepEqual(out.items, ['A', 'B', 'D', 'E']);
  assert.equal(out.log[0].result, "'C'");
});
check("remove('C') 按值删第一个", () => {
  const out = applyOps(L, ['remove']);
  assert.deepEqual(out.items, ['A', 'B', 'D', 'E']);
  assert.equal(out.log[0].result, 'None');
});
check("remove('Z') 不存在时报 ValueError", () => {
  const out = applyOps(['A', 'B'], ['remove']);
  assert.equal(out.log[0].result, 'ValueError');
  assert.deepEqual(out.items, ['A', 'B']);
});
check('sort(reverse=True) 原地降序', () => {
  const out = applyOps(L, ['sort']);
  assert.deepEqual(out.items, ['E', 'D', 'C', 'B', 'A']);
});
check('append 后 pop() 回到原列表', () => {
  const out = applyOps(L, ['append', 'pop']);
  assert.deepEqual(out.items, L);
});
check('a[1:3] = B、C，不含 D', () => {
  assert.deepEqual(probeSlice(L, {start: 1, stop: 3}).values, ['B', 'C']);
});
check('a[::-1] 整条倒过来', () => {
  assert.deepEqual(probeSlice(L, {step: -1}).values, ['E', 'D', 'C', 'B', 'A']);
});
check('a[3:1] 步长为正走不到，结果为空', () => {
  const probe = probeSlice(L, {start: 3, stop: 1});
  assert.equal(probe.ok, true);
  assert.deepEqual(probe.values, []);
});
check('a[-2:] 负下标从倒数第二个取到末尾', () => {
  assert.deepEqual(probeSlice(L, {start: -2}).values, ['D', 'E']);
});
check('a[1:99] 越界夹到末尾，不报错', () => {
  assert.deepEqual(probeSlice(L, {start: 1, stop: 99}).values, ['B', 'C', 'D', 'E']);
});
check('步长 0 无法切片', () => {
  const probe = probeSlice(L, {start: 1, stop: 3, step: 0});
  assert.equal(probe.ok, false);
  assert.ok(probe.error);
});

/* ---------------- 子集与幂集台 ---------------- */
check('|P(A)| 等于 2^|A|（0..5 个元素）', () => {
  const universe = ['a', 'b', 'c', 'd', 'e'];
  for (let n = 0; n <= universe.length; n += 1) {
    const summary = summarizeSet(universe.slice(0, n), ['a']);
    assert.equal(summary.powerCount, summary.powerExpected);
    assert.equal(summary.powerCount, 1 << n);
  }
});
check('P({a,b}) 按基数分行是 1、2、1', () => {
  const summary = summarizeSet(['a', 'b'], ['a', 'b', 'c']);
  assert.deepEqual(summary.powerRows.map((r) => r.subsets.length), [1, 2, 1]);
  assert.equal(subsetLabel(summary.powerRows[0].subsets[0]), '∅');
});
check('A={a,b} ⊆ B={a,b,c} 成立', () => {
  const summary = summarizeSet(['a', 'b'], ['a', 'b', 'c']);
  assert.equal(summary.subset.holds, true);
  assert.deepEqual(summary.subset.witness, []);
});
check('A={a,d} ⊄ B={a,b,c}，见证元素是 d', () => {
  const summary = summarizeSet(['a', 'd'], ['a', 'b', 'c']);
  assert.equal(summary.subset.holds, false);
  assert.deepEqual(summary.subset.witness, ['d']);
});
check('|A × B| = |A| · |B|', () => {
  const summary = summarizeSet(['a', 'b'], ['a', 'b', 'c']);
  assert.equal(summary.cartesianCount, 2 * 3);
  assert.equal(summary.cartesian.length, summary.cartesianCount);
});
check('空集 A 的幂集只有 ∅，A × B 为空', () => {
  const summary = summarizeSet([], ['a', 'b']);
  assert.equal(summary.powerCount, 1);
  assert.equal(summary.cartesianCount, 0);
  assert.equal(summary.subset.holds, true);
});

/* ---------------- 浮点表示台 ---------------- */
check('0.1 的 float32 位模式是 0x3DCCCCCD', () => {
  assert.equal(encodeFloat32(0.1), 0x3dcccccd);
});
check('1.0 与 -2.0 的位模式', () => {
  assert.equal(encodeFloat32(1), 0x3f800000);
  assert.equal(encodeFloat32(-2), 0xc0000000);
  assert.equal(decodeFloat32(0x3f800000), 1);
  assert.equal(decodeFloat32(0xc0000000), -2);
});
check('0.1 的阶码字段 123、实际指数 −4', () => {
  const parts = partsOf(encodeFloat32(0.1));
  assert.equal(parts.kind, 'normal');
  assert.equal(parts.expField, 123);
  assert.equal(parts.exponent, -4);
  assert.equal(parts.sign, 0);
});
check('0.1 的精确十进制是 0.100000001490116119384765625', () => {
  assert.equal(exactDecimal(encodeFloat32(0.1)), '0.100000001490116119384765625');
});
check('0.5 存得准，2²⁴+1 被抹平，2²³+1 保留', () => {
  assert.equal(exactDecimal(encodeFloat32(0.5)), '0.5');
  assert.equal(encodeFloat32(2 ** 24 + 1), encodeFloat32(2 ** 24));
  assert.notEqual(encodeFloat32(2 ** 23 + 1), encodeFloat32(2 ** 23));
});
check('五类数由阶码与尾数直接判定', () => {
  assert.equal(partsOf(0x00000000).kind, 'zero');
  assert.equal(partsOf(0x80000000).sign, 1);
  assert.equal(partsOf(0x00000001).kind, 'subnormal');
  assert.equal(partsOf(0x7f800000).kind, 'infinity');
  assert.equal(partsOf(0xff800000).kind, 'infinity');
  assert.equal(partsOf(0x7fc00000).kind, 'nan');
});
check('ulp：1.0 附近 2⁻²³，2²³ 附近 1，2²⁴ 附近 2', () => {
  assert.equal(partsOf(encodeFloat32(1)).ulp, Math.pow(2, -23));
  assert.equal(partsOf(encodeFloat32(2 ** 23)).ulp, 1);
  assert.equal(partsOf(encodeFloat32(2 ** 24)).ulp, 2);
  assert.ok(partsOf(0x00000001).ulp === Math.pow(2, -149));
});
check('0.1 的二进制长除与乘 2 取整一致，循环节 0011', () => {
  const bits = multiplyByTwoBits(0.1, 16);
  assert.deepEqual(bits, longDivisionOf10th(16));
  assert.equal(bits.slice(0, 4).join(''), '0001');
  assert.equal(bits.slice(1, 5).join(''), '0011');
  assert.equal(bits.slice(5, 9).join(''), '0011');
  assert.equal(bits.slice(9, 13).join(''), '0011');
});

const failed = cases.filter((item) => !item.ok);
for (const item of cases) {
  console.log(`${item.ok ? 'PASS' : 'FAIL'}  ${item.name}${item.ok ? '' : `  [${item.message}]`}`);
}
console.log(`\n合计 ${cases.length} 项；FAIL ${failed.length} 项。`);
if (failed.length > 0) {
  process.exit(1);
}
console.log('✅ 交互实验台数学逻辑全部通过。');