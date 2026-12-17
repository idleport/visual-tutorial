// 教程网站的数据模型：四个模块（高等数学、机器学习、Python 数据科学工具、计算机组成原理）
// 首页的模块卡、教程卡、实验卡都从这里读取。

export type GroupKey = 'foundation' | 'programming' | 'data-ai' | 'web' | 'systems' | 'tooling';

export type CourseGroup = {
  key: GroupKey;
  title: string;
  desc: string;
  accent: 'indigo' | 'sky' | 'teal' | 'amber' | 'rose' | 'emerald';
};

// 按用途场景分组：从数理基础，到编程入门、数据分析与 AI、Web 开发、计算机系统。
export const courseGroups: CourseGroup[] = [
  {key: 'foundation', title: '数理基础', desc: '先把数学底子打牢，后面的语言、数据与算法都靠它。', accent: 'indigo'},
  {key: 'programming', title: '编程入门', desc: '从一门语言开始，把想法写成能运行的代码。', accent: 'sky'},
  {key: 'data-ai', title: '数据分析与 AI', desc: '处理数据、看清规律，让机器从数据里学东西。', accent: 'teal'},
  {key: 'web', title: 'Web 开发', desc: '做能在浏览器里跑、能被别人访问的产品。', accent: 'amber'},
  {key: 'systems', title: '计算机系统', desc: '理解程序背后的硬件、网络与数据存储。', accent: 'rose'},
  {key: 'tooling', title: '工具与工程化', desc: 'Git、Docker、Linux——把代码管起来、跑起来、部署出去的基本功。', accent: 'emerald'},
];

export type ModuleKey = 'math' | 'ml' | 'pydata' | 'csarch' | 'js' | 'python' | 'discrete-math';

export type Module = {
  key: ModuleKey;
  no: string;
  title: string;
  subtitle: string;
  desc: string;
  href: string;
  count: number;
  unit: string;
  accent: 'indigo' | 'teal' | 'amber' | 'rose' | 'sky';
  symbol: string;
  group: GroupKey;
  tags: string[];
};

export const modules: Module[] = [
  {
    key: 'math',
    group: 'foundation',
    no: '01',
    title: '高等数学',
    subtitle: '从函数极限到多元微积分',
    desc: '按整门高等数学的顺序补齐：从函数与极限、导数与微分，到积分、微分方程、级数与多元微积分（含全微分与多元复合函数求导）。',
    href: '/docs/',
    count: 28,
    unit: '讲',
    accent: 'indigo',
    symbol: '∂',
    tags: ['函数极限', '导数与微分', '积分', '多元微积分'],
  },
  {
    key: 'discrete-math',
    group: 'foundation',
    no: '02',
    title: '离散数学',
    subtitle: '逻辑、集合与证明',
    desc: '从命题逻辑与证明方法起步，把「一句话怎么算真假」「一堆东西怎么当整体」讲透；第 1 章全节与 2.1–2.3 已上线。',
    href: '/docs/courses/discrete-math',
    count: 12,
    unit: '讲',
    accent: 'indigo',
    symbol: '∀',
    tags: ['命题逻辑', '证明方法', '集合', '幂集'],
  },
  {
    key: 'ml',
    group: 'data-ai',
    no: '02',
    title: '机器学习',
    subtitle: '从数据里学规律',
    desc: '从监督学习的基本设定出发，认识损失函数与梯度下降——用高等数学里练过的偏导和梯度，看懂机器怎样「学习」。',
    href: '/docs/ml/intro',
    count: 4,
    unit: '讲',
    accent: 'teal',
    symbol: '∇',
    tags: ['监督学习', '损失函数', '梯度下降'],
  },
  {
    key: 'pydata',
    group: 'data-ai',
    no: '03',
    title: 'Python 数据科学工具',
    subtitle: 'NumPy · Pandas · Matplotlib',
    desc: '把常用操作放在最前面：NumPy 算数组、Pandas 处理表格、Matplotlib 画成图。三件套串起来，就是一次完整的数据分析。',
    href: '/docs/pydata/numpy-cheatsheet',
    count: 9,
    unit: '讲',
    accent: 'amber',
    symbol: 'py',
    tags: ['NumPy', 'Pandas', 'Matplotlib'],
  },
  {
    key: 'csarch',
    group: 'systems',
    no: '04',
    title: '计算机组成原理',
    subtitle: '从 0 和 1 到 CPU',
    desc: '用实验台看懂机器里只有 0 和 1 时怎样表示负数与小数、缓存为什么能让程序变快、一条指令在 CPU 里走过哪几步。',
    href: '/docs/csarch/intro',
    count: 6,
    unit: '讲',
    accent: 'rose',
    symbol: 'CPU',
    tags: ['补码', '缓存', '指令周期'],
  },
  {
    key: 'js',
    group: 'web',
    no: '05',
    title: 'JavaScript',
    subtitle: '从语言基础到异步与工程化',
    desc: '按整个教程的顺序补齐 JavaScript：从变量、函数、对象等语言基础，到异步与 DOM，再到模块与工程化。',
    href: '/docs/js/',
    count: 26,
    unit: '讲',
    accent: 'sky',
    symbol: 'JS',
    tags: ['语言基础', '异步', 'DOM', '工程化'],
  },
  {
    key: 'python',
    group: 'programming',
    no: '06',
    title: 'Python 编程',
    subtitle: '从语法到数据结构',
    desc: '从变量与类型起步，先把最常用的容器讲透：列表的下标与切片、字典的键值、集合的去重，最后拼成一个能跑的小项目。',
    href: '/docs/courses/python',
    count: 17,
    unit: '讲',
    accent: 'sky',
    symbol: 'Py',
    tags: ['数据类型', '列表', '字典', '函数与模块'],
  },
];

export type Chapter = {
  no: string;
  title: string;
  subtitle: string;
  href: string;
  minutes: number;
  tag: '直觉' | '定义' | '几何' | '计算' | '进阶' | '概念' | '应用' | '自测' | '动手';
};

// 高等数学模块：偏导数 + 全微分 + 多元复合函数求导，共 16 讲
export const chapters: Chapter[] = [
  {
    no: '01',
    title: '切片',
    subtitle: '把二元函数变回一元函数',
    href: '/docs/slice',
    minutes: 15,
    tag: '直觉',
  },
  {
    no: '02',
    title: '定义与记号',
    subtitle: '把「冻结」写成极限',
    href: '/docs/definition',
    minutes: 20,
    tag: '定义',
  },
  {
    no: '03',
    title: '几何意义',
    subtitle: '两条切线张成一张平面',
    href: '/docs/geometry',
    minutes: 18,
    tag: '几何',
  },
  {
    no: '04',
    title: '计算法则',
    subtitle: '把另一个字母当常数',
    href: '/docs/computation',
    minutes: 25,
    tag: '计算',
  },
  {
    no: '05',
    title: '高阶偏导',
    subtitle: '先横后竖，还是先竖后横？',
    href: '/docs/higher-order',
    minutes: 18,
    tag: '进阶',
  },
  {
    no: '06',
    title: '全微分：定义与线性主部',
    subtitle: 'dz 凭什么代表 Δz',
    href: '/docs/total-def',
    minutes: 20,
    tag: '定义',
  },
  {
    no: '07',
    title: '偏导 ≠ 可微',
    subtitle: '两条切片看不到整个邻域',
    href: '/docs/differentiability',
    minutes: 22,
    tag: '概念',
  },
  {
    no: '08',
    title: '多元复合函数求导法则',
    subtitle: '沿每条路径乘起来，再相加',
    href: '/docs/chain-rule',
    minutes: 20,
    tag: '计算',
  },
  {
    no: '09',
    title: '隐函数求导公式',
    subtitle: '不解出 y，也能求 y′',
    href: '/docs/implicit-function',
    minutes: 18,
    tag: '计算',
  },
  {
    no: '10',
    title: '全微分计算与形式不变性',
    subtitle: '怎么写都对的漂亮性质',
    href: '/docs/total-computation',
    minutes: 16,
    tag: '计算',
  },
  {
    no: '11',
    title: '近似与误差传播',
    subtitle: '偏导就是误差的灵敏度',
    href: '/docs/total-approx',
    minutes: 18,
    tag: '应用',
  },
  {
    no: '12',
    title: '全微分专项自测',
    subtitle: '把坑排一遍，再做套题',
    href: '/docs/total-review',
    minutes: 20,
    tag: '自测',
  },
  {
    no: '13',
    title: '梯度',
    subtitle: '把两个偏导装进一个箭头',
    href: '/docs/gradient',
    minutes: 20,
    tag: '应用',
  },
  {
    no: '14',
    title: '应用',
    subtitle: '切平面、误差与极值',
    href: '/docs/applications',
    minutes: 22,
    tag: '应用',
  },
  {
    no: '15',
    title: '易错点 & 自测',
    subtitle: '十个坑与一套综合题',
    href: '/docs/pitfalls',
    minutes: 25,
    tag: '自测',
  },
  {
    no: '16',
    title: 'GeoGebra 工坊',
    subtitle: '自己切一刀',
    href: '/docs/lab',
    minutes: 15,
    tag: '动手',
  },
];

// 机器学习模块：4 讲入门
export type MLLesson = {
  no: string;
  title: string;
  subtitle: string;
  href: string;
  minutes: number;
  tag: '导览' | '概念' | '数学' | '算法';
};

export const mlLessons: MLLesson[] = [
  {
    no: '00',
    title: '导览',
    subtitle: '机器学习到底在学什么',
    href: '/docs/ml/intro',
    minutes: 10,
    tag: '导览',
  },
  {
    no: '01',
    title: '监督学习',
    subtitle: '从例子里找规律',
    href: '/docs/ml/supervised',
    minutes: 18,
    tag: '概念',
  },
  {
    no: '02',
    title: '损失函数',
    subtitle: '怎样算「猜得准」',
    href: '/docs/ml/loss',
    minutes: 20,
    tag: '数学',
  },
  {
    no: '03',
    title: '梯度下降',
    subtitle: '沿最陡的方向下山',
    href: '/docs/ml/gradient-descent',
    minutes: 22,
    tag: '算法',
  },
];

export type PyDataLesson = {
  no: string;
  title: string;
  subtitle: string;
  href: string;
  minutes: number;
  tag: '速查' | '概念' | '实战';
};

// Python 数据科学工具：每个库 3 讲（速查 / 概念 / 实战）
export const pydataLessons: PyDataLesson[] = [
  {
    no: '01',
    title: 'NumPy 速查',
    subtitle: '建数组、切片、运算、统计、广播',
    href: '/docs/pydata/numpy-cheatsheet',
    minutes: 12,
    tag: '速查',
  },
  {
    no: '02',
    title: 'NumPy 概念',
    subtitle: '为什么它这么快',
    href: '/docs/pydata/numpy-concepts',
    minutes: 16,
    tag: '概念',
  },
  {
    no: '03',
    title: 'NumPy 实战',
    subtitle: '一次小数据任务',
    href: '/docs/pydata/numpy-practice',
    minutes: 14,
    tag: '实战',
  },
  {
    no: '04',
    title: 'Pandas 速查',
    subtitle: '读表、选行列、筛选、分组、缺失值',
    href: '/docs/pydata/pandas-cheatsheet',
    minutes: 12,
    tag: '速查',
  },
  {
    no: '05',
    title: 'Pandas 概念',
    subtitle: 'Series、索引与对齐',
    href: '/docs/pydata/pandas-concepts',
    minutes: 16,
    tag: '概念',
  },
  {
    no: '06',
    title: 'Pandas 实战',
    subtitle: '一份销售数据清洗',
    href: '/docs/pydata/pandas-practice',
    minutes: 15,
    tag: '实战',
  },
  {
    no: '07',
    title: 'Matplotlib 速查',
    subtitle: '折线、柱状、散点、子图、保存',
    href: '/docs/pydata/matplotlib-cheatsheet',
    minutes: 12,
    tag: '速查',
  },
  {
    no: '08',
    title: 'Matplotlib 概念',
    subtitle: 'Figure、Axes 与样式',
    href: '/docs/pydata/matplotlib-concepts',
    minutes: 15,
    tag: '概念',
  },
  {
    no: '09',
    title: 'Matplotlib 实战',
    subtitle: '给数据画一张图',
    href: '/docs/pydata/matplotlib-practice',
    minutes: 14,
    tag: '实战',
  },
];

export type CsArchLesson = {
  no: string;
  title: string;
  subtitle: string;
  href: string;
  minutes: number;
  tag: '导览' | '表示' | '存储' | '执行';
};

// 计算机组成原理：导览 + 3 讲
export const csarchLessons: CsArchLesson[] = [
  {
    no: '00',
    title: '导览',
    subtitle: '一台计算机是怎么工作的',
    href: '/docs/csarch/intro',
    minutes: 8,
    tag: '导览',
  },
  {
    no: '01',
    title: '数据表示',
    subtitle: '二进制与补码',
    href: '/docs/csarch/data-representation',
    minutes: 16,
    tag: '表示',
  },
  {
    no: '02',
    title: '存储层次',
    subtitle: '为什么要有缓存',
    href: '/docs/csarch/memory-hierarchy',
    minutes: 16,
    tag: '存储',
  },
  {
    no: '03',
    title: '指令执行',
    subtitle: '取指、译码、执行',
    href: '/docs/csarch/instruction-execution',
    minutes: 15,
    tag: '执行',
  },
];

export type Lab = {
  name: string;
  desc: string;
  href: string;
  color: 'x' | 'y' | 'teal' | 'amber';
  symbol: string;
  /** 归属的用途场景，用于首页与 /labs 分组；与教程的 group 同源 */
  group: GroupKey;
};

// 交互实验：沿用现有实验列表
export const labs: Lab[] = [
  {
    name: '函数机器',
    desc: '拖动输入，看规则怎样给出唯一输出；定义域外会发生什么。',
    href: '/docs/function-basics',
    group: 'foundation',
    color: 'x',
    symbol: 'f',
  },
  {
    name: '初等函数图鉴',
    desc: '切换五类基本函数，拧参数看图像、定义域与单调性一起变。',
    href: '/docs/elementary-functions',
    group: 'foundation',
    color: 'teal',
    symbol: 'ƒ',
  },
  {
    name: '数列极限实验台',
    desc: '拖 ε，看点列从第几项开始全部落入 L±ε 带。',
    href: '/docs/sequence-limit',
    group: 'foundation',
    color: 'y',
    symbol: 'aₙ',
  },
  {
    name: 'ε-δ 显微镜',
    desc: '拖 ε 看 δ 怎样回应；切到跳跃函数看它为什么回应不了。',
    href: '/docs/function-limit',
    group: 'foundation',
    color: 'x',
    symbol: 'ε',
  },
  {
    name: '极限靶场',
    desc: '12 道极限题，输入数字或分数判分，附步骤与提示。',
    href: '/docs/limit-laws',
    group: 'foundation',
    color: 'amber',
    symbol: 'lim',
  },
  {
    name: '两个重要极限实验台',
    desc: '拖 x 看 sin x/x 与 (1+1/x)ˣ 怎样贴近 1 与 e。',
    href: '/docs/two-important-limits',
    group: 'foundation',
    color: 'teal',
    symbol: 'e',
  },
  {
    name: '间断点博物馆',
    desc: '可去、跳跃、无穷、振荡四个样本；把洞补上就连续。',
    href: '/docs/continuity',
    group: 'foundation',
    color: 'y',
    symbol: '○',
  },
  {
    name: '二分法实验室',
    desc: '单步或连做 3 步，看区间怎样折半、根估计怎样逼近。',
    href: '/docs/closed-interval-continuity',
    group: 'foundation',
    color: 'amber',
    symbol: '½',
  },
  {
    name: '切片实验台',
    desc: '拖动 P 点，看两条截面曲线怎样随位置变形；斜率就是两个偏导。',
    href: '/docs/slice',
    group: 'foundation',
    color: 'x',
    symbol: '∂',
  },
  {
    name: '差商显微镜',
    desc: '把 h 从 0.1 拧到 0.0001，亲眼看差商收敛到偏导。',
    href: '/docs/definition',
    group: 'foundation',
    color: 'teal',
    symbol: 'h',
  },
  {
    name: '曲面转台',
    desc: '旋转曲面、显示切平面、只看切片，在三维里理解两条切线。',
    href: '/docs/geometry',
    group: 'foundation',
    color: 'y',
    symbol: '3D',
  },
  {
    name: '偏导靶场',
    desc: '随机生成多项式，输入两个偏导值，立刻判分并给步骤。',
    href: '/docs/computation',
    group: 'foundation',
    color: 'amber',
    symbol: 'ƒ',
  },
  {
    name: '混合偏导实验室',
    desc: '比较 f_xy 与 f_yx；把反例拖回原点，看两个数何时翻脸。',
    href: '/docs/higher-order',
    group: 'foundation',
    color: 'teal',
    symbol: '∂²',
  },
  {
    name: '方向转盘',
    desc: '偏导都为 0，其他方向却不为 0：亲手转出这个反例。',
    href: '/docs/differentiability',
    group: 'foundation',
    color: 'x',
    symbol: 'θ',
  },
  {
    name: '梯度罗盘',
    desc: '点击山坡，选一个方向，看方向导数怎样随角度变化，再沿梯度上山。',
    href: '/docs/gradient',
    group: 'foundation',
    color: 'y',
    symbol: '∇',
  },
  {
    name: '面积微分实验室',
    desc: '长和宽各抖一下，把面积的增量拆成两条边和一个角。',
    href: '/docs/applications',
    group: 'foundation',
    color: 'amber',
    symbol: 'Δ',
  },
  {
    name: '线性化实验台',
    desc: '沿任意方向切一刀，看真实增量、线性主部与误差怎样随步长收缩。',
    href: '/docs/total-def',
    group: 'foundation',
    color: 'teal',
    symbol: 'dz',
  },
  {
    name: '误差传播实验台',
    desc: '拖动测量值与误差限，看偏导怎样把误差放大，谁更值得测准。',
    href: '/docs/total-approx',
    group: 'foundation',
    color: 'amber',
    symbol: '|Δ|',
  },
  {
    name: '梯度下降实验台',
    desc: '选地形、起点和学习率，看参数怎样一步步沿梯度走向损失最低处。',
    href: '/docs/ml/gradient-descent',
    group: 'data-ai',
    color: 'teal',
    symbol: '∇L',
  },
  {
    name: '数组切片实验台',
    desc: '选行选列，看二维数组怎样被切片，形状与代码实时变化。',
    href: '/docs/pydata/numpy-cheatsheet',
    group: 'data-ai',
    color: 'x',
    symbol: 'a[:]',
  },
  {
    name: 'DataFrame 筛选实验台',
    desc: '勾列、选条件、调行数，看表格怎样被筛选，代码同步给出。',
    href: '/docs/pydata/pandas-cheatsheet',
    group: 'data-ai',
    color: 'teal',
    symbol: 'df',
  },
  {
    name: '图表预览实验台',
    desc: '改数据、换图表类型、调颜色和网格，图与代码一起实时更新。',
    href: '/docs/pydata/matplotlib-cheatsheet',
    group: 'data-ai',
    color: 'amber',
    symbol: 'plt',
  },
  {
    name: '二进制与补码实验台',
    desc: '拖十进制、点每一位，看负数怎样用"取反加一"变成补码。',
    href: '/docs/csarch/data-representation',
    group: 'systems',
    color: 'x',
    symbol: '2⁸',
  },
  {
    name: '缓存命中实验台',
    desc: '走一遍访问序列，看哪些访问命中缓存、命中率怎样影响速度。',
    href: '/docs/csarch/memory-hierarchy',
    group: 'systems',
    color: 'teal',
    symbol: 'hit',
  },
  {
    name: '4 位加法器实验台',
    desc: '拨 4 位开关，看进位怎样一级一级往左传；切到减法，看 B 为什么自己翻了面。',
    href: '/docs/csarch/arithmetic/add-sub',
    group: 'systems',
    color: 'amber',
    symbol: '⊕',
  },
  {
    name: '集合运算实验台',
    desc: '点出 A、B、C，挑一条恒等式，看左右两边算出来是不是同一堆数。',
    href: '/docs/courses/discrete-math/set-operations',
    group: 'foundation',
    color: 'teal',
    symbol: '∪∩',
  },
  {
    name: '函数映射台',
    desc: '点九宫格画箭头 x→y，实时看它算不算函数，值域、像与原像各是什么。',
    href: '/docs/courses/discrete-math/functions',
    group: 'foundation',
    color: 'teal',
    symbol: 'ƒ',
  },
  {
    name: '事件循环模拟器',
    desc: '放进同步任务、微任务和宏任务，单步执行，看它们谁先谁后。',
    href: '/docs/js/event-loop',
    group: 'web',
    color: 'y',
    symbol: '↻',
  },
  {
    name: 'Promise 状态机',
    desc: '点 resolve 或 reject，看状态怎样变化、哪些回调会被触发。',
    href: '/docs/js/promise',
    group: 'web',
    color: 'amber',
    symbol: 'P',
  },
  {
    name: '联结词实验台',
    desc: '设 p、q 的真假，六个联结词同步算出结果，真值表高亮当前行。',
    href: '/docs/courses/discrete-math/propositions',
    group: 'foundation',
    color: 'teal',
    symbol: '⊤',
  },
  {
    name: '等价判定台',
    desc: '八组公式对并排摆真值列，逐行判定两个式子是否逻辑等价。',
    href: '/docs/courses/discrete-math/equivalences',
    group: 'foundation',
    color: 'y',
    symbol: '≡',
  },
  {
    name: '量词实验台',
    desc: '换一个谓词，看论域里谁满足它，∀ 与 ∃ 的真值和反例、见证一起变。',
    href: '/docs/courses/discrete-math/predicates',
    group: 'foundation',
    color: 'x',
    symbol: '∀',
  },
  {
    name: '量词顺序实验台',
    desc: '点 4×4 格子改 P(x,y)，五个嵌套量词判定即时重算，看顺序为何不能换。',
    href: '/docs/courses/discrete-math/nested-quantifiers',
    group: 'foundation',
    color: 'amber',
    symbol: '∃',
  },
  {
    name: '有效性判定台',
    desc: '选一条推理规则、拨动变量，看这一行是不是反例；全部反例行标红。',
    href: '/docs/courses/discrete-math/rules-of-inference',
    group: 'foundation',
    color: 'teal',
    symbol: '⊢',
  },
  {
    name: '证明推演台',
    desc: '从 p→q、q→r、p 出发，每步只从合法动作里挑，亲手推出 r。',
    href: '/docs/courses/discrete-math/proof-intro',
    group: 'foundation',
    color: 'x',
    symbol: '∴',
  },
  {
    name: '策略选择台',
    desc: '给八条命题挑证明策略，选错提示、连错揭晓，练「看形状挑工具」。',
    href: '/docs/courses/discrete-math/proof-strategies',
    group: 'foundation',
    color: 'y',
    symbol: '?',
  },
  {
    name: '列表操作台',
    desc: '点 append / insert / pop / remove 看下标怎么动；切片探针拨三个数就高亮。',
    href: '/docs/courses/python/lists',
    group: 'programming',
    color: 'teal',
    symbol: '[ ]',
  },
  {
    name: '字典操作台',
    desc: '点赋值 / 新增 / pop / get / del，看键的个数变不变、各自返回了什么；缺键对照并排比。',
    href: '/docs/courses/python/dict',
    group: 'programming',
    color: 'teal',
    symbol: '{ }',
  },
  {
    name: '集合操作台',
    desc: '点 & | - ^ 四个运算符，看两个集合各被取走哪一部分；去重面板逐个标出重复项。',
    href: '/docs/courses/python/set',
    group: 'programming',
    color: 'amber',
    symbol: '∩',
  },
  {
    name: '浏览器里跑 Python',
    desc: '真的 Python 解释器在页面里跑（MicroPython / WASM），改完点运行，报错原样显示 traceback。',
    href: '/docs/courses/python/lists',
    group: 'programming',
    color: 'amber',
    symbol: 'py',
  },
  {
    name: '子集与幂集台',
    desc: '点元素改集合，幂集逐项列出、包含关系给出见证元素、笛卡尔积数得清。',
    href: '/docs/courses/discrete-math/set-basics',
    group: 'foundation',
    color: 'amber',
    symbol: '⊆',
  },
  {
    name: '浮点表示台',
    desc: '32 个位逐个点，看符号、阶码、尾数怎样组合出值、ulp 与 NaN。',
    href: '/docs/csarch/fractions',
    group: 'systems',
    color: 'amber',
    symbol: '0.1',
  },
];

// ===== 教程目录（按用途场景分组）=====
// 用于首页与「更多教程」侧边栏：列出全部教程、所属分组、先修要求与上线状态。
export type CourseStatus = 'available' | 'coming-soon';

export type CatalogCourse = {
  key: string;
  title: string;
  subtitle: string;
  href: string;
  group: GroupKey;
  prereq: string[];
  status: CourseStatus;
  desc: string;
};

export const catalogCourses: CatalogCourse[] = [
  // 数理基础
  {key: 'calculus', title: '高等数学', subtitle: '从函数极限到多元微积分', href: '/docs/', group: 'foundation', prereq: ['高中数学'], status: 'available', desc: '按整门高等数学的顺序补齐：从函数极限到多元微积分。'},
  {key: 'linear-algebra', title: '线性代数', subtitle: '向量、矩阵与线性变换', href: '/docs/courses/linear-algebra', group: 'foundation', prereq: ['高中数学'], status: 'coming-soon', desc: '矩阵运算、行列式、特征值——机器学习与图形的数学地基。'},
  {key: 'discrete-math', title: '离散数学', subtitle: '逻辑、集合与证明', href: '/docs/courses/discrete-math', group: 'foundation', prereq: ['高中数学'], status: 'available', desc: '第 1 章命题逻辑与证明方法全节、2.1–2.3 集合与函数已上线；数论、归纳、计数、关系与图论在陆续补齐。'},
  {key: 'probability', title: '概率论与数理统计', subtitle: '随机性与数据的规律', href: '/docs/courses/probability', group: 'foundation', prereq: ['高等数学'], status: 'coming-soon', desc: '随机变量、常见分布、期望方差与统计推断。'},
  // 编程入门
  {key: 'c-language', title: 'C 语言', subtitle: '贴近硬件的编程入门', href: '/docs/courses/c-language', group: 'programming', prereq: ['计算机组成原理'], status: 'coming-soon', desc: '变量、指针、内存管理——理解程序与硬件的桥梁。'},
  {key: 'javascript', title: 'JavaScript', subtitle: '从语言基础到异步与工程化', href: '/docs/js/', group: 'web', prereq: ['编程基础'], status: 'available', desc: '按整个教程的顺序补齐 JavaScript：从语言基础到异步与工程化，语言基础、函数、对象、数组、异步均已上线。'},
  // 数据分析与 AI
  {key: 'python-data', title: 'Python 数据科学工具', subtitle: 'NumPy · Pandas · Matplotlib', href: '/docs/pydata/numpy-cheatsheet', group: 'data-ai', prereq: ['Python 基础'], status: 'available', desc: '数组计算、表格处理与数据可视化三件套。'},
  {key: 'ml', title: '机器学习', subtitle: '从数据里学规律', href: '/docs/ml/intro', group: 'data-ai', prereq: ['高等数学', '线性代数', '概率论'], status: 'available', desc: '监督学习、损失函数与梯度下降。'},
  // Web 开发
  {key: 'react', title: 'React', subtitle: '构建交互式界面', href: '/docs/courses/react', group: 'web', prereq: ['JavaScript'], status: 'coming-soon', desc: '组件、状态与 Hooks，做出可交互的前端应用。'},
  {key: 'nodejs', title: 'Node.js', subtitle: '用 JavaScript 写后端', href: '/docs/courses/nodejs', group: 'web', prereq: ['JavaScript', '计算机网络'], status: 'coming-soon', desc: '模块、npm、HTTP 服务与异步编程。'},
  // 计算机系统
  {key: 'csarch', title: '计算机组成原理', subtitle: '从 0 和 1 到 CPU', href: '/docs/csarch/intro', group: 'systems', prereq: [], status: 'available', desc: '补码、小数表示、缓存与指令周期——机器到底怎么运转。'},
  {key: 'network', title: '计算机网络', subtitle: '数据怎样在网络上跑', href: '/docs/courses/network', group: 'systems', prereq: ['计算机组成原理'], status: 'coming-soon', desc: '分层模型、IP 与 TCP、HTTP、DNS 与路由。'},
  {key: 'database', title: '数据库', subtitle: '结构化地存取数据', href: '/docs/courses/database', group: 'systems', prereq: ['编程基础'], status: 'coming-soon', desc: '关系模型、SQL、索引、事务与设计范式。'},
  {key: 'postgresql', title: 'PostgreSQL', subtitle: '开源关系型数据库', href: '/docs/courses/postgresql', group: 'systems', prereq: ['数据库'], status: 'coming-soon', desc: '安装配置、SQL 实操、索引与事务，把 PostgreSQL 用起来。'},
  {key: 'python', title: 'Python 编程', subtitle: '从语法到数据结构', href: '/docs/courses/python', group: 'programming', prereq: ['编程基础'], status: 'available', desc: '6 章分 28 节：第 1、2 章已上线，第 3–6 章分节目录已建、正文陆续补齐。'},
  {key: 'java', title: 'Java', subtitle: '面向对象的编程入门', href: '/docs/courses/java', group: 'programming', prereq: ['编程基础'], status: 'coming-soon', desc: '类与对象、继承与接口、集合与异常，打好面向对象的地基。'},
  {key: 'deep-learning', title: '深度学习', subtitle: '神经网络的原理与实践', href: '/docs/courses/deep-learning', group: 'data-ai', prereq: ['机器学习', '线性代数', '高等数学'], status: 'coming-soon', desc: '从感知机到 CNN、RNN，理解神经网络怎样从数据里学习。'},
  // 工具与工程化
  {key: 'git', title: 'Git', subtitle: '版本控制与协作', href: '/docs/courses/git', group: 'tooling', prereq: ['编程基础'], status: 'coming-soon', desc: '提交、分支、合并与协作，把代码的每一步都管好。'},
  {key: 'docker', title: 'Docker', subtitle: '容器化与部署', href: '/docs/courses/docker', group: 'tooling', prereq: ['Linux 基础'], status: 'coming-soon', desc: '镜像、容器与 Compose，把应用打包成到哪都能跑的环境。'},
  {key: 'linux', title: 'Linux', subtitle: '命令行与系统管理', href: '/docs/courses/linux', group: 'tooling', prereq: [], status: 'coming-soon', desc: '命令行、文件权限、进程与网络诊断，熟悉开发者最常用的系统。'},
  {key: 'typescript', title: 'TypeScript', subtitle: '给 JavaScript 加上类型', href: '/docs/courses/typescript', group: 'web', prereq: ['JavaScript'], status: 'coming-soon', desc: '类型系统、接口与泛型，用类型把 JavaScript 写得更稳。'},
];
