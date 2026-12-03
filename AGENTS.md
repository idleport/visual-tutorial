# AGENTS.md

Docusaurus 3.10 teaching site (React 19, TypeScript, MDX) for **数学与计算机方向的教程站**, categorized by **用途场景（功能）** into six groups: 数理基础 / 编程入门 / 数据分析与 AI / Web 开发 / 计算机系统 / 工具与工程化. Tutorials with content written so far: 高等数学 (currently 多元函数微分学 — 偏导数+全微分 已上线，其余章节为待填充占位), 机器学习, Python 数据科学工具, 计算机组成原理, JavaScript (currently 异步 5 讲 已上线，其余模块为待填充占位). The homepage also lists 16 catalog-only tutorials (线性代数/离散数学/概率论; C 语言/网络/数据库/React/Node.js; Python 编程/Java/深度学习/PostgreSQL/Git/Docker/Linux/TypeScript) whose content is still to be filled. All visible copy is Simplified Chinese (`zh-Hans` is the only locale); keep UI text and lesson content Chinese.

Tutorial-authoring rules from the user (2026-11-30): tutorials must be 图文并茂 (rich with figures/diagrams), 通俗易懂 (plain language), and 能和读者产生交互 (include hands-on interactive labs). Follow these for all new lessons.

## Communication

- 与用户交流时使用简体中文；代码、命令、路径和标识符保持原样。

## Commands

Use **pnpm** (`pnpm-lock.yaml` is authoritative; the README's `npm` commands are generic Docusaurus boilerplate). Node >= 20.

- `pnpm start` – dev server with live reload.
- `pnpm build` – production build into `build/`. This is the only check for MDX syntax, missing component imports, and internal links. `onBrokenLinks: 'throw'` makes any bad link fail the build.
- `pnpm typecheck` – `tsc` only. The Docusaurus build uses SWC and does **not** typecheck, so run both `pnpm typecheck` and `pnpm build` before calling work done.
- `pnpm serve` – serve an existing `build/`; `pnpm clear` – delete the `.docusaurus` cache when generated content looks stale.
- No test suite, linter, formatter, or CI config exists. Don't invent those commands.

## Content model

- **Fully-built courses** (each with multiple lessons + its own sidebar):
  - 高等数学: `docs/partial-derivatives/` — 已上线 16 篇（`intro.mdx` + `01`–`15` 偏导数+全微分；`intro.mdx` 用 `slug: /`，路由 `/docs/`，其余 slug 扁平如 `/slice`、`/total-intro`）+ 10 个"整门课章节"占位页（`c01`–`c07`、`c09`–`c11`，章节级「待填充」，slug 如 `/functions-limits`、`/infinite-series`）。Sidebar `math` 结构：导览 → 第 1–7 章（各一页）→「第 8 章 · 多元函数微分学」分类（下挂原 ①–⑤ 共 16 篇）→ 第 9–11 章（各一页）。
  - 机器学习: `docs/ML/*.mdx` (4 docs). Sidebar `ml`. Slugs `/ml/...`.
  - Python 数据科学工具: `docs/python-data/NN-*.mdx` (9 docs). Sidebar `pydata`. Slugs `/pydata/...`.
  - 计算机组成原理: `docs/cs-arch/*.mdx` (4 docs). Sidebar `csarch`. Slugs `/csarch/...`.
  - JavaScript: `docs/javascript/` — 已上线 6 篇（`intro.mdx` + `01`–`05` 异步 5 讲）+ 6 个"模块"占位页；其中「② 函数与作用域」已补齐 5 讲正文（`fn-01`–`fn-05`）、「③ 对象与原型」已补齐 5 讲正文（`obj-01`–`obj-05`）。Sidebar `js`：导览 + ①语言基础 + ②函数与作用域（分类：模块导览 + 5 讲）+ ③对象与原型（分类：模块导览 + 5 讲）+ ④数组与集合 +「⑤ 异步」分类 + ⑥⑦ 模块单页。归入 **Web 开发** 分组（2026-12-03 由「编程入门」移入）。Slugs `/js/` 与 `/js/...`。
- **Catalog-only courses** (one "导览/目录" page each, content to be filled later): `docs/courses/*.mdx` — 数理基础: linear-algebra, discrete-math, probability; 编程入门: c-language, python, java; 数据分析与 AI: deep-learning; Web 开发: react, nodejs, typescript; 计算机系统: network, database, postgresql; 工具与工程化: git, docker, linux. (JavaScript graduated to a full course on 2026-12-01; its old catalog page was removed. Node.js remains catalog-only.) Each catalog-only tutorial has its **own single-doc sidebar** (generated in `sidebars.ts` from `catalogCourses`, keyed by `course.key`), **except `discrete-math`**, which now has six chapter sub-pages `docs/courses/discrete-math/NN-*.mdx` and a custom multi-doc sidebar (key `discrete-math`, defined manually and excluded from the auto-generated single-doc list). These links resolve to `/docs/courses/<slug>` **not** `/courses/<slug>` — a doc `slug: /courses/x` is relative to the `/docs` base path, so link with `/docs/courses/x`. Each 导览 page has LessonMeta + 简介 + 先修要求 + 待填充大纲 table (no Quiz, no `.pd-next`).
- **One sidebar per tutorial** (user request: 一个教程一个目录索引; do NOT merge). Named sidebars for the fully-built tutorials: `mathSidebar`, `mlSidebar`, `pydataSidebar`, `csarchSidebar`, `jsSidebar`; plus one sidebar per catalog-only tutorial, generated in `sidebars.ts` from `catalogCourses` (key = `course.key`; `discrete-math` is a custom multi-doc sidebar, all others single-doc). There is **no** shared `courses` sidebar — a planned tutorial page shows only its own entry (and later its own chapters), never siblings. Each lesson page shows only its own collapsible index (sub-groups collapsed by default; Docusaurus auto-expands the current doc's group). Every doc id appears in exactly one sidebar.
- Docusaurus **strips numeric filename prefixes** when deriving doc ids. So `01-slice.mdx` → id `partial-derivatives/slice`, `01-supervised.mdx` → id `ML/supervised`. In `sidebars.ts`, reference the id **without** the numeric prefix; the prefixed name fails the build with "sidebar document ids do not exist".
- The numeric filename prefix only sets order. Keep filename order, `sidebar_position`, sidebar order, and slug consistent.
- Adding/renaming/reordering a lesson touches several places: MDX frontmatter, `sidebars.ts` (the relevant sidebar items), `src/data/course.ts`, the `<div className="pd-next">` nav block at the end of the preceding lesson, and (site-wide) navbar/footer in `docusaurus.config.ts`.
- Homepage (`src/pages/index.tsx`) is a **learning entry**, rebuilt 2026-12-01: short hero with the draggable `HeroSurface` → `现在开始` (5 available tutorials, **grouped by 用途场景**, one card per `modules` entry) → `先动手，再回头看公式` (4 featured labs plus a `<details>` list of all labs) → `更多教程与学习顺序` (the 16 `coming-soon` tutorials, **grouped by 用途场景** in a responsive grid) → `怎样学得更牢` (3 study notes). Both course sections are driven by `courseGroups` + each entry's `group` field; empty groups are omitted. Available courses come **before** planned courses; there are no English kickers, hardcoded counts, status pills, or a second closing CTA.
- Hero stats are derived from data, never hardcoded: `modules.length` (5), the sum of `modules[].count` (49 — this counts the 导览 pages, matching the per-card 讲数), and `labs.length` (18). `featuredLabNames` in `index.tsx` must match `labs[].name` exactly; a mismatch silently drops that featured card.
- Lesson template: frontmatter → imports via `@site/src/components/...` → `<LessonMeta … />` → `<p className="lesson-lead">` → sections → `<Quiz … />` → summary + `.pd-next`. Navbar has six `dropdown`s generated in `docusaurus.config.ts` from `courseGroups` + `catalogCourses` (用途场景: 数理基础/编程入门/数据分析与 AI/Web 开发/计算机系统/工具与工程化, each listing that group's tutorials), plus 实验台 and the right-side 教程首页 button; because they are generated from the data, navbar order stays in sync automatically. Footer still groups links by module.
- `src/data/course.ts` exports `modules` (5), `chapters` (15 讲；加上 `intro.mdx` 导览页共 16 篇文档), `mlLessons` (4), `pydataLessons` (9), `csarchLessons` (4), `labs` (18, 含 `GradientDescentLab`、事件循环模拟器、Promise 状态机), and `catalogCourses` (21 flat entries, each with a `group` field) plus `courseGroups` (6 用途场景 groups: 数理基础/编程入门/数据分析与 AI/Web 开发/计算机系统/工具与工程化). `ModuleKey` adds `'js'`; `GroupKey` adds `'tooling'`; the `accent` unions add `'sky'` and (for the 工具与工程化 group) `'emerald'`; homepage accent CSS lives in `src/pages/index.module.css` (`.plannedGroup.emerald` / `.courseCard.emerald`). Grouping is **functional (用途场景)**, not 数学/计算机 by subject. Tag types are narrow string unions — add new values if needed. The 49 讲 shown on the homepage comes from `modules[].count`, not from summing the lesson arrays.
- Interactive labs are hand-built SVG/React components in `src/components/`, each with a matching `.module.css`. Shared lab shell CSS is `src/components/lab/lab.module.css`; shared math helpers (`clamp`, `fmt`, `SURFACES`, `partialX`/`partialY`) are in `src/components/lab/math.ts`. Docs use page-global classes such as `.lesson-lead` from `src/css/custom.css`, not CSS modules.
- Template leftovers (`blog/`, `src/pages/helloReact.js`, `goodbyeReact.js`, `helloMarkdown.md`, `markdown-page.mdx`, `src/components/HomepageFeatures/`, `static/img/docusaurus*`, `static/img/undraw*`) were **removed on 2026-11-30** so they would stop being published and indexed. Do not recreate them; `src/pages/` holds only `index.tsx` + `index.module.css`.
- `pnpm-workspace.yaml` only holds pnpm settings (`allowBuilds`, `storeDir`); this is a single-package repo, not a monorepo. Its `storeDir` points outside this checkout, so prefer the already-installed `node_modules` and avoid reinstall churn.

## Interactive components

Existing labs: `SliceLab`, `LimitLab`, `SurfaceExplorer`, `AreaDifferentialLab`, `GradientLab`, `MixedPartialLab`, `DirectionWheel`, `PartialDrill`, `LinearizationLab`, `ErrorPropagationLab`, `GradientDescentLab`, `ArrayLab` (NumPy 切片), `DataFrameLab` (Pandas 筛选), `ChartLab` (Matplotlib 参数预览), `BinaryLab` (补码), `CacheLab` (缓存命中), `EventLoopLab` (事件循环模拟器), `PromiseLab` (Promise 状态机). Code runner: `CodeRunner` renders an editable code box + console + execution timeline; it runs the user's code in a **Web Worker** (`static/js/code-runner-worker.js`, plain ASCII, loaded via `useBaseUrl`, not bundled) so infinite loops can't freeze the page, with a 3s timeout and a mocked `fetch`/`login`/`getProfile`/`getOrders` so lesson snippets run deterministically. Decorative/static: `SliceDiagram`, `SecantDiagram`, `HeroSurface` (homepage canvas saddle), `GeoGebraLab` (loads GeoGebra 3D from CDN with an offline fallback). All are referenced from MDX via `@site/src/components/...`.

## Math / build quirks

- Docs use `remark-math` + `rehype-katex`: `$...$` inline, `$$...$$` block. Math plugins are configured for docs only.
- KaTeX CSS and fonts are vendored under `static/vendor/katex/` and imported through `src/css/custom.css` (`@import url('../../static/vendor/katex/katex.min.css');`), so webpack rewrites the `fonts/*` URLs with the `baseUrl` prefix and emits hashed font files under `assets/fonts/`. Do **not** go back to `stylesheets: [{href: '/vendor/katex/katex.min.css'}]` in the config: that path is root-absolute and 404s on GitHub Pages (`baseUrl: /visual-tutorial/`). Keep it self-hosted; no CDN (GeoGebra is the only CDN consumer, and it has an offline fallback).
- Put `\big|` / `|_{...}` inside math as `\big\vert` / `\vert` when the formula sits in a Markdown table: a bare `|` is parsed as a cell separator and breaks the inline math, causing an MDX "Could not parse expression with acorn" build error. Outside tables (inside `$$...$$`) bare `|` is fine.
- `future.v4: true` enables `@docusaurus/faster` (Rspack/SWC). Keep `@docusaurus/faster` pinned to the same 3.10.x version as the core packages.
- Never edit `.docusaurus/` or `build/`; they are generated. `.docusaurus/` can contain stale route metadata from deleted template docs — trust `docs/` and `sidebars.ts` instead.
- CSS-module imports in `.tsx` use `// @ts-ignore`, not `@ts-expect-error` — the latter becomes an "Unused directive" error under `pnpm typecheck`.

## Deployment (GitHub Pages)

Deployed as a **project site**: `https://idleport.github.io/visual-tutorial/` from repo `idleport/visual-tutorial`. The matching config is `url: 'https://idleport.github.io'`, `baseUrl: '/visual-tutorial/'`, `organizationName: 'idleport'`, `projectName: 'visual-tutorial'`, `trailingSlash: false`. For a user site (`<user>.github.io`) the repo name must equal the user name and `baseUrl` goes back to `'/'`.

- CI is `.github/workflows/deploy.yml`: pnpm install `--frozen-lockfile` → `pnpm typecheck` → `pnpm build` → upload `build/` → `actions/deploy-pages`. The Pages source in repo settings must be **GitHub Actions**, and the `github-pages` environment must not have required reviewers.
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

- **Never paste third-party lesson text or images into `docs/`** expecting MIT to cover it. Attributed short quotes for teaching are fine; copied prose is not authorised by either license.
- `GeoGebraLab` embeds GeoGebra from `geogebra.org`, which is **non-commercial only**. The site as a whole therefore must not be monetised (paid courses, ads, sponsorship, print sales). The `Made with GeoGebra®` credit line in that component is a license requirement — do not remove it. Removing the component is the only way to lift the restriction.
- Every new bundled asset (font, icon, image, library) needs a line in `THIRD-PARTY-NOTICES.md` in the same commit.

## Verification

- Always run both `pnpm typecheck` and `pnpm build` before calling work done.
- `pnpm build` emits two harmless warnings on every page: the `onBrokenMarkdownLinks` deprecation notice, and html-minifier "No p element in scope but a p end tag" diagnostics (minifier's false positives on KaTeX output). Don't chase them.
- Visual check is possible in this workspace: `google-chrome --headless` can screenshot a locally served `build/`. Start `python3 -m http.server 8899` from `build/` in a background job, then screenshot with `--virtual-time-budget=5000` so CSS entry animations finish before capture. `read_image` can view PNGs **inside the workspace** (not `/tmp`). Clean up screenshot files and the background server afterwards.
- **Never run `pnpm build` while a `pnpm start` dev server is running**: both share `.docusaurus/`, and a build overwrites the dev server's generated chunk map / registry. The browser then requests a stale chunk name (e.g. `/01c0b473.js`), the dev server SPA-falls-back to `index.html` with **HTTP 200 + Content-Type: text/html**, and the JS parser throws `expected expression, got '<'` plus `Loading chunk ... failed` (triggered by `Link` preload on hover/click). Fix in order: stop the dev server → `pnpm clear` → restart `pnpm start` → hard-refresh the browser (Ctrl+Shift+R / incognito), because the stale `runtime~main.js` is still cached client-side. `pnpm build` output itself stays valid; only dev-server state is corrupted.

## History: pre-existing breakage (all fixed 2026-11-29)

The following were present at the 2026-11-25 snapshot and have since been repaired; do not reintroduce them:

- `HeroSurface.tsx` and `GeoGebraLab.tsx` were missing — both now exist.
- `AreaDifferentialLab.tsx` used `mapbad` and was truncated after `</g>` — fixed, with `AreaDifferentialLab.module.css` added.
- `SurfaceExplorer.tsx:70` had an extra `)` — fixed.
- Five components used `@ts-expect-error` for CSS modules — changed to `@ts-ignore`.
- `06-differentiability.mdx` used `<Callout>` without importing it — import added.
- `02-definition.mdx` used a bare `|` in a table formula — changed to `\vert`.
