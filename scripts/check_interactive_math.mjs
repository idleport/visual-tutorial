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

const failed = cases.filter((item) => !item.ok);
for (const item of cases) {
  console.log(`${item.ok ? 'PASS' : 'FAIL'}  ${item.name}${item.ok ? '' : `  [${item.message}]`}`);
}
console.log(`\n合计 ${cases.length} 项；FAIL ${failed.length} 项。`);
if (failed.length > 0) {
  process.exit(1);
}
console.log('✅ 交互实验台数学逻辑全部通过。');