# 可视化教程 · 数学与计算机

用**能动手的实验**讲清抽象概念：偏导数、全微分、机器学习、Python 数据科学工具、计算机组成原理。

站点是纯静态的 Docusaurus 3 站，构建后可直接放到任何静态托管（GitHub Pages / 任意静态服务器），**运行时不依赖远程服务**：KaTeX 样式与字体自托管，几何实验全部是手写 SVG/React。

## 内容结构

| 模块 | 文档目录 | 侧边栏 | 状态 |
| --- | --- | --- | --- |
| 高等数学（偏导数 + 全微分） | `docs/partial-derivatives/` | `math` | 16 讲，已上线 |
| 机器学习 | `docs/ML/` | `ml` | 4 讲，已上线 |
| Python 数据科学工具 | `docs/python-data/` | `pydata` | 9 讲，已上线 |
| 计算机组成原理 | `docs/cs-arch/` | `csarch` | 4 讲，已上线 |
| 其余 9 门课程（线性代数、离散数学、概率论、C、网络、数据库、JS、React、Node） | `docs/courses/` | `courses` | 仅导览大纲，内容待填充 |

首页 `src/pages/index.tsx` 是课程目录页，数据来自 `src/data/course.ts` 的 `courseCatalog`。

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

## 部署到 GitHub Pages

站点地址：<https://idleport.github.io/visual-tutorial>
仓库名：`visual-tutorial`（因此 `baseUrl` 必须带 `/<仓库名>/` 前缀）

### 一次性配置

**顺序很重要**：先开 Pages 的 Source，再推送代码。反过来推，第一次 workflow 会直接在
`configure-pages` 这一步失败（`HttpError: Not Found` / `Get Pages site failed`），
改了设置还要再点一次「重新运行作业」重来。

1. 在 GitHub 新建仓库 `visual-tutorial`，**不要**勾选 Add README / .gitignore / license，保持空仓库。
2. 仓库 **Settings → Pages → Build and deployment → Source** 选 **GitHub Actions**（不是 `Deploy from a branch`）。
3. 仓库 **Settings → Environments → github-pages**：确认没有 `Required reviewers` 之类的保护规则，
   否则 `deploy` 会一直停在 `Waiting for approval`，看着像失败其实是在等人点同意。
4. 本地绑定远程并推送：

   ```bash
   git init -b main          # 若还没有仓库
   git add -A
   git commit -m "init"
   git remote add origin git@github.com:idleport/visual-tutorial.git
   git push -u origin main
   ```

推送后 `.github/workflows/deploy.yml` 会自动执行：`pnpm install --frozen-lockfile` → `pnpm typecheck`
→ `pnpm build` → 上传 `build/` 并发布。在 Actions 标签页能看到 `Deploy to GitHub Pages` 运行；
**`build` 和 `deploy` 两个 job 都变绿才算真上线**，`deploy` 会打印站点地址。

### workflow 里两处容易改错的地方

- **pnpm 版本只有一个来源**：`package.json` 的 `"packageManager": "pnpm@12.23.0"`。
  `pnpm/action-setup@v4` 里**不要**再写 `with: version:`——两处都写，一旦不一致会报
  `Multiple versions of pnpm specified` 或 `ERR_PNPM_BAD_PACKAGE_MANAGER`。升级 pnpm 只改 `package.json` 一处。
- **不要加 `cache: pnpm`**：`setup-node` 的 pnpm 缓存会在装依赖之前就去校验 store 路径，
  路径还没生成时直接 `Path Validation Error ... hence no cache is being saved`，把整个 build job 判失败
  （本站就踩过这个坑）。依赖只有十几个包，装一次十几秒，缓存省下的时间还不够排查它的。
- `storeDir` 覆盖：`pnpm-workspace.yaml` 里写的是本机绝对路径 `/data/dsh-home/...`，runner 上没有这个路径。
  workflow 用 `--store-dir` 参数和 `npm_config_store_dir` 环境变量把 store 指到 `runner.temp`，
  **不要为了 CI 去改那个文件**——改了会让你本地重新下载全部依赖。

### 自定义域名（可选）

1. 把域名写进 `static/CNAME`（单行，不带协议、不带路径）。
2. 域名 DNS 加 `A` 记录指向：

   ```
   185.199.108.153
   185.199.109.153
   185.199.110.153
   185.199.111.153
   ```

3. 仓库 Settings → Pages 勾选 **Enforce HTTPS**。
4. 换成自定义域名后，`docusaurus.config.ts` 里的 `url` 改成新域名，`baseUrl` 改回 `'/'`，然后重新构建推送。

`static/CNAME` 放在 `static/` 里才会被每次构建拷进 `build/`，写在别处会被下一次构建抹掉。

## 目录约定

```
docs/                 MDX 课程内容（每个模块一个子目录）
src/components/       交互实验与页面组件（每个组件配 .module.css）
src/components/lab/   实验共享外壳 CSS 与数学工具函数
src/css/custom.css    全站样式基线 + KaTeX 样式引入
src/data/course.ts    课程目录 / 章节 / 实验的单一数据源
src/pages/index.tsx   课程目录首页
static/               .nojekyll、img/、vendor/katex/（原始 KaTeX 资源）
sidebars.ts           五个独立侧边栏：math / ml / pydata / csarch / courses
```

**站内跳转一律用 `<Link to="...">`**（`@docusaurus/Link`），它会自动补 `baseUrl`；写裸 `<a href="/docs/...">` 在 GitHub Pages 子路径下会 404。这一点在 `AGENTS.md` 里有记录。

## 许可证

本项目**代码与内容分别授权**：

| 范围 | 内容 | 许可 |
| --- | --- | --- |
| **代码** | `docusaurus.config.ts`、`sidebars.ts`、`*.ts`/`*.tsx`、`*.css`、构建脚本 | [MIT](./LICENSE) |
| **讲义** | `docs/` 下的正文与插图（`src/` 下的目录数据属于代码） | [CC BY-NC-SA 4.0](./LICENSE-CONTENT.md) |

简言之：**交互实验组件可以随便拿去用**（保留版权声明即可），
**讲义可以转载、改编、用于自己的课堂**，但必须署名、注明修改、以同样协议分享，**且不得用于商业用途**。

第三方资源（KaTeX、GeoGebra、Docusaurus、React 等）的许可与例外说明见
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md)。

> ⚠️ 注意 GeoGebra 只授权**非商业**用途，因此本站整体不可用于商业场景。
> 若需商业授权，请先联系作者。

