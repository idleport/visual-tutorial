/**
 * PyRunner 的示例代码与期望输出——单一数据源。
 *
 * 拆成零 import 的纯数据模块，是为了让两边都能读：
 *   · `src/components/PyRunner.tsx`（浏览器里渲染示例 chip）
 *   · `scripts/check_py_runner.mjs`（Node 里跑回归，`pnpm verify:python`）
 * 组件是 .tsx、带 React，Node 直接 import 不了，所以数据必须单独放这儿。
 *
 * `expect` 是 MicroPython 与 CPython **都必须**逐行打印出来的内容；
 * `raises` 写这段代码该抛的异常类型（此时 `expect` 只覆盖抛出前已打印的行）。
 * 校验脚本会同时跑 MicroPython 与系统 python3，两边对上才算过——
 * 只对 MicroPython 对上，可能只是两家一起错。
 */

export type PyPreset = {
  label: string;
  code: string;
  expect: string[];
  raises?: string;
};

export const PY_PRESETS: PyPreset[] = [
  {
    label: 'append 返回 None',
    code: `fruits = ['apple', 'banana', 'cherry']
result = fruits.append('date')
print('append 的返回值：', result)
print('列表本身变了：', fruits)`,
    expect: [
      'append 的返回值： None',
      "列表本身变了： ['apple', 'banana', 'cherry', 'date']",
    ],
  },
  {
    label: '改名不改值：别名 vs 副本',
    code: `a = [1, 2, 3]
b = a        # 别名：同一个列表
c = a[:]     # 副本：新列表
b.append(4)
print('a =', a)
print('c =', c)`,
    expect: ['a = [1, 2, 3, 4]', 'c = [1, 2, 3]'],
  },
  {
    label: '切片停在下标之前',
    code: `nums = [0, 1, 2, 3, 4, 5, 6, 7]
print(nums[1:4])
print(nums[::2])
print(nums[::-1])
print(nums[3:1])`,
    expect: ['[1, 2, 3]', '[0, 2, 4, 6]', '[7, 6, 5, 4, 3, 2, 1, 0]', '[]'],
  },
  {
    label: '列表推导式',
    code: `squares = [n * n for n in range(1, 6)]
print(squares)
pairs = [(n, p) for n in (1, 2) for p in ('a', 'b')]
print(pairs)`,
    expect: ['[1, 4, 9, 16, 25]', "[(1, 'a'), (1, 'b'), (2, 'a'), (2, 'b')]"],
  },
  {
    label: '故意踩坑：索引越界',
    code: `nums = [10, 20, 30]
print(nums[3])`,
    expect: [],
    raises: 'IndexError',
  },
];

/**
 * 第 1 章「变量、数据类型与运算」的示例。
 *
 * 和 PY_PRESETS 一样受 `pnpm verify:python` 双端校验（MicroPython + CPython）。
 * 单独一组，是为了让第 1 章的讲义不必展示第 2 章的列表片段。
 */
export const PY_BASICS_PRESETS: PyPreset[] = [
  {
    label: '名字是标签，不是盒子',
    code: `a = 1
b = a        # b 也指向 1
a = a + 1    # 先算出新对象 2，再把 a 改指过去
print('a =', a)
print('b =', b)`,
    expect: ['a = 2', 'b = 1'],
  },
  {
    label: '/ 与 // 与 %',
    code: `print(7 / 2)
print(7 // 2)
print(7 % 2)
print(-7 // 2)
print(-7 % 2)
print(divmod(7, 2))`,
    expect: ['3.5', '3', '1', '-4', '1', '(3, 1)'],
  },
  {
    label: '0.1 + 0.2 不等于 0.3',
    code: `print(0.1 + 0.2)
print(0.1 + 0.2 == 0.3)
print(abs(0.1 + 0.2 - 0.3))`,
    expect: ['0.30000000000000004', 'False', '5.551115123125783e-17'],
  },
  {
    label: '字符串不能原地改',
    code: `s = 'hello'
try:
    s[0] = 'H'
except TypeError:
    print('TypeError：字符串不能改')
print(s.upper())
print(s)`,
    expect: ['TypeError：字符串不能改', 'HELLO', 'hello'],
  },
  {
    label: '布尔值与空值',
    code: `print(bool(''), bool('0'), bool(0), bool(0.0))
print(0 or 'fallback')
print('' and 'never')
print(True + True)`,
    expect: ['False True False False', 'fallback', '', '2'],
  },
  {
    label: '优先级与结合方向',
    code: `print(-2 ** 2)
print(2 ** 3 ** 2)
print((2 ** 3) ** 2)
print(2 ** -1)`,
    expect: ['-4', '512', '64', '0.5'],
  },
  {
    label: '故意踩坑：int("12.5")',
    code: `print(int('12.5'))`,
    expect: [],
    raises: 'ValueError',
  },
];
