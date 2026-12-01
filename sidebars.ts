import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';
import {catalogCourses} from './src/data/course';

// 每个教程一个独立侧边栏，只包含它自己，互不混在一起。
// 子分组可折叠；Docusaurus 会自动展开当前文档所在分组并高亮当前文档。

const mathSidebar: SidebarsConfig['math'] = [
  {type: 'doc', id: 'partial-derivatives/intro', label: '教程导览'},
  {
    type: 'category',
    label: '① 先建立直觉',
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
    label: '③ 从局部到整体',
    collapsed: true,
    items: [
      'partial-derivatives/differentiability',
      'partial-derivatives/gradient',
    ],
  },
  {
    type: 'category',
    label: '④ 应用与检验',
    collapsed: true,
    items: [
      'partial-derivatives/applications',
      'partial-derivatives/pitfalls',
      'partial-derivatives/lab',
    ],
  },
  {
    type: 'category',
    label: '⑤ 全微分',
    collapsed: true,
    items: [
      'partial-derivatives/total-intro',
      'partial-derivatives/total-def',
      'partial-derivatives/total-computation',
      'partial-derivatives/total-approx',
      'partial-derivatives/total-review',
    ],
  },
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
    label: '① 数据的表示与存储',
    collapsed: true,
    items: ['cs-arch/data-representation', 'cs-arch/memory-hierarchy'],
  },
  {
    type: 'category',
    label: '② 指令与执行',
    collapsed: true,
    items: ['cs-arch/instruction-execution'],
  },
];

const jsSidebar: SidebarsConfig['js'] = [
  {type: 'doc', id: 'javascript/intro', label: '导览 · 异步是什么'},
  {
    type: 'category',
    label: '① 运行时模型',
    collapsed: true,
    items: ['javascript/event-loop'],
  },
  {
    type: 'category',
    label: '② 异步写法',
    collapsed: true,
    items: ['javascript/promise', 'javascript/async-await'],
  },
  {
    type: 'category',
    label: '③ 并发与错误处理',
    collapsed: true,
    items: ['javascript/concurrency', 'javascript/error-handling'],
  },
];

// 规划中的教程：每套一个独立侧边栏，只放它自己，不与其它教程混在一起。
// 侧边栏 id 取 course.key；将来补齐章节时，把对应 doc id 加进该教程这一条即可。
const plannedSidebars = Object.fromEntries(
  catalogCourses
    .filter((course) => course.status === 'coming-soon')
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
  ...plannedSidebars,
};

export default sidebars;
