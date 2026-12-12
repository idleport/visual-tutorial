/**
 * Python 编程第 2 章（字典与集合）回归。
 *
 * 直接 import src/components/figuresData.ts 的纯逻辑，不经过浏览器：
 *   ① 字典：五个操作的返回值与键数变化、同键覆盖与新增的分野、
 *      缺键时 d[k] 与 d.get 的差别、词频统计的推导步骤；
 *   ② 集合：去重、重复标记、交并差对称差的集合律与容斥，
 *      在小全集上穷举全部子集对。
 *
 * 运行：node --experimental-strip-types scripts/check-python-collections.mjs
 */
import {
  DICT_SAMPLE,
  DICT_OPS,
  DICT_OVERWRITE,
  DICT_MISSING,
  dictPut,
  dictDrop,
  dictPick,
  dictLiteral,
  PY_SET_LIST,
  PY_SET_DEDUP,
  PY_SET_A,
  PY_SET_B,
  PY_SET_OPS,
  PY_SET_FIND,
  pyUnique,
  pyDupMarks,
  pyIntersection,
  pyUnion,
  pyDifference,
  pySymmetricDifference,
  pySetLiteral,
} from '../src/components/figuresData.ts';

const errors = [];
let checks = 0;

function ok(cond, msg) {
  checks += 1;
  if (!cond) errors.push(msg);
}

function eq(actual, want, msg) {
  checks += 1;
  if (JSON.stringify(actual) !== JSON.stringify(want)) {
    errors.push(`${msg}：得到 ${JSON.stringify(actual)}，应为 ${JSON.stringify(want)}`);
  }
}

/** 集合是无序的，比较时按元素排序，不比顺序。 */
function asSet(items) {
  return [...items].sort();
}

/* ==================================================================
 * 一、字典
 * ================================================================== */

// 1. 示例字典的初始形态
{
  const keys = DICT_SAMPLE.map((p) => p[0]);
  ok(new Set(keys).size === keys.length, '字典：示例字典的键不唯一');
  eq(DICT_SAMPLE.length, 4, '字典：示例字典的键数');
  eq(dictLiteral(DICT_SAMPLE), "{'apple': 3, 'banana': 5, 'cherry': 2, 'date': 7}", '字典：字面量写法');
}

// 2. 五个操作：返回值、键数变化、键唯一性
{
  const expected = {
    set: {result: 'None', delta: 0},
    new: {result: 'None', delta: 1},
    pop: {result: '2', delta: -1},
    get: {result: '0', delta: 0},
    del: {result: 'None', delta: -1},
  };
  for (const op of DICT_OPS) {
    const out = op.apply(DICT_SAMPLE);
    eq(out.result, expected[op.key].result, `字典操作 ${op.code} 的返回值`);
    eq(out.next.length - DICT_SAMPLE.length, expected[op.key].delta, `字典操作 ${op.code} 的键数变化`);
    const nextKeys = out.next.map((p) => p[0]);
    ok(new Set(nextKeys).size === nextKeys.length, `字典操作 ${op.code} 之后键不再唯一`);
    ok(typeof out.note === 'string' && out.note.length > 0, `字典操作 ${op.code} 缺少说明`);
  }
}

// 3. 同键赋值只换值，新键赋值才加键
{
  const afterSet = dictPut(DICT_SAMPLE, 'apple', 9);
  eq(afterSet.length, DICT_SAMPLE.length, '字典：同键赋值不应改变键数');
  eq(afterSet.find((p) => p[0] === 'apple')[1], 9, '字典：同键赋值应换成新值');
  eq(afterSet.find((p) => p[0] === 'banana')[1], 5, '字典：同键赋值不应动其它键');
  eq(afterSet.find((p) => p[0] === 'cherry')[1], 2, '字典：同键赋值不应动其它键（cherry）');

  const afterNew = dictPut(DICT_SAMPLE, 'elderberry', 1);
  eq(afterNew.length, DICT_SAMPLE.length + 1, '字典：新键赋值应让键数加一');
  eq(afterNew.find((p) => p[0] === 'elderberry')[1], 1, '字典：新键赋值的初值');

  // 幂等：同一个键连续写两次，第二次仍是覆盖
  const twice = dictPut(dictPut(DICT_SAMPLE, 'apple', 9), 'apple', 4);
  eq(twice.length, DICT_SAMPLE.length, '字典：同键连续写两次不应增加键数');
  eq(twice.find((p) => p[0] === 'apple')[1], 4, '字典：同键连续写两次应以最后一次为准');
}

// 4. 删除与取值
{
  const dropped = dictDrop(DICT_SAMPLE, 'cherry');
  eq(dropped.length, DICT_SAMPLE.length - 1, '字典：del 之后的键数');
  ok(!dropped.some((p) => p[0] === 'cherry'), '字典：del 之后键仍在');

  eq(dictPick(DICT_SAMPLE, 'banana'), 5, '字典：dictPick 取已存在的键');
  eq(dictPick(DICT_SAMPLE, 'grape'), undefined, '字典：dictPick 取缺键应返回 undefined');
  eq(dictDrop(DICT_SAMPLE, 'grape'), DICT_SAMPLE, '字典：删一个不存在的键不应改变字典');
}

// 5. 缺键：d[k] 抛错，d.get 给默认值
{
  ok(DICT_MISSING.viaIndex.ok === false, '字典：d[k] 缺键应标记为抛错');
  ok(DICT_MISSING.viaGet.ok === true, '字典：d.get 缺键应标记为成功');
  eq(DICT_MISSING.viaGet.value, DICT_MISSING.defaultValue, '字典：d.get 的返回值应等于默认值');
  eq(DICT_MISSING.viaIndex.error, 'KeyError', '字典：d[k] 缺键的错误类型');

  // get 的默认值只在缺键时生效：键在表里时返回表里的值
  const getHit = DICT_OPS.find((o) => o.key === 'get');
  eq(getHit.apply(dictPut(DICT_SAMPLE, 'grape', 8)).result, '8', '字典：键在表里时 get 应返回表里的值');
  eq(getHit.apply(DICT_SAMPLE).result, '0', '字典：键不在表里时 get 应返回默认值');
}

// 6. 图 2 的对照：列表变长、字典不变，且覆盖的键确实换了值
{
  eq(DICT_OVERWRITE.listAfter.length, DICT_OVERWRITE.listBefore.length + 1, '字典覆盖：列表长度变化');
  eq(DICT_OVERWRITE.dictAfter.length, DICT_OVERWRITE.dictBefore.length, '字典覆盖：字典长度不应变化');
  eq(DICT_OVERWRITE.dictDelta, 0, '字典覆盖：dictDelta');
  eq(DICT_OVERWRITE.listDelta, 1, '字典覆盖：listDelta');

  const before = DICT_OVERWRITE.dictBefore.find((p) => p[0] === DICT_OVERWRITE.overwriteKey);
  const after = DICT_OVERWRITE.dictAfter.find((p) => p[0] === DICT_OVERWRITE.overwriteKey);
  ok(before && after, '字典覆盖：被覆盖的键在前后都应存在');
  eq(before?.[1], DICT_OVERWRITE.overwriteFrom, '字典覆盖：覆盖前的旧值');
  eq(after?.[1], DICT_OVERWRITE.overwriteTo, '字典覆盖：覆盖后的新值');
  ok(before?.[1] !== after?.[1], '字典覆盖：同键赋值后值应真的改变');
  eq(
    DICT_OVERWRITE.listAfter.filter((x) => x === DICT_OVERWRITE.overwriteKey).length,
    2,
    '字典覆盖：列表里被登记两次的那个值应出现两次',
  );
}

// 7. 词频统计的推导：count[w] = count.get(w, 0) + 1
{
  // 与讲义一致的推导式模拟：键不在表里时从 0 开始
  const wordCount = (words) => {
    const table = [];
    for (const w of words) {
      const at = table.findIndex((p) => p[0] === w);
      const cur = at >= 0 ? table[at][1] : 0; // 等价于 count.get(w, 0)
      if (at >= 0) table[at] = [w, cur + 1];
      else table.push([w, cur + 1]);
    }
    return table;
  };

  // 独立参照：排序后按相邻相同计数
  const reference = (words) => {
    const sorted = [...words].sort();
    const table = [];
    for (const w of sorted) {
      const at = table.findIndex((p) => p[0] === w);
      if (at >= 0) table[at][1] += 1;
      else table.push([w, 1]);
    }
    return table.map((p) => [p[0], p[1]]).sort((a, b) => (a[0] < b[0] ? -1 : 1));
  };

  const samples = [
    ['apple', 'banana', 'apple', 'cherry', 'banana', 'apple'],
    ['A', 'B', 'A', 'C', 'B', 'D'],
    ['x'],
    [],
    ['a', 'a', 'a'],
    ['m', 'n', 'm', 'o', 'n', 'm', 'p'],
  ];
  for (const words of samples) {
    const got = wordCount(words).map((p) => [p[0], p[1]]).sort((a, b) => (a[0] < b[0] ? -1 : 1));
    eq(got, reference(words), `词频推导：${JSON.stringify(words)} 的统计结果`);
    const total = got.reduce((sum, p) => sum + p[1], 0);
    eq(total, words.length, `词频推导：${JSON.stringify(words)} 的次数总和应等于元素个数`);
  }

  // 讲义里那组三行表：['apple', 'banana', 'apple']
  const step = wordCount(['apple', 'banana', 'apple']);
  eq(step.map((p) => p[1]).reduce((a, b) => a + b, 0), 3, '词频推导：讲义示例的总次数');
  eq(step.find((p) => p[0] === 'apple')[1], 2, '词频推导：讲义示例里 apple 的次数');
}

/* ==================================================================
 * 二、集合
 * ================================================================== */

// 1. 去重
{
  const uniq = pyUnique(PY_SET_LIST);
  eq(uniq, PY_SET_DEDUP, '集合：去重结果');
  ok(new Set(uniq).size === uniq.length, '集合：去重结果仍有重复');
  for (const v of uniq) ok(PY_SET_LIST.includes(v), `集合：去重结果里的 ${v} 不在原列表`);
  eq(uniq.length, PY_SET_LIST.length - 2, '集合：本例应去掉 2 个重复');

  // 空列表与无重复列表
  eq(pyUnique([]), [], '集合：空列表去重');
  eq(pyUnique(['a', 'b']), ['a', 'b'], '集合：无重复列表去重应原样保留');
}

// 2. 重复标记
{
  const marks = pyDupMarks(PY_SET_LIST);
  eq(marks.length, PY_SET_LIST.length, '集合：重复标记的行数');
  eq(marks.filter((m) => m.dup).length, 2, '集合：标为重复的个数');
  const firstSeen = new Set();
  marks.forEach((m, i) => {
    ok(!(m.dup && !firstSeen.has(m.value)), `集合：第 ${i + 1} 个 ${m.value} 第一次出现却被标为重复`);
    firstSeen.add(m.value);
  });
}

// 3. 四个运算的集合律（在小全集上穷举全部子集对）
{
  const universe = ['p', 'q', 'r', 's'];
  const subsets = [];
  for (let mask = 0; mask < 1 << universe.length; mask += 1) {
    subsets.push(universe.filter((_, i) => (mask >> i) & 1));
  }
  eq(subsets.length, 16, '集合：4 元素全集的子集个数');

  let pairs = 0;
  for (const A of subsets) {
    for (const B of subsets) {
      pairs += 1;
      const inter = pyIntersection(A, B);
      const union = pyUnion(A, B);
      const diff = pyDifference(A, B);
      const sym = pySymmetricDifference(A, B);

      ok(inter.every((v) => A.includes(v) && B.includes(v)), `集合：交集元素不在两边都有（${A}/${B}）`);
      ok(union.every((v) => A.includes(v) || B.includes(v)), `集合：并集元素两边都没有（${A}/${B}）`);
      ok(diff.every((v) => A.includes(v) && !B.includes(v)), `集合：差集元素不满足「只在 A」（${A}/${B}）`);
      ok(sym.every((v) => (A.includes(v) || B.includes(v)) && !(A.includes(v) && B.includes(v))),
        `集合：对称差元素归属不对（${A}/${B}）`);

      ok(union.length === A.length + B.length - inter.length, `集合：容斥 |A|+|B|-|A∩B|（${A}/${B}）`);
      ok(sym.length === union.length - inter.length, `集合：|A^B| = |A∪B| - |A∩B|（${A}/${B}）`);
      ok(new Set(inter).size === inter.length, `集合：交集有重复（${A}/${B}）`);
      ok(new Set(union).size === union.length, `集合：并集有重复（${A}/${B}）`);
      // 交换律：集合运算与顺序无关（集合无序，比的是元素而不是排列）
      eq(asSet(pyIntersection(B, A)), asSet(inter), `集合：交集不满足交换律（${A}/${B}）`);
      eq(asSet(pyUnion(B, A)), asSet(union), `集合：并集不满足交换律（${A}/${B}）`);
    }
  }
  eq(pairs, 256, '集合：穷举的子集对数量');
}

// 4. 图 2 的四个运算与函数一致
{
  const inter = pyIntersection(PY_SET_A, PY_SET_B);
  const union = pyUnion(PY_SET_A, PY_SET_B);
  const diff = pyDifference(PY_SET_A, PY_SET_B);
  const sym = pySymmetricDifference(PY_SET_A, PY_SET_B);
  const want = {inter, union, diff, symdiff: sym};
  for (const op of PY_SET_OPS) {
    eq(asSet(op.values), asSet(want[op.key]), `集合：图上 ${op.code} 的结果`);
  }
  eq(pySetLiteral(PY_SET_A), "{'apple', 'banana', 'cherry', 'date'}", '集合：字面量写法');
}

// 5. 查找比较次数
{
  eq(PY_SET_FIND.listComparisons, PY_SET_A.indexOf(PY_SET_FIND.target) + 1, '集合：列表查找的比较次数');
  ok(PY_SET_FIND.listComparisons <= PY_SET_A.length, '集合：比较次数超过列表长度');
  eq(PY_SET_FIND.setComparisons, 1, '集合：集合判定的比较次数');
}

/* ==================================================================
 * 汇总
 * ================================================================== */

if (errors.length > 0) {
  console.error(`\nPython 第 2 章回归：${checks - errors.length}/${checks} 项通过，${errors.length} 项失败\n`);
  for (const msg of errors) console.error(`  ✗ ${msg}`);
  process.exit(1);
}
console.log(`Python 第 2 章回归：${checks}/${checks} 项断言通过（字典 + 集合）`);
