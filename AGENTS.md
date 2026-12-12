# AGENTS.md

Docusaurus 3.10 teaching site (React 19, TypeScript, MDX) for **数学与计算机方向的教程站**, categorized by **用途场景（功能）** into six groups: 数理基础 / 编程入门 / 数据分析与 AI / Web 开发 / 计算机系统 / 工具与工程化. Tutorials with content written so far: 高等数学（第 1 章 函数与极限 + 第 8 章 多元函数微分学 已上线，其余章节为待填充占位）, 离散数学（第 1 章逻辑与证明全节 + 2.1 集合、2.2 集合运算已上线）, 机器学习, Python 数据科学工具, 计算机组成原理（第 1 章数据表示 2 讲已上线，其余 5 章为占位）, JavaScript (currently 语言基础、函数与作用域、对象与原型、数组与集合各 5 讲 + 异步 5 讲 已上线，其余模块为待填充占位), Python 编程（2.1 列表已上线，其余章为待填充占位）. The homepage also lists 14 tutorials that are still 待填充 (线性代数/概率论; C 语言/网络/数据库/React/Node.js; Java/深度学习/PostgreSQL/Git/Docker/Linux/TypeScript)；其中线性代数（8 章）与概率论（6 章）已建好**章级**目录——每章一页，页内用表格列出该章主题，不单独建节页；其余 12 门只有一张导览页。 All visible copy is Simplified Chinese (`zh-Hans` is the only locale); keep UI text and lesson content Chinese.

Tutorial-authoring rules from the user (2026-11-30): tutorials must be 图文并茂 (rich with figures/diagrams), 通俗易懂 (plain language), and 能和读者产生交互 (include hands-on interactive labs). Follow these for all new lessons.

## 内容原创与版权红线（用户 2026-12-12 明令 · 最高优先）

用户原话：**「不要给我带来版权风险的麻烦，你应该有一些自己原创的东西，像这样直接抄袭书籍里面的内容是不可取的。」**
这条优先于「内容更全」「进度更快」「看起来更专业」等任何其他考虑。执行细则：

- **不许把教材当底稿。** 章节划分、章标题、节标题、目录结构由本站自拟；**不得**把某本书的目录（尤其是「共 N 节」「1.1 / 1.2 …」这种编号序列与节名清单）搬成我们的目录。违反过的实例：线性代数曾是某教材 9 章 + 每章节清单 1:1 复刻，2026-12-12 已改为**自拟 8 章**（方程组 → 矩阵 → 向量空间 → 行列式 → 特征值 → 正交 → 对称矩阵与 SVD → 应用）。
- **不许使用带独创性的表达。** 教材独有的节标题、例题数据、习题、插图、页码映射、开篇故事、比喻一律不用；需要同类例子就自己造一个。
- **不许整段翻译。** 把外文教材一段话翻成中文仍是演绎复制，同样禁止。
- **页面上不写 ISBN / 版次 / 出版社 + 「按本书章序」。** 那等于公开声明我们的结构是某本书的复制品。需要声明来源时就写中性的一句：「术语采用通行说法，章节划分、讲解与例题为本站原创，不摘录任何教材原文。」
- **通用术语可以用。** 特征值、正交、秩、补码、缓存、命题逻辑这类任何教材都会写的词不属于任何人的独创表达；争议只发生在「成体系的选材与措辞」上。
- 引用他人结论（定理、定义、数据）时给权威来源链接，**只写真正打开确认过的链接**，不编页码、不编版本。
- **交付前逐页自检三问**：① 这一页有没有哪句话，能在书上找到几乎一样的原句？② 这张表格 / 这份目录，是不是某本书的目录换了个措辞？③ 把作者换成别人，会不会被认成抄袭？任一为「是」→ 重写。
- 发现既有内容触线时**主动改并如实汇报**（改了什么、为什么、影响哪些 URL），不要等用户发现，也不要只做口头承诺。

## 讲义骨架（2026-12-12 两篇样板已验证）

新写一节时按这个顺序落，`docs/cs-arch/21-add-sub.mdx` 与 `docs/courses/discrete-math/sets/02-set-operations.mdx` 是两个可对照的样板：

1. **反直觉现象**当钩子，150 字内给出一个「读者答不上来、但马上想知道」的矛盾（例：5 + 3 得 −8；34 + 26 超过全班 45 人）。比喻是调味，矛盾才是钩子。
2. 三个问题作为**承诺**，讲清这一节解决什么。
3. **实验台放第一屏**，紧跟 4 步「看什么」的动手任务——实验台的价值不在能点，在点完能得出一个结论。
4. 原理：每个定义配一句人话；术语第一次出现当场解释。
5. 一段**完整推导**（样板：双包含证恒等式、逐级全加器进位）。
6. **反例与坑**：实验台里故意留一条不成立的式子，让读者自己撞一次。
7. **能力清单**「读完你能做什么」，四条左右，可验收。
8. 结尾**留环**：只承诺「下一讲会解决什么」，不写「下一讲见」。

交付物清单：讲义 MDX + 实验台组件（纯逻辑放 `src/components/lab/*.ts`，零 import）+ `.module.css` + `scripts/check-*.mjs`（穷举/对照）+ 图（数据走 `figuresData`，断言进 `check-figure-facts`）+ 1280/390 截图 + 本文件与 `course.ts` 的计数同步。

## Communication

- 与用户交流时使用简体中文；代码、命令、路径和标识符保持原样。

## Commands

Use **pnpm** (`pnpm-lock.yaml` is authoritative; the README's `npm` commands are generic Docusaurus boilerplate). Node >= 20.

- `pnpm start` – dev server with live reload.
- `pnpm build` – production build into `build/`. This is the only check for MDX syntax, missing component imports, and internal links. `onBrokenLinks: 'throw'` makes any bad link fail the build.
- `pnpm typecheck` – `tsc` only. The Docusaurus build uses SWC and does **not** typecheck, so run both `pnpm typecheck` and `pnpm build` before calling work done.
- `pnpm verify:math` – 构建后自检公式渲染：扫源码（标题含 `$...$`、组件字符串里单反斜杠 LaTeX、表格 `$...$` 里裸 `|`）与构建产物可见文本/目录（残留 `$`、`\partial`、`\frac`、`^{`、`_{`、断字 `rac{`），有问题 exit 1。CI 在 `build` 后自动跑（`pnpm verify` = typecheck+build+verify:math+verify:figures+verify:figure-facts+verify:facts+verify:interactive+verify:python）。
- **Node 的 `--experimental-strip-types` 要求 import 带 `.ts` 扩展名，而 `tsc` 默认禁止 `.ts` 扩展名（TS5097）**。所以凡是要被 `scripts/check-*.mjs` 直接 import 的纯逻辑，一律写成**零 import** 的模块或直接放进 `src/components/figuresData.ts`：列表操作台与子集幂集台的纯逻辑（`applyOps` / `probeSlice` / `summarizeSet` / `subsetLabel`）就放在 `figuresData.ts` 末尾，组件与 `check_interactive_math.mjs` 都从它导入，不要在 `lab/` 下再建一个需要 import 数据的中转模块。
- `pnpm verify:facts` – 用 SymPy 精确复算讲义里的可计算结论（`scripts/check_math_facts.py` 里的登记清单），任一 FAIL exit 1。脚本用 PEP 723 声明依赖、`uv run` 自动装 sympy；CI 用 `setup-uv` + `uv run`。
- `pnpm verify:interactive` – 用 Node（`--experimental-strip-types`，需要 Node ≥ 22.6；CI 用 22.x）跑第 1 章实验台的纯函数断言（ε-N 的 N、二分步长、δ 闭式与带内采样），不依赖浏览器；CI 在 `verify:facts` 后运行。
- `pnpm verify:set` – 集合运算实验台的回归（`scripts/check-set-algebra.mjs`）：import `src/components/lab/setAlgebra.ts`，把全集取 4 个元素穷举 16³ = 4096 组 A/B/C，断言 5 条恒等式处处成立、反例条目在 A ≠ B 时必不相等，并核对差集恒等式、补律、吸收律与容斥数字（26380 项断言）。
- `pnpm verify:adder` – 4 位加法器实验台的回归（`scripts/check-adder.mjs`，同样需要 `--experimental-strip-types`）：直接 import `src/components/lab/adderMath.ts`，穷举 16×16×2 组加减与数学结果对照，外加全加器 8 行真值表、进位链衔接、补码边界与讲义里的 5 个例题（共 3117 项断言），任一不符 exit 1。
- `pnpm verify:python` – PyRunner 示例回归（`scripts/check_py_runner.mjs`，需 `--experimental-strip-types` + 本机 `python3`）：读 `src/components/pyPresets.ts` 里的示例，**双盲核对**——① 站点实际发布的 `static/vendor/micropython/` 那份 wasm 跑出的 stdout 必须逐行等于 `expect`、异常类型必须等于 `raises`；② 系统 `python3` 跑同一段代码，stdout 也必须逐行相等。只和 ① 对上可能是两家一起错，和 ② 对上才配得上讲义里「这是真的 Python」那句话。没有 `python3` 会直接 FAIL（不静默跳过）；临时跳过用 `--no-python`。
- `pnpm verify:figures` – 图文并茂自检（棘轮式，`scripts/check-figures.mjs`）：① 统计每篇已上线讲义的 `<figure>` 数（<LessonMeta> 且非「规划中」），0 张且不在 `scripts/figures-baseline.json` 存量清单里 → FAIL，拦新增零图回退；低于阈值（小节 2 / 章导览 1）→ WARN 只提示。存量债务已冻结在 baseline，补图后要 `--update` 把已补页面移出清单。② 源码级检查 SVG 图元的条件类名：`src/components` 下 `.tsx` 里凡 `<rect|circle|path|…>` 的 `className` 写成 `cond ? styles.x : undefined` 或 `cond && styles.x`（false/undefined 时属性消失 → 退回默认 `fill:black` 画成黑块）一律 FAIL。确有需要就在该行写 `// svg-fill-ok` 放行。
- `pnpm verify:figure-facts` – 图形数据自检（`scripts/check-figure-facts.mjs`）：直接导入 `src/components/figuresData.ts`，断言每条真值表图的「行数 = 2^变量个数、赋值不重复且覆盖全集、重言式全真/矛盾式全假/其余有真有假、图注里的行数与幂次和实际一致」。任何图内数据与语义不一致 → FAIL。
- `pnpm verify` 链完整顺序：`typecheck → build → verify:math → verify:figures → verify:figure-facts → verify:facts → verify:interactive → verify:adder → verify:set → verify:python`；CI 同样全跑。
- `pnpm serve` – serve an existing `build/`; `pnpm clear` – delete the `.docusaurus` cache when generated content looks stale.
- 没有通用测试框架、linter 或 formatter；上面的 `verify:*` 脚本就是验收手段，CI 配置见「Deployment」。

## Content model

- **Fully-built courses** (each with multiple lessons + its own sidebar):
  - 高等数学: `docs/partial-derivatives/` — 已上线 26 篇：① 教程导览 `intro.mdx`（`slug: /`，路由 `/docs/`）；② 第 1 章「函数与极限」10 篇：`c01-functions-limits.mdx`（章导览，`slug: /functions-limits`）+ 子目录 `functions-limits/01-function`–`09-limits-review`（slug 如 `/function-basics`、`/sequence-limit`、`/continuity`）；③ 第 8 章「多元函数微分学」15 篇：`01`–`15` 讲（slug 如 `/slice`、`/chain-rule`）。其余 9 章为整章占位页（`c02`–`c07`、`c09`–`c11`，章节级「待填充」）。Sidebar `math` 结构：教程导览 →「第 1 章 · 函数与极限」分类（章导览 + ① 函数 2 讲 + ② 极限 4 讲 + ③ 连续 2 讲 + ④ 检验 1 讲）→ 第 2–7 章（各一页）→「第 8 章 · 多元函数微分学」分类（7 个子分组：① 偏导数的直觉 ② 几何与计算 ③ 全微分与可微 ④ 复合函数求导与全微分计算 ⑤ 全微分的应用与自测 ⑥ 方向导数、梯度与极值 ⑦ 检验与拓展，共 15 讲）→ 第 9–11 章（各一页）。
  - 机器学习: `docs/ML/*.mdx` (4 docs). Sidebar `ml`. Slugs `/ml/...`.
  - Python 数据科学工具: `docs/python-data/NN-*.mdx` (9 docs). Sidebar `pydata`. Slugs `/pydata/...`.
  - 计算机组成原理: `docs/cs-arch/` — **32 篇，三层目录（章 → 节）**。导览 `intro.mdx`（`/csarch/intro`）+ 六章，每章 = 本章导览 + 3–5 节：
    第 1 章 数据的表示（`data-representation-overview` 导览 + 1.1 二进制与补码 `data-representation` + 1.2 小数表示 `fractions` + 1.3 校验码 `checksum`）；
    第 2 章 运算器（`arithmetic` 导览 + **2.1 `arithmetic/add-sub` 已上线**、`shift`、`multiplier`、`divider-alu`）；
    第 3 章 存储系统（`memory-overview` 导览 + `memory-hierarchy`、`memory/main-memory`、`virtual-memory`、`memory/replacement-write`）；
    第 4 章 指令系统（`instruction-overview` 导览 + `addressing`、`instruction/addressing-modes`、`instruction-execution`、`instruction/opcode-risc`）；
    第 5 章 CPU（`cpu` 导览 + `cpu/single-cycle`、`multi-cycle`、`controller`、`pipeline`、`speedup`）；
    第 6 章 总线与 I/O（`bus-io` 导览 + `bus-io/bus-structure`、`arbitration`、`io-modes`、`interrupt`、`dma-channel`）。
    已上线 6 篇：`intro`、`data-representation`、`fractions`、`memory-hierarchy`、`instruction-execution`、`arithmetic/add-sub`（2.1 补码加减与溢出判定，含 `AdderLab`），其余为「规划中」占位。
    文件名数字前缀只决定排序；侧边栏 `csarchSidebar` 是显式的 6 个 category，每类第一项是本章导览。Slugs `/csarch/...`。
  - Python 编程: `docs/courses/python.mdx`（教程导览，slug `/courses/python`）+ `docs/courses/python/` 目录：01-basics / 02-collections（第 2 章导览）/ 03-control-flow / 04-modules-files / 05-errors / 06-project 六章，其中第 2 章已拆出 `collections/01-lists.mdx`（2.1 列表，全篇上线），其余章为待填充占位。Sidebar `python`：导览 → 第 1 章单页 →「第 2 章」分类（本章导览 + 2.1 列表）→ 第 3–6 章单页。Slugs `/courses/python/...`。2026-12-12 起已在 `modules` 与 `catalogCourses` 双处标为 `available`（`count: 3` = 导览 + 第 2 章导览 + 2.1 列表），首页「现在开始」多一张 Python 卡。
  - JavaScript: `docs/javascript/` — 已上线 ① 导览 `intro.mdx` +「① 语言基础」5 讲（`jsb-01`–`jsb-05`）+ ⑤ 异步 5 讲（`01`–`05`）+「② 函数与作用域」5 讲（`fn-01`–`fn-05`）+「③ 对象与原型」5 讲（`obj-01`–`obj-05`）+「④ 数组与集合」5 讲（`arr-01`–`arr-05`）；⑥ 浏览器、⑦ 工程化为待填充占位页。Sidebar `js`：导览 + ①语言基础（分类：模块导览 + 5 讲）+ ②函数与作用域（分类：模块导览 + 5 讲）+ ③对象与原型（分类：模块导览 + 5 讲）+ ④数组与集合（分类：模块导览 + 5 讲）+「⑤ 异步」（分类：模块导览 + 5 讲）+ ⑥⑦ 模块单页。归入 **Web 开发** 分组（2026-12-03 由「编程入门」移入）。Slugs `/js/` 与 `/js/...`。
- **Catalog-only courses** (one "导览/目录" page each, content to be filled later): `docs/courses/*.mdx` — 数理基础: 无（linear-algebra、probability 已建多章目录）; 编程入门: c-language, java; 数据分析与 AI: deep-learning; Web 开发: react, nodejs, typescript; 计算机系统: network, database, postgresql; 工具与工程化: git, docker, linux. (JavaScript graduated to a full course on 2026-12-01; Python graduated to a full course on 2026-12-12 (status `available`, 3 讲已上线) — both keep a course 导览 page. Node.js remains catalog-only.) Each catalog-only tutorial has its **own single-doc sidebar** (generated in `sidebars.ts` from `catalogCourses`, keyed by `course.key`), **except** 已经有手写多章侧边栏的四门（登记在 `sidebars.ts` 的 `multiDocCourseKeys`）：`discrete-math`（7 章 `docs/courses/discrete-math/NN-*.mdx`，ch1 全节 + 2.1、2.2 已上线）、`python`（`docs/courses/python/` 下 6 章）、`linear-algebra`（**章级目录，不建节页**——用户 2026-12-12 选 B。**8 章，章节划分与标题均为本站自拟**，不照任何教材的目录：方程组与消元 / 矩阵与分解 / 向量空间与基 / 行列式 / 特征值 / 正交与最小二乘 / 对称矩阵与 SVD / 应用。每章页用一张「要解决的问题 → 你会拿到什么」的表格列主题，**不写「共 N 节」、不排 1.1/1.2 式编号、不点某本教材的独创性节名**（2026-12-12 版权整改：原先照某教材 9 章 + 每章节清单一比一复刻，已推翻））、`probability`（6 章，同样章级 + 章页内表格）。这四门不走自动生成的单页侧边栏。 These links resolve to `/docs/courses/<slug>` **not** `/courses/<slug>` — a doc `slug: /courses/x` is relative to the `/docs` base path, so link with `/docs/courses/x`. Each 导览 page has LessonMeta + 简介 + 先修要求 + 待填充大纲 table (no Quiz, no `.pd-next`).
- **One sidebar per tutorial** (user request: 一个教程一个目录索引; do NOT merge). Named sidebars for the fully-built tutorials: `mathSidebar`, `mlSidebar`, `pydataSidebar`, `csarchSidebar`, `jsSidebar`, `discreteMathSidebar`（key `discrete-math`）, `pythonSidebar`（key `python`）, `linearAlgebraSidebar`（key `linear-algebra`）, `probabilitySidebar`（key `probability`）; plus one sidebar per catalog-only tutorial, generated in `sidebars.ts` from `catalogCourses` (key = `course.key`; 上述四门是手写的多章侧边栏——新增多章课时要在 `multiDocCourseKeys` 里登记，否则会同时出现自动单页侧边栏与手写侧边栏). There is **no** shared `courses` sidebar — a planned tutorial page shows only its own entry (and later its own chapters), never siblings. Each lesson page shows only its own collapsible index (sub-groups collapsed by default; Docusaurus auto-expands the current doc's group). Every doc id appears in exactly one sidebar.
- Docusaurus **strips numeric filename prefixes** when deriving doc ids. So `01-slice.mdx` → id `partial-derivatives/slice`, `01-supervised.mdx` → id `ML/supervised`. In `sidebars.ts`, reference the id **without** the numeric prefix; the prefixed name fails the build with "sidebar document ids do not exist".
- The numeric filename prefix only sets order. Keep filename order, `sidebar_position`, sidebar order, and slug consistent.
- Adding/renaming/reordering a lesson touches several places: MDX frontmatter, `sidebars.ts` (the relevant sidebar items), `src/data/course.ts`, the `<div className="pd-next">` nav block at the end of the preceding lesson, and (site-wide) navbar/footer in `docusaurus.config.ts`.
- Homepage (`src/pages/index.tsx`) is a **learning entry**, rebuilt 2026-12-01: short hero with the draggable `HeroSurface` → `现在开始` (7 available tutorials, **grouped by 用途场景**, one card per `modules` entry) → `先动手，再看原理` (per-scene featured lab + a `<details>` list of all labs grouped by scene) → `更多教程与学习顺序` (the 14 `coming-soon` tutorials, **grouped by 用途场景** in a responsive grid) → `怎样学得更牢` (3 study notes). Both course sections are driven by `courseGroups` + each entry's `group` field; empty groups are omitted. Available courses come **before** planned courses; there are no English kickers, hardcoded counts, status pills, or a second closing CTA.
- Hero stats are derived from data, never hardcoded: `modules.length` (7), the sum of `modules[].count` (85 — 导览页与章导览都计入；离散数学记 11、Python 记 3、计算机组成原理记 6), and `labs.length` (39). `featuredLabNames` in `index.tsx` must match `labs[].name` exactly; a mismatch silently drops that featured card.
- Lesson template: frontmatter → imports via `@site/src/components/...` → `<LessonMeta … />` → `<p className="lesson-lead">` → sections → `<Quiz … />` → summary + `.pd-next`. Navbar has six `dropdown`s generated in `docusaurus.config.ts` from `courseGroups` + `catalogCourses` (用途场景: 数理基础/编程入门/数据分析与 AI/Web 开发/计算机系统/工具与工程化, each listing that group's tutorials), plus 实验台 and the right-side 教程首页 button; because they are generated from the data, navbar order stays in sync automatically. Footer still groups links by module.
- `src/data/course.ts` exports `modules` (7), `chapters` (第 8 章的 15 讲；该数组当前无页面引用), `mlLessons` (4), `pydataLessons` (9), `csarchLessons` (4), `labs` (39, 含 `SetAlgebraLab` 集合运算实验台、`AdderLab` 4 位加法器实验台、`GradientDescentLab`、事件循环模拟器、Promise 状态机、第 1 章 15 个实验——1.1/1.3/1.4/1.5/1.6/1.7/1.8 七个离散数学实验台、`PythonListLab` 列表操作台、`PyRunner` 浏览器内 Python 运行台、`SetLab` 子集与幂集台均已登记), and `catalogCourses` (21 flat entries, each with a `group` field) plus `courseGroups` (6 用途场景 groups: 数理基础/编程入门/数据分析与 AI/Web 开发/计算机系统/工具与工程化). `ModuleKey` adds `'js'`、`'python'` 与 `'discrete-math'`; `GroupKey` adds `'tooling'`; the `accent` unions add `'sky'` and (for the 工具与工程化 group) `'emerald'`; homepage accent CSS lives in `src/pages/index.module.css` (`.plannedGroup.emerald` / `.courseCard.emerald`). Grouping is **functional (用途场景)**, not 数学/计算机 by subject. Tag types are narrow string unions — add new values if needed. The 83 讲 shown on the homepage comes from `modules[].count`, not from summing the lesson arrays.
- `labs` 每条都带 `group: GroupKey`（用途场景，与教程同源）。首页「先动手，再看原理」按 `group` 分组：**每个场景挑该组第一个实验**当精选卡（场景多于 4 个时自动增加，不再写死 `featuredLabNames`），`<details>` 里按场景分块列出全部实验。`/labs`（`src/pages/labs.tsx`）是实验台总览页：按场景分组 + 前端 chip 筛选 + 每张卡标注来源教程。归属算法：先把教程 href 折算成目录根（`/docs/js/`→`/docs/js`、`/docs/csarch/intro`→`/docs/csarch`、`/docs/courses/python`→三段、`/docs/`→`/docs`），再做最长前缀匹配——`/docs/courses/*` 必须留三段，否则 Python 与离散数学会挤到同一个根上被误判。导航与页脚的「实验台」都指向 `/labs`；**不要**再指回 `/docs/slice`（那只是多元函数的一讲）。
- Interactive labs are hand-built SVG/React components in `src/components/`, each with a matching `.module.css`. Shared lab shell CSS is `src/components/lab/lab.module.css`; shared math helpers (`clamp`, `fmt`, `SURFACES`, `partialX`/`partialY`) are in `src/components/lab/math.ts`; 第 1 章实验台的纯逻辑在 `src/components/lab/limitMath.ts`（`firstN` / `deltaFor` / `sampleWorst` / `bisectionStep`，供 `verify:interactive` 直接导入）。 Docs use page-global classes such as `.lesson-lead` from `src/css/custom.css`, not CSS modules.
- Template leftovers (`blog/`, `src/pages/helloReact.js`, `goodbyeReact.js`, `helloMarkdown.md`, `markdown-page.mdx`, `src/components/HomepageFeatures/`, `static/img/docusaurus*`, `static/img/undraw*`) were **removed on 2026-11-30** so they would stop being published and indexed. Do not recreate them; `src/pages/` holds `index.tsx` + `index.module.css`（首页）、`labs.tsx` + `labs.module.css`（实验台总览 `/labs`）、`practice/async-sleep.tsx`（练习页）。
- `pnpm-workspace.yaml` only holds pnpm settings (`allowBuilds`, `storeDir`); this is a single-package repo, not a monorepo. Its `storeDir` points outside this checkout, so prefer the already-installed `node_modules` and avoid reinstall churn.

## Interactive components

Existing labs: `FunctionMachine`（函数机器）, `FunctionGallery`（初等函数图鉴）, `SequenceLimitLab`（ε-N）, `EpsilonDeltaLab`（ε-δ）, `LimitDrill`（极限靶场）, `TwoLimitsLab`（两个重要极限）, `ContinuityLab`（间断点博物馆）, `BisectionLab`（二分法）, `SliceLab`, `LimitLab`, `SurfaceExplorer`, `AreaDifferentialLab`, `GradientLab`, `MixedPartialLab`, `DirectionWheel`, `PartialDrill`, `ChainRuleTree` (多元复合函数依赖树), `LinearizationLab`, `ErrorPropagationLab`, `GradientDescentLab`, `ArrayLab` (NumPy 切片), `DataFrameLab` (Pandas 筛选), `ChartLab` (Matplotlib 参数预览), `BinaryLab` (补码), `CacheLab` (缓存命中), `EventLoopLab` (事件循环模拟器), `PromiseLab` (Promise 状态机), `PyRunner` (浏览器内 Python). Code runners（两个，别混）：`CodeRunner` 跑 JavaScript——可编辑代码框 + 控制台 + 执行时间线，代码在 **classic Web Worker**（`static/js/code-runner-worker.js`，纯 ASCII，`useBaseUrl` 加载，不走打包）里跑，3s 超时，并 mock 了 `fetch`/`login`/`getProfile`/`getOrders` 让示例可确定性运行。`PyRunner` 跑真 Python——运行时是自托管的 MicroPython WebAssembly（`static/vendor/micropython/`，MIT，560 KB），装在 **module worker**（`static/js/py-runner-worker.mjs`）里，**懒加载**（不点「运行」不下载任何字节），6s 超时后 `terminate()` 连 C 循环一起杀。 Decorative/static: `SliceDiagram`, `SecantDiagram`, `UnitCircleSqueeze`（单位圆夹逼图）, `HeroSurface` (homepage canvas saddle), `GeoGebraLab` (loads GeoGebra 3D from CDN with an offline fallback).  All are referenced from MDX via `@site/src/components/...`. 组件内的数学公式用 `MathText`（支持 `$...$`，并把 `f_x` / `e^{x²+y²}` 这类遗留记法交给 KaTeX）与 `TeX`（纯 LaTeX 串）渲染；`remark-math` 只作用于 MDX 正文，对组件字符串无效。

## Math / build quirks

- Docs use `remark-math` + `rehype-katex`: `$...$` inline, `$$...$$` block. Math plugins are configured for docs only.
- KaTeX CSS and fonts are vendored under `static/vendor/katex/` and imported through `src/css/custom.css` (`@import url('../../static/vendor/katex/katex.min.css');`), so webpack rewrites the `fonts/*` URLs with the `baseUrl` prefix and emits hashed font files under `assets/fonts/`. Do **not** go back to `stylesheets: [{href: '/vendor/katex/katex.min.css'}]` in the config: that path is root-absolute and 404s on GitHub Pages (`baseUrl: /visual-tutorial/`). Keep it self-hosted; no CDN (GeoGebra is the only CDN consumer, and it has an offline fallback).
- 第 1 章讲义放在子目录 `docs/partial-derivatives/functions-limits/`；Docusaurus 会剥掉文件名数字前缀，所以 `01-function.mdx` 的 doc id 是 `partial-derivatives/functions-limits/function`（不是 `01-function`），侧边栏必须用完整 id。章导览保留顶层 `c01-functions-limits.mdx`，slug `/functions-limits` 不变。
- **MDX 正文里的花括号会被当成 JS 表达式**（2026-12-12 事故：线性代数 4.1 写了 `Span{v₁,…,vₚ}`、5.6 写了 `x_{k+1}`，build 直接报 `Could not parse expression with acorn`，且只报第一个文件）。散文里要写集合记号或 LaTeX 式下标时，改用圆括号 `Span(v₁, …, vₚ)`、Unicode 下标 `xₖ₊₁`，或整段包进行内代码反引号；不要留裸 `{`。
- Put `\big|` / `|_{...}` inside math as `\big\vert` / `\vert` when the formula sits in a Markdown table: a bare `|` is parsed as a cell separator and breaks the inline math, causing an MDX "Could not parse expression with acorn" build error. Outside tables (inside `$$...$$`) bare `|` is fine.
- 在 MDX 里给 **组件的字符串属性**（如 `Quiz` 的 `options`、`Checklist` 的 `items`、`Fold` 的 `summary`）写 LaTeX 时，反斜杠要**双写**（`'$\\frac{a}{b}$'`），因为那是 JS 字符串，`\f` 会被当转义吃掉；正文 `$...$` / `$$...$$` 是 Markdown，用**单**反斜杠即可。组件内公式一律走 `MathText` / `TeX`。
- **JSX 字面量属性 vs JS 字符串表达式**：`<TeX tex="\frac{a}{b}" />` 里的 `tex="..."` 是 JSX 原始文本，反斜杠**单写**；写成 `\\frac` 会被 KaTeX 当成 `\\`（换行）。而 `options={['$\\frac{a}{b}$']}`、`tex={'\\frac'}` 是 JS 字符串表达式，反斜杠**双写**。`scripts/check-math.mjs` 会扫 `tex="..."` 里的双反斜杠与 `@docusaurus/link` 小写导入。
- **公式渲染约定（后续所有新讲义/组件都遵守）**：
  1. 正文公式用 `$...$` / `$$...$$`、单反斜杠；**任何组件**（Quiz / Checklist / Fold / 实验台）里的公式一律走 `MathText` / `TeX`，JS 字符串**表达式**里 LaTeX 反斜杠**双写**（如 `'$\\frac{a}{b}$'`）；JSX 字面量属性 `tex="..."` 例外，单写。
  2. **标题（h1–h4）不写 `$...$`**，改用文字或 Unicode（`∂`、`xʸ`），否则右侧目录会被剥成裸文本。
  3. 真正的商用 `\frac`（含 `\partial z/\partial x`、`dz/dt` 这类导数记号）；仅在 ≤~12px 的读数小标签里保留斜杠，免得字太小看不清。
  4. 表格内的公式把裸 `|` 写成 `\vert`。
  5. 新建会显示数学的组件，先接 `MathText` / `TeX` 再写内容。
  6. 新增/修改**可计算**的例题或 Quiz 结论时，把断言登记进 `scripts/check_math_facts.py`（`pnpm verify:facts` 会复算），否则审计不覆盖。
  7. **记号优先用国际通用写法**（用户 2026-12-12 定）：补集写 $\overline{A}$，不写 $A^{c}$ / $A'$（可在正文注明等价写法）；冒号、上下标、量词、空集都用通行形式。**拿不准某个符号的通用写法时先问用户**，不要自创或混用——2026-12-12 就因为在 2.2 用了 $A^{c}$ 而让读者对照教材时卡住。
- `future.v4: true` enables `@docusaurus/faster` (Rspack/SWC). Keep `@docusaurus/faster` pinned to the same 3.10.x version as the core packages.
- Never edit `.docusaurus/` or `build/`; they are generated. `.docusaurus/` can contain stale route metadata from deleted template docs — trust `docs/` and `sidebars.ts` instead.
- CSS-module imports in `.tsx` use `// @ts-ignore`, not `@ts-expect-error` — the latter becomes an "Unused directive" error under `pnpm typecheck`.

## Deployment (GitHub Pages)

Deployed as a **project site**: `https://idleport.github.io/visual-tutorial/` from repo `idleport/visual-tutorial`. The matching config is `url: 'https://idleport.github.io'`, `baseUrl: '/visual-tutorial/'`, `organizationName: 'idleport'`, `projectName: 'visual-tutorial'`, `trailingSlash: false`. For a user site (`<user>.github.io`) the repo name must equal the user name and `baseUrl` goes back to `'/'`.

- CI is `.github/workflows/deploy.yml`: pnpm install `--frozen-lockfile` → `pnpm typecheck` → `pnpm build` → `pnpm verify:math` → `pnpm verify:figures` → `pnpm verify:figure-facts` → `pnpm verify:facts` → `pnpm verify:interactive` → `pnpm verify:adder` → `pnpm verify:set` → `pnpm verify:python` → upload `build/` → `actions/deploy-pages`. The Pages source in repo settings must be **GitHub Actions**, and the `github-pages` environment must not have required reviewers.
- The workflow overrides the pnpm store (`--store-dir "$RUNNER_TEMP/pnpm-store"` plus `npm_config_store_dir`) because `pnpm-workspace.yaml` hardcodes a host-absolute `storeDir` that does not exist on runners. Keep that override; do not "clean up" the `storeDir` line to a committed relative path, since the local store is already hardlinked into `node_modules` and moving it forces a full re-download.
- `static/.nojekyll` must stay: it lands in `build/` and stops Pages from filtering asset paths that start with `_` or `.`.
- **Navigation must use `@docusaurus/Link`** (`<Link to="/docs/...">`), never a bare `<a href="/docs/...">`. Only `Link` / `useBaseUrl` prepend `baseUrl`; a bare anchor resolves against the domain root and 404s on a project site. After touching `baseUrl`, verify with:
  ```bash
  grep -rohE '(href|src)=("[^"]*"|[^ >]*)' build --include=*.html | sed -E 's/^(href|src)="?//; s/"?$//' | grep -E '^/' | grep -vE '^/visual-tutorial/' | sort -u
  ```
  It must print nothing.
- Local preview of a project-site build needs the subpath: serve the **parent** of `build/` and open `http://127.0.0.1:8899/visual-tutorial/`. `python3 -m http.server` has no extensionless fallback, so inner pages must be opened as `.../definition.html`; GitHub Pages performs that fallback itself.

## Licensing

Dual-licensed, and the split is enforced by file location:

- **MIT** (`LICENSE`): all code — `src/**` (including `src/data/course.ts` and the page components), `docusaurus.config.ts`, `sidebars.ts`, configs, build scripts.
- **CC BY-NC-SA 4.0** (`LICENSE-CONTENT.md`): the course prose and hand-drawn SVG illustrations under `docs/**`.
- `THIRD-PARTY-NOTICES.md` lists vendored/embedded third-party assets; its statements override both of the above for those assets.

Rules that follow from this:

- **参考教材的边界**：见本文开头「内容原创与版权红线」——那里是唯一有效口径。一句话：**只借通用术语与学科共同的依赖顺序，不借目录、节名、例题、措辞**；导览页写中性声明「术语采用通行说法，章节划分、讲解与例题为本站原创」，**不写 ISBN、版次、出版社、页码映射**。
- **Never paste third-party lesson text or images into `docs/`** expecting MIT to cover it. Attributed short quotes for teaching are fine; copied prose is not authorised by either license.
- `GeoGebraLab` embeds GeoGebra from `geogebra.org`, which is **non-commercial only**. The site as a whole therefore must not be monetised (paid courses, ads, sponsorship, print sales). The `Made with GeoGebra®` credit line in that component is a license requirement — do not remove it. Removing the component is the only way to lift the restriction.
- Every new bundled asset (font, icon, image, library) needs a line in `THIRD-PARTY-NOTICES.md` in the same commit.

## Verification

- Always run both `pnpm typecheck` and `pnpm build` before calling work done.
- 公式相关改动后，build 完再跑 `pnpm verify:math`（扫源码 + 构建产物，见上「Commands」）；CI 已接入，本地也应跑，确保没有裸 `$`/`\partial`/`\frac`、断字 `rac{`、组件单反斜杠、目录裸数学。
- 涉及可计算结论（例题/Quiz 答案）时，build 后跑 `pnpm verify:facts`（用 SymPy 精确复算登记清单）；新增此类结论必须登记进 `scripts/check_math_facts.py`。
- 改动第 1 章交互组件（`SequenceLimitLab` / `EpsilonDeltaLab` / `BisectionLab`）的纯逻辑时，跑 `pnpm verify:interactive`；它直接导入 `src/components/lab/limitMath.ts`，断言 ε-N、δ、二分步长与带内采样。
- **图的数据必须算出来，不能手打**（2026-12-08 事故：1.3 图 1 把 1 个变量的公式画成 3 行、把 `p∧q` 画成 3 行，正确应为 2 行与 4 行）。新真值表/枚举/计数图一律走 `src/components/figuresData.ts`（纯 TS，禁 import React/CSS）：行数由 `1 << n` 推导，每行结果由公式谓词算出，图注里的「N 行」「2^n」由代码插值——不写字面数组、不写字面字符串。图与 `scripts/check-figure-facts.mjs` 读同一份数据，组件只负责画。
- 新增此类图时，同时把断言登记进 `scripts/check-figure-facts.mjs`，至少断言「行数 = 2^变量个数、赋值不重复且覆盖全集、重言式全真/矛盾式全假/其余有真有假、图注数字与实际一致」，然后跑 `pnpm verify:figure-facts`，并**做一次负向测试**（故意破坏数据，确认脚本会 FAIL），确保证卫真的咬得住，再恢复数据。
- 交付视觉类改动（新图、改图、换主题、改布局）时，必须**自己渲染 + 截图 + 放大看过**再报完成：`build/` 起托管后台 job → `google-chrome --headless` 截 1280 桌面 + 390 手机两种宽度 → `read_image` 逐张检查有无重叠、越界、文字裁切、窄屏挤压 → `job_kill` 后探活确认端口关闭 → 删临时目录。图看着丑、字挤、窄屏乱这类问题，脚本拦不住，只能靠这一步。
- **MDX 组件内部不能有多行 `$$…$$`**（2026-12-09 事故：1.4/1.5 两篇在 `<Fold>`/`<Callout>` 里写了跨行行间公式，`mdast-util-mdx-jsx` 报 `Expected a closing tag for <Fold>`，把后面整段 JSX 吞掉）。组件 children 里的 `$$…$$` 必须**压成单行**；顶级（不在 JSX 内）的多行 `$$` 反而正常。另外两条同类陷阱：`</Fold>` 不能紧贴在正文行尾，要独占一行并留空行；`remark-math` 里 `$$` 后紧跟 `<figure` 时也可能误判。诊断手法：用 `@mdx-js/mdx` 的 `compile()` 单独编这一篇（`node --input-type=module -e ...`），比整站 build 快得多。
- **`scripts/shoot.mjs` 读的是 `docusaurus.config.ts` 里的 baseUrl 字面量**（2026-12-12 事故）：把 `baseUrl: '/visual-tutorial/'` 抽成 `SITE_BASE_URL` 常量后，旧正则匹配不到，静默退回 `'/'`——服务根下没有软链、每个路由都截到 404 页，而黑块扫描对白页恒通过，于是脚本一路报「干净」。现在 `readBaseUrl()` 会顺着常量引用取值，取不到直接 exit 2；`waitForServer()` 也改为校验首页正文含站点标题，而不是只看 HTTP 200。以后改 baseUrl 的写法必须同步看这里。
- **SVG 里的 `<text>` 内容不能换行**（2026-12-12 事故：加法器图 1 的公式、图 2 的两行说明全部消失，文字跑到 `<figcaption>` 前面变成一段游离的 `<p>`）：开标签换行后的内容会被 MDX 当段落解析，产物变成自闭合 `<text/>` 加一个 `<p>`，还会触发 html-minifier 的 "No p element in scope"。所有 `<text>…</text>` 必须**同一行**写完；改完 grep 构建产物，`<text` 自闭合数必须为 0。
- **SVG 的 `<text>` 不会自动换行**（2026-12-11 事故：1.6 量词规则图的备注句直接溢出到相邻卡片，1.6 谬误图的三段长判定在 212px 卡片里互相叠压）。中文长句进 SVG 一律**手工折行**：要么按字数切（`wrap(text, 26)`）、要么拆成两行短句、要么加宽容器；写完必须截图确认没有越界。
- **刻度标签「隔一标一」会让人误判格宽**（2026-12-12 事故：定点小数图是 4 位小数、每格 1/16，但标签隔一格才标一个且用 `toFixed(3)`，读者数出来以为格宽是 1/8，直接质疑「为什么是 3 位小数」）。规则：轴上**每个格点都要标**；标签小数位数必须与格宽一致（格宽 1/16 就写 `0.0625` 四位）；格点太多挤不下时**缩短轴范围**（那张图改成只画 0～1/2），不要靠「跳着标数字」省空间。核对办法：从 `build/*.html` 里读渲染后的 `<line x1=...>` 与 `<text x=...>` 真实坐标，比照截图目测可靠。
- **`textAnchor` 属性会被 CSS 类的 `text-anchor` 覆盖**（1.4 起多次踩到）：`.formulaSmall` / `.ruleName` 之类在 CSS 里写了 `text-anchor: middle` 后，JSX 上加 `textAnchor="start"` 无效，文字会以锚点为中心向两边溢出。要对齐就加 `.textStart` / `.textEnd` 类（定义在 CSS 末尾，靠源码顺序胜出），别用 presentation attribute。
- **手绘 SVG 里 `className={cond ? styles.x : undefined}` 会渲染成黑色实心块**：`undefined` 让 `<rect>` 退回浏览器默认 `fill:black`。凡是条件类名，else 分支必须给一个真实类（如 `styles.rowBg`），或显式 `fill="none"`。这次是 1.4 图 1 的真值表整块变黑，肉眼在截图里才发现——所以视觉验收要**扫一遍底色**，不能只看有没有重叠。
- `pnpm build` emits two harmless warnings on every page: the `onBrokenMarkdownLinks` deprecation notice, and html-minifier "No p element in scope but a p end tag" diagnostics (minifier's false positives on KaTeX output). Don't chase them.
- 视觉验收首选一条命令（2026-12-09 固化）：`node scripts/shoot.mjs [--strict] <route...>`（等价 `pnpm shoot`）。它会自己建 `build/` 的 `baseUrl` 软链、起 `python3 -m http.server`、按 `--widths`（默认 1280,390）截图到 `--out`（默认 `.shoot/`）、用 Python+Pillow 扫「大面积纯黑块」（阈值 ≤14、面积 ≥ 3000px），最后关服务并清理临时文件。`--scan-only <png>` 只分析已有截图；`--strict` 有可疑块就 exit 1。需要本机有 `google-chrome` 与 `python3`+Pillow（仅本地工具，不进 CI）。手工兜底：`google-chrome --headless --virtual-time-budget=5000` 截 `build/` 的父目录（`/visual-tutorial/` 子路径），`read_image` 看图（PNG 必须在**工作区内**，`/tmp` 看不到）。
- **浏览器内 Python 必须走 module worker**（2026-12-12）：`static/vendor/micropython/micropython.mjs` 是 ES module，classic worker 没法 `importScripts` 它（`export` 语法直接报错）；Pyodide 自 314 起也明确移除了 classic worker 支持。所以 `PyRunner` 用 `new Worker(url, {type: 'module'})`。三条实测事实别忘：① 该构建的 `runPython()` **不回传表达式值**（连 `1 + 1` 都是 `null`，`mp_js_do_exec` 只回 None），结果只能靠 `print` 走 stdout；② 异常抛 `PythonError`，`err.message` 本身就是完整 traceback（末行已含异常类型），组件里不要再拼类型前缀；③ `sys.version` 自报 `3.4.0; MicroPython v1.29.0-6...`，界面上要如实显示，别假装是 CPython。浏览器端校验手法：把 `build/` 里的 `js/py-runner-worker.mjs` 与 `vendor/micropython/*` 拷进临时目录，页面里塞一张 `<img src="/slow.png">` 让 load 事件延后 ~7 秒，再用 `google-chrome --headless --dump-dom` 读回结果——`--dump-dom` 在 load 就抓 DOM，不拖住它只能拿到空壳。死循环安全性单独验：`while True: pass` → 1.5 秒后 `terminate()` → 新建 worker 跑 `print(6*7)`，主线程必须还活着。
- **Never run `pnpm build` while a `pnpm start` dev server is running**: both share `.docusaurus/`, and a build overwrites the dev server's generated chunk map / registry. The browser then requests a stale chunk name (e.g. `/01c0b473.js`), the dev server SPA-falls-back to `index.html` with **HTTP 200 + Content-Type: text/html**, and the JS parser throws `expected expression, got '<'` plus `Loading chunk ... failed` (triggered by `Link` preload on hover/click). Fix in order: stop the dev server → `pnpm clear` → restart `pnpm start` → hard-refresh the browser (Ctrl+Shift+R / incognito), because the stale `runtime~main.js` is still cached client-side. `pnpm build` output itself stays valid; only dev-server state is corrupted.

## 准确性与抗幻觉约定（Accuracy & anti-hallucination）

目标：不把“没验证过的东西”当事实输出；能算的用机器算，能查的查来源，拿不准的直说，交付前用脚本兜底。**不承诺“绝对零错误”**（这本身不可信），但保证错误可被机器复核、可复现。

按内容类型分流：
1. **可计算/可验证**（求导、积分、代数、方程、极限、数值、测验答案、代码运行、链接可达）→ 用工具机器验证，不靠记忆：
   - 符号：SymPy 核对 `sp.simplify(左边-右边)==0`；
   - 数值兜底：纯 Python 中心差分（`(f(x+h,y)-f(x-h,y))/(2h)`）；
   - 链接：`web_fetch` 打开确认（HTTP 200 + 标题/内容对得上）。
2. **定义 / 定理 / 标准结论** → 保守、标准表述；能引权威来源就引（同济《高等数学》、OpenStax Calculus、MIT OCW 18.02、Wolfram MathWorld 等），**只引真打开确认过的链接**，未核实不写具体页码/数字。
3. **现实类比 / 观点 / 风格** → 明确标注“这是比喻 / 我的建议”，不作为事实断言。
4. **不确定** → 直接说“不确定 / 需要核实”，给出核实办法，绝不编一个看起来对的。

SymPy 精确核对工作流（本机已用 uv 建好 `.venv-sympy`，`.gitignore` 已忽略 `.venv-sympy/`、`.uv-cache/`）：
```bash
# 首选：uv 单文件脚本（PEP 723 自动装 sympy）
uv run scripts/check_math_facts.py
# 兜底（无 uv）：.venv-sympy/bin/python scripts/check_math_facts.py
```
无数值/符号库时，用中心差分数值微分兜底复核。

交付前 checklist：① 算例/测验答案过 SymPy；② 引用链接过 `web_fetch`；③ `pnpm build` + `node scripts/check-math.mjs`；④ 输出标注“已核验 / 推测 / 不确定”；⑤ 长文分块写、逐块自检。

## History: pre-existing breakage (all fixed 2026-11-29)

The following were present at the 2026-11-25 snapshot and have since been repaired; do not reintroduce them:

- `HeroSurface.tsx` and `GeoGebraLab.tsx` were missing — both now exist.
- `AreaDifferentialLab.tsx` used `mapbad` and was truncated after `</g>` — fixed, with `AreaDifferentialLab.module.css` added.
- `SurfaceExplorer.tsx:70` had an extra `)` — fixed.
- Five components used `@ts-expect-error` for CSS modules — changed to `@ts-ignore`.
- `06-differentiability.mdx` used `<Callout>` without importing it — import added.
- `02-definition.mdx` used a bare `|` in a table formula — changed to `\vert`.
