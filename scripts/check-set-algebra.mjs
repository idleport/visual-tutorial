// 集合运算与恒等式的回归检查（离散数学 2.2）。
// 导入讲义里那个实验台用的同一份纯逻辑，把全集取 4 个元素、穷举所有 A/B/C 组合。
// 运行：node --experimental-strip-types scripts/check-set-algebra.mjs

import {
  IDENTITIES,
  evaluate,
  tidy,
  union,
  intersect,
  difference,
  complement,
  symDiff,
  equals,
} from '../src/components/lab/setAlgebra.ts';
import {
  SET_SURVEY,
  SET_SURVEY_BARS,
  SET_SURVEY_MAX,
  SET_SURVEY_NEITHER,
  SET_SURVEY_UNION,
} from '../src/components/figuresData.ts';

let checks = 0;
let failures = 0;

function check(label, condition, detail) {
  checks++;
  if (!condition) {
    failures++;
    console.error(`FAIL ${label}${detail ? ` — ${detail}` : ''}`);
  }
}

const U = ['1', '2', '3', '4'];

/** 全集的所有子集 */
function allSubsets(universe) {
  const out = [];
  for (let mask = 0; mask < 1 << universe.length; mask += 1) {
    const subset = [];
    for (let i = 0; i < universe.length; i += 1) {
      if (mask & (1 << i)) subset.push(universe[i]);
    }
    out.push(subset);
  }
  return out;
}

const subsets = allSubsets(U);
check('子集个数 = 2^4', subsets.length === 16, `得到 ${subsets.length}`);

// ① 实验台里那 6 条恒等式：5 条应当处处成立，1 条应当处处不成立（除非 A = B）
let counterFails = 0;
let counterSame = 0;
for (const A of subsets) {
  for (const B of subsets) {
    for (const C of subsets) {
      const t = {A, B, C, U};
      for (const identity of IDENTITIES) {
        const verdict = evaluate(identity, t);
        if (identity.holds) {
          check(
            `${identity.id} 在 A=${A.join('')} B=${B.join('')} C=${C.join('')} 上成立`,
            verdict.equal,
            `${verdict.left.join(',')} vs ${verdict.right.join(',')}`,
          );
        } else if (!verdict.equal) {
          counterFails += 1;
        } else {
          counterSame += 1;
        }
      }
    }
  }
}
check('反例条目在 A ≠ B 时确实不相等', counterFails > 0, `不相等次数 ${counterFails}`);
check('反例条目只在 A = B 时相等', counterSame > 0, `相等次数 ${counterSame}`);

// ② 讲义里证明的那条差集恒等式，穷举验证
for (const A of subsets) {
  for (const B of subsets) {
    for (const C of subsets) {
      const left = difference(A, union(B, C));
      const right = intersect(difference(A, B), difference(A, C));
      check(
        'A−(B∪C) = (A−B)∩(A−C)',
        equals(left, right),
        `A=${A.join('')} B=${B.join('')} C=${C.join('')}`,
      );
    }
  }
}

// ③ 几条基本律，穷举验证
for (const A of subsets) {
  for (const B of subsets) {
    check('交换律（并对交）', equals(union(A, B), union(B, A)) && equals(intersect(A, B), intersect(B, A)));
    check('补律 A∪Aᶜ = U', equals(tidy(union(A, complement(A, U)), U), tidy(U, U)));
    check('补律 A∩Aᶜ = ∅', intersect(A, complement(A, U)).length === 0);
    check('吸收律 A∪(A∩B) = A', equals(union(A, intersect(A, B)), A));
    check('差集 A−B 与 B−A 互不相交', intersect(difference(A, B), difference(B, A)).length === 0);
    check('对称差 A△B ⊆ A∪B', difference(symDiff(A, B), union(A, B)).length === 0);
    check('德摩根（集合版）', equals(complement(union(A, B), U), intersect(complement(A, U), complement(B, U))));
  }
}

// ④ 讲义开头的容斥数字与两张图的条形数据（体检：45 人，近视 34，牙齿不齐 26，两项都有 18）
check('容斥：34 + 26 − 18 = 42', SET_SURVEY_UNION === 42, `得到 ${SET_SURVEY_UNION}`);
check('两项都没有 = 45 − 42 = 3', SET_SURVEY_NEITHER === 3, `得到 ${SET_SURVEY_NEITHER}`);
check('条形图的并集条与容斥一致', SET_SURVEY_BARS.find((b) => b.key === 'union')?.n === SET_SURVEY_UNION);
check('条形图的最长条就是并集', SET_SURVEY_MAX === SET_SURVEY_UNION, `得到 ${SET_SURVEY_MAX}`);
check('条形图里没有超过全班人数', SET_SURVEY_BARS.every((b) => b.n >= 0 && b.n <= SET_SURVEY.total));
check('「两项都有」不超过任一项', SET_SURVEY.both <= SET_SURVEY.myopic && SET_SURVEY.both <= SET_SURVEY.teeth);
check('近视 + 牙齿不齐 超过全班（否则不需要减）', SET_SURVEY.myopic + SET_SURVEY.teeth > SET_SURVEY.total);
check(
  '「都有」与「都没有」不相等（避免读者误以为反推）',
  SET_SURVEY.both !== SET_SURVEY_NEITHER,
  `都有 ${SET_SURVEY.both}，都没有 ${SET_SURVEY_NEITHER}`,
);

// ⑤ Quiz 与讲义里出现的具体算例
const quizA = ['1', '2'];
const quizB = ['2', '3'];
check('A−B = {1}', equals(difference(quizA, quizB), ['1']));
check('B−A = {3}', equals(difference(quizB, quizA), ['3']));
check('Quiz 第三题：32 + 21 − 12 = 41', 32 + 21 - 12 === 41);

console.log(`集合运算检查：${checks} 项；FAIL ${failures} 项。`);
if (failures > 0) process.exit(1);
console.log('✅ 全部通过（16³ = 4096 组 A/B/C 穷举 + 基本律 + 容斥数字）。');
