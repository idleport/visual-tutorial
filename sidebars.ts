import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';
import {catalogCourses} from './src/data/course';

// 每个教程一个独立侧边栏，只包含它自己，互不混在一起。
// 子分组可折叠；Docusaurus 会自动展开当前文档所在分组并高亮当前文档。

const mathSidebar: SidebarsConfig['math'] = [
  {type: 'doc', id: 'partial-derivatives/intro', label: '教程导览'},
  {
    type: 'category',
    label: '第 1 章 · 函数与极限',
    collapsed: true,
    items: [
      {
        type: 'doc',
        id: 'partial-derivatives/c01-functions-limits',
        label: '本章导览',
      },
      {
        type: 'category',
        label: '① 函数：把关系变成机器',
        collapsed: true,
        items: [
          'partial-derivatives/functions-limits/function',
          'partial-derivatives/functions-limits/elementary-functions',
        ],
      },
      {
        type: 'category',
        label: '② 极限：无限靠近',
        collapsed: true,
        items: [
          'partial-derivatives/functions-limits/sequence-limit',
          'partial-derivatives/functions-limits/function-limit',
          'partial-derivatives/functions-limits/limit-laws',
          'partial-derivatives/functions-limits/two-important-limits',
        ],
      },
      {
        type: 'category',
        label: '③ 连续：极限等于函数值',
        collapsed: true,
        items: [
          'partial-derivatives/functions-limits/continuity',
          'partial-derivatives/functions-limits/closed-interval',
        ],
      },
      {
        type: 'category',
        label: '④ 检验与拓展',
        collapsed: true,
        items: ['partial-derivatives/functions-limits/limits-review'],
      },
    ],
  },
  {type: 'doc', id: 'partial-derivatives/c02-derivative-differential', label: '第 2 章 · 导数与微分'},
  {type: 'doc', id: 'partial-derivatives/c03-mean-value', label: '第 3 章 · 微分中值定理与导数应用'},
  {type: 'doc', id: 'partial-derivatives/c04-indefinite-integral', label: '第 4 章 · 不定积分'},
  {type: 'doc', id: 'partial-derivatives/c05-definite-integral', label: '第 5 章 · 定积分及其应用'},
  {type: 'doc', id: 'partial-derivatives/c06-differential-equations', label: '第 6 章 · 微分方程'},
  {type: 'doc', id: 'partial-derivatives/c07-vectors-geometry', label: '第 7 章 · 向量代数与空间解析几何'},
  {
    type: 'category',
    label: '第 8 章 · 多元函数微分学',
    collapsed: true,
    items: [
      {
        type: 'category',
        label: '① 偏导数的直觉',
        collapsed: true,
        items: ['partial-derivatives/slice', 'partial-derivatives/definition'],
      },
      {
        type: 'category',
        label: '② 几何与计算',
        collapsed: true,
        items: [
          'partial-derivatives/geometry',
          'partial-derivatives/computation',
          'partial-derivatives/higher-order',
        ],
      },
      {
        type: 'category',
        label: '③ 全微分与可微',
        collapsed: true,
        items: ['partial-derivatives/total-def', 'partial-derivatives/differentiability'],
      },
      {
        type: 'category',
        label: '④ 复合函数求导与全微分计算',
        collapsed: true,
        items: ['partial-derivatives/chain-rule', 'partial-derivatives/total-computation'],
      },
      {
        type: 'category',
        label: '⑤ 全微分的应用与自测',
        collapsed: true,
        items: ['partial-derivatives/total-approx', 'partial-derivatives/total-review'],
      },
      {
        type: 'category',
        label: '⑥ 方向导数、梯度与极值',
        collapsed: true,
        items: ['partial-derivatives/gradient', 'partial-derivatives/applications'],
      },
      {
        type: 'category',
        label: '⑦ 检验与拓展',
        collapsed: true,
        items: ['partial-derivatives/pitfalls', 'partial-derivatives/lab'],
      },
    ],
  },
  {type: 'doc', id: 'partial-derivatives/c09-multiple-integrals', label: '第 9 章 · 重积分'},
  {type: 'doc', id: 'partial-derivatives/c10-line-surface-integrals', label: '第 10 章 · 曲线积分与曲面积分'},
  {type: 'doc', id: 'partial-derivatives/c11-infinite-series', label: '第 11 章 · 无穷级数'},
];

const mlSidebar: SidebarsConfig['ml'] = [
  {type: 'doc', id: 'ML/introduce', label: '导览 · 学什么'},
  {
    type: 'category',
    label: '① 监督学习与目标',
    collapsed: true,
    items: ['ML/supervised', 'ML/loss'],
  },
  {
    type: 'category',
    label: '② 优化算法',
    collapsed: true,
    items: ['ML/gradient-descent'],
  },
];

const pydataSidebar: SidebarsConfig['pydata'] = [
  {
    type: 'category',
    label: '① NumPy · 数值计算',
    collapsed: true,
    items: [
      'python-data/numpy-cheatsheet',
      'python-data/numpy-concepts',
      'python-data/numpy-practice',
    ],
  },
  {
    type: 'category',
    label: '② Pandas · 表格处理',
    collapsed: true,
    items: [
      'python-data/pandas-cheatsheet',
      'python-data/pandas-concepts',
      'python-data/pandas-practice',
    ],
  },
  {
    type: 'category',
    label: '③ Matplotlib · 可视化',
    collapsed: true,
    items: [
      'python-data/matplotlib-cheatsheet',
      'python-data/matplotlib-concepts',
      'python-data/matplotlib-practice',
    ],
  },
];

const csarchSidebar: SidebarsConfig['csarch'] = [
  {type: 'doc', id: 'cs-arch/intro', label: '导览 · 一台计算机'},
  {
    type: 'category',
    label: '第 1 章 · 数据的表示',
    collapsed: true,
    items: [
      'cs-arch/data-representation-intro',
      'cs-arch/data-representation',
      'cs-arch/fractions',
      'cs-arch/checksum',
    ],
  },
  {
    type: 'category',
    label: '第 2 章 · 运算方法与运算器',
    collapsed: true,
    items: [
      'cs-arch/arithmetic',
      'cs-arch/add-sub',
      'cs-arch/shift',
      'cs-arch/multiplier',
      'cs-arch/divider-alu',
    ],
  },
  {
    type: 'category',
    label: '第 3 章 · 存储系统',
    collapsed: true,
    items: [
      'cs-arch/memory-intro',
      'cs-arch/memory-hierarchy',
      'cs-arch/main-memory',
      'cs-arch/virtual-memory',
      'cs-arch/replacement-write',
    ],
  },
  {
    type: 'category',
    label: '第 4 章 · 指令系统',
    collapsed: true,
    items: [
      'cs-arch/instruction-intro',
      'cs-arch/addressing',
      'cs-arch/addressing-modes',
      'cs-arch/instruction-execution',
      'cs-arch/opcode-risc',
    ],
  },
  {
    type: 'category',
    label: '第 5 章 · CPU 与流水线',
    collapsed: true,
    items: [
      'cs-arch/cpu',
      'cs-arch/single-cycle',
      'cs-arch/multi-cycle',
      'cs-arch/controller',
      'cs-arch/pipeline',
      'cs-arch/speedup',
    ],
  },
  {
    type: 'category',
    label: '第 6 章 · 总线与 I/O',
    collapsed: true,
    items: [
      'cs-arch/bus-io',
      'cs-arch/bus-structure',
      'cs-arch/arbitration',
      'cs-arch/io-modes',
      'cs-arch/interrupt',
      'cs-arch/dma-channel',
    ],
  },
];

const jsSidebar: SidebarsConfig['js'] = [
  'javascript/intro',
  {
    type: 'category',
    label: '① 语言基础',
    collapsed: true,
    items: [
      'javascript/module-basics',
      'javascript/jsb-01-variables-types',
      'javascript/jsb-02-operators-equality',
      'javascript/jsb-03-conditionals',
      'javascript/jsb-04-loops',
      'javascript/jsb-05-strings-numbers',
    ],
  },
  {
    type: 'category',
    label: '② 函数与作用域',
    collapsed: true,
    items: [
      'javascript/module-functions',
      'javascript/fn-01-definition',
      'javascript/fn-02-parameters',
      'javascript/fn-03-arrow-this',
      'javascript/fn-04-scope-closure',
      'javascript/fn-05-higher-order',
    ],
  },
  {
    type: 'category',
    label: '③ 对象与原型',
    collapsed: true,
    items: [
      'javascript/module-objects',
      'javascript/obj-01-properties',
      'javascript/obj-02-destructuring',
      'javascript/obj-03-prototype',
      'javascript/obj-04-class',
      'javascript/obj-05-json-object',
    ],
  },
  {
    type: 'category',
    label: '④ 数组与集合',
    collapsed: true,
    items: [
      'javascript/module-collections',
      'javascript/arr-01-basics',
      'javascript/arr-02-map-filter-reduce',
      'javascript/arr-03-find-sort',
      'javascript/arr-04-map-set',
      'javascript/arr-05-iterators',
    ],
  },
  {
    type: 'category',
    label: '⑤ 异步',
    collapsed: true,
    items: [
      'javascript/module-async',
      'javascript/event-loop',
      'javascript/promise',
      'javascript/async-await',
      'javascript/concurrency',
      'javascript/error-handling',
    ],
  },
  'javascript/module-browser',
  'javascript/module-engineering',
];

// 离散数学：7 个章节各是一篇独立文档，与「教程导览」平级列出，不再多套一层分类。
// 章序对齐 Rosen《离散数学及其应用》第 8 版的相对次序（逻辑 → 集合 → 数论 → 归纳 → 计数 → 关系 → 图/树）。
const discreteMathSidebar: SidebarsConfig['discrete-math'] = [
  {type: 'doc', id: 'courses/discrete-math', label: '教程导览'},
  {
    type: 'category',
    label: '第 1 章 · 命题逻辑与证明方法',
    collapsed: true,
    items: [
      {type: 'doc', id: 'courses/discrete-math/logic', label: '本章导览'},
      'courses/discrete-math/logic/propositions',
      'courses/discrete-math/logic/equivalences',
      'courses/discrete-math/logic/predicates',
      'courses/discrete-math/logic/nested-quantifiers',
      'courses/discrete-math/logic/rules-of-inference',
      'courses/discrete-math/logic/proof-intro',
      'courses/discrete-math/logic/proof-strategies',
    ],
  },
  {
    type: 'category',
    label: '第 2 章 · 集合与函数',
    collapsed: true,
    items: [
      {type: 'doc', id: 'courses/discrete-math/sets', label: '本章导览'},
      'courses/discrete-math/sets/set-basics',
      'courses/discrete-math/sets/set-operations',
    ],
  },
  'courses/discrete-math/number-theory',
  'courses/discrete-math/induction',
  'courses/discrete-math/combinatorics',
  'courses/discrete-math/relations',
  'courses/discrete-math/graph',
];

// Python 编程：第 2 章已拆出小节（2.1 列表），其余章暂为单页。
const pythonSidebar: SidebarsConfig['python'] = [
  {type: 'doc', id: 'courses/python', label: '教程导览'},
  {type: 'doc', id: 'courses/python/basics', label: '第 1 章 · 变量、数据类型与运算'},
  {
    type: 'category',
    label: '第 2 章 · 列表、字典与集合',
    collapsed: true,
    items: [
      {type: 'doc', id: 'courses/python/collections', label: '本章导览'},
      'courses/python/collections/lists',
    ],
  },
  {type: 'doc', id: 'courses/python/control-flow', label: '第 3 章 · 条件、循环与函数'},
  {type: 'doc', id: 'courses/python/modules-files', label: '第 4 章 · 模块、包与文件读写'},
  {type: 'doc', id: 'courses/python/errors', label: '第 5 章 · 异常处理与调试'},
  {type: 'doc', id: 'courses/python/project', label: '第 6 章 · 综合小项目'},
];

// 线性代数：导览 + 8 章（章是单页，后续拆小节时再把章改成 category）。
// 线性代数 / 概率论：章级目录（用户 2026-12-12 选 B——不建节页，主题列在章页表格里）。
// 章节划分与标题均由本站自拟，不照着某本教材的目录走（用户 2026-12-12 版权要求）。
const linearAlgebraSidebar: SidebarsConfig['linear-algebra'] = [
  {type: 'doc', id: 'courses/linear-algebra', label: '教程导览'},
  'courses/linear-algebra/linear-equations',
  'courses/linear-algebra/matrix-algebra',
  'courses/linear-algebra/vector-spaces',
  'courses/linear-algebra/determinants',
  'courses/linear-algebra/eigenvalues',
  'courses/linear-algebra/orthogonality',
  'courses/linear-algebra/symmetric-quadratic',
  'courses/linear-algebra/applications',
];

const probabilitySidebar: SidebarsConfig['probability'] = [
  {type: 'doc', id: 'courses/probability', label: '教程导览'},
  'courses/probability/basics',
  'courses/probability/random-variables',
  'courses/probability/distributions',
  'courses/probability/expectation',
  'courses/probability/inference',
  'courses/probability/regression',
];

// 规划中的教程：每套一个独立侧边栏，只放它自己，不与其它教程混在一起。
// 侧边栏 id 取 course.key；将来补齐章节时，把对应 doc id 加进该教程这一条即可。
// 已经有手写多章侧边栏的教程，不再走「单页」自动生成。
// 加一门多章课：在这里登记 key，并像上面那样写一个 <key>Sidebar。
const multiDocCourseKeys = ['discrete-math', 'python', 'linear-algebra', 'probability'];

const plannedSidebars = Object.fromEntries(
  catalogCourses
    .filter((course) => course.status === 'coming-soon' &&
      !multiDocCourseKeys.includes(course.key))
    .map((course) => [
      course.key,
      [{type: 'doc' as const, id: course.href.replace(/^\/docs\//, '')}],
    ]),
) as SidebarsConfig;

const sidebars: SidebarsConfig = {
  math: mathSidebar,
  ml: mlSidebar,
  pydata: pydataSidebar,
  csarch: csarchSidebar,
  js: jsSidebar,
  'discrete-math': discreteMathSidebar,
  python: pythonSidebar,
  'linear-algebra': linearAlgebraSidebar,
  probability: probabilitySidebar,
  ...plannedSidebars,
};

export default sidebars;
