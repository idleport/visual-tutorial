# 可视化教程

用**能动手的实验**讲清抽象概念：函数与极限、偏导数、全微分、机器学习、Python 数据科学工具、计算机组成原理。

站点是纯静态的 Docusaurus 3 站，构建后可直接放到任何静态托管（GitHub Pages / 任意静态服务器），**运行时不依赖远程服务**：KaTeX 样式与字体自托管，几何实验全部是手写 SVG/React。

## 内容结构

| 模块                                                                      | 文档目录                    | 侧边栏    | 状态                   |
| ------------------------------------------------------------------------- | --------------------------- | --------- | ---------------------- |
| 高等数学（函数与极限 + 偏导数 + 全微分）                                  | `docs/partial-derivatives/` | `math`    | 26 讲，已上线          |
| 机器学习                                                                  | `docs/ML/`                  | `ml`      | 4 讲，已上线           |
| Python 数据科学工具                                                       | `docs/python-data/`         | `pydata`  | 9 讲，已上线           |
| 计算机组成原理                                                            | `docs/cs-arch/`             | `csarch`  | 4 讲，已上线           |
| JavaScript                                                                | `docs/javascript/`          | `js`      | 6 讲，已上线           |
| 其余 8 套教程（线性代数、离散数学、概率论、C、网络、数据库、React、Node） | `docs/courses/`             | `courses` | 仅导览大纲，内容待填充 |

首页 `src/pages/index.tsx` 是教程目录页，按**用途场景**分组（数理基础 / 编程入门 / 数据分析与 AI / Web 开发 / 计算机系统），数据来自 `src/data/course.ts` 的 `catalogCourses` 与 `courseGroups`。

## 本地开发

需要 Node >= 20。本项目**以 pnpm 为准**（`pnpm-lock.yaml` 是唯一锁文件）。

```bash
pnpm install
pnpm start          # 开发服务器，默认 http://localhost:3000
```

## 校验与构建

```bash
pnpm typecheck      # tsc，只查类型
pnpm build          # 生产构建到 build/，同时检查 MDX 语法、缺失组件、站内链接
pnpm serve          # 本地预览已构建的 build/
```

`pnpm build` 是唯一能发现坏链的关卡（`onBrokenLinks: 'throw'`）。提交前请**同时**跑 `pnpm typecheck` 和 `pnpm build`。

> ⚠️ **不要在有 `pnpm start` 在跑的时候执行 `pnpm build`**。两者共用 `.docusaurus/`，构建会覆盖开发服务器的 chunk 映射，浏览器随后请求不存在的旧 chunk，报 `expected expression, got '<'` 和 `Loading chunk ... failed`。
> 出现该报错时按顺序处理：停掉 dev server → `pnpm clear` → 重新 `pnpm start` → 浏览器硬刷新（Ctrl+Shift+R）。

## 目录约定

```
docs/                 MDX 教程内容（每个模块一个子目录）
src/components/       交互实验与页面组件（每个组件配 .module.css）
src/components/lab/   实验共享外壳 CSS 与数学工具函数
src/css/custom.css    全站样式基线 + KaTeX 样式引入
src/data/course.ts    教程目录 / 章节 / 实验的单一数据源
src/pages/index.tsx   教程目录首页
static/               .nojekyll、img/、vendor/katex/（原始 KaTeX 资源）
sidebars.ts           每套教程一个独立侧边栏：5 套已上线（math/ml/pydata/csarch/js）+ 8 套规划各自一个
```

**站内跳转一律用 `<Link to="...">`**（`@docusaurus/Link`），它会自动补 `baseUrl`；写裸 `<a href="/docs/...">` 在 GitHub Pages 子路径下会 404。这一点在 `AGENTS.md` 里有记录。

## 许可证

本项目**代码与内容分别授权**：

| 范围     | 内容                                                                     | 许可                                    |
| -------- | ------------------------------------------------------------------------ | --------------------------------------- |
| **代码** | `docusaurus.config.ts`、`sidebars.ts`、`*.ts`/`*.tsx`、`*.css`、构建脚本 | [MIT](./LICENSE)                        |
| **讲义** | `docs/` 下的正文与插图（`src/` 下的目录数据属于代码）                    | [CC BY-NC-SA 4.0](./LICENSE-CONTENT.md) |

简言之：**交互实验组件可以随便拿去用**（保留版权声明即可），
**讲义可以转载、改编、用于自己的教学**，但必须署名、注明修改、以同样协议分享，**且不得用于商业用途**。

第三方资源（KaTeX、GeoGebra、Docusaurus、React 等）的许可与例外说明见
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md)。

> ⚠️ 注意 GeoGebra 只授权**非商业**用途，因此本站整体不可用于商业场景。
> 若需商业授权，请先联系作者。
