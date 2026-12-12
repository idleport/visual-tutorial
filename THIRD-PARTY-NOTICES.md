# 第三方资源声明

本仓库（可视化教程 · 数学与计算机）自身的许可：

- 代码：[MIT](./LICENSE)
- 讲义内容：[CC BY-NC-SA 4.0](./LICENSE-CONTENT.md)

以下列出的内容**不归本项目所有**，遵循各自的原始许可，本节声明优先于上两项。

## 1. GeoGebra —— 仅限非商业使用 ⚠️

本项目的 `src/components/GeoGebraLab.tsx` 组件在页面加载时，从 GeoGebra 官方 CDN
请求运行库并内嵌 GeoGebra 3D 绘图应用：

```
https://www.geogebra.org/apps/deployggb.js
```

- **许可**：GeoGebra GmbH 的[非商业许可协议](https://www.geogebra.org/license)（非开源）
- **源码**：GeoGebra 的源码另按 [EUPL v1.2](https://interoperable-europe.ec.europa.eu/collection/eupl/eupl-text-eupl-12) 授权
- **语言文件/界面素材**：CC BY-NC-SA（4.0 或更高）
- **关键限制**：GeoGebra 只授权**非商业用途**。商业使用需向
  `office@geogebra.org` 单独申请授权与合作协议。
- **署名要求**：许可条约定的署名形式是「Made with GeoGebra®」加指向
  <https://www.geogebra.org> 的链接——本项目已在 `GeoGebraLab` 组件底部展示该署名。

**对本项目的直接约束**：因为站内嵌入了 GeoGebra，**整站不能用于商业目的**
（付费课程、招生推广、出版物、广告变现等），除非先取得 GeoGebra 商业许可，
或彻底移除 `GeoGebraLab` 组件。这条限制独立于本项目的 CC BY-NC-SA 4.0——
即使你获得了本项目作者的商业授权，GeoGebra 那部分仍需另行解决。

**离线回退**：该组件在 CDN 加载失败时会显示提示并给出站内纯 SVG 实验的链接；
那些站内实验组件是本项目原创代码，仅受 [MIT](./LICENSE) 约束，可商用。

## 2. KaTeX —— MIT

`static/vendor/katex/` 下是 KaTeX 的样式表与字体文件，用于服务端渲染公式，
统一走自托管路径（不请求外部 CDN）。

- 版权：Copyright (c) Khan Academy and other contributors（具体年份以原 LICENSE 文件为准）
- 许可：MIT，全文见 <https://github.com/KaTeX/KaTeX/blob/main/LICENSE>
- 组件：`katex.min.css` + `fonts/` 下 60 个字体文件

按 MIT 要求，本仓库**原样保留**这些文件，不做许可声明层面的修改。

## 3. MicroPython（WebAssembly 构建）—— MIT

`src/components/PyRunner.tsx` 是「在浏览器里跑 Python」实验台，解释器从
`static/vendor/micropython/` 自托管加载（不请求外部 CDN）：

| 文件 | 说明 |
| --- | --- |
| `micropython.wasm` | MicroPython 核心的 WebAssembly 部分，449,553 字节 |
| `micropython.mjs` | Emscripten 生成的 JavaScript 胶水层，110,120 字节 |

两个文件都来自 npm 包 `@micropython/micropython-webassembly-pyscript@1.29.0-6`
（PyScript 变体，运行 `print` 报 `MicroPython v1.29.0-6.gc763859f35 on 2026-08-25`）。

- 版权：Copyright (c) 2013-2026 Damien P. George
- 许可：MIT，全文见 <https://github.com/micropython/micropython/blob/master/LICENSE>
- 上游页面：<https://micropython.org/>

按 MIT 要求，本仓库**原样保留**这两个文件，不做许可声明层面的修改。
解释器跑在独立的 module worker（`static/js/py-runner-worker.mjs`，本项目原创、MIT）里，
读者代码只在该 worker 内执行，不经过网络。

## 4. 数学插件 —— MIT

用于在 MDX 中支持 `$...$` / `$$...$$`：

| 包 | 许可 |
| --- | --- |
| `remark-math` | MIT |
| `rehype-katex` | MIT |
| `@mdx-js/react` | MIT |

## 5. Docusaurus 及其依赖 —— MIT

`@docusaurus/core`、`@docusaurus/preset-classic`、`@docusaurus/faster`、
`@docusaurus/theme-classic` 等，版权归 Meta Platforms, Inc. 及 Docusaurus 贡献者所有，MIT 许可。

`React`、`React DOM`（Meta Platforms, Inc.）同样为 MIT。

完整依赖树与各自许可可用以下命令查看：

```bash
pnpm licenses list
```

## 6. 静态图片

`static/img/` 下只剩三个文件，均为本项目自制：

| 文件 | 用途 |
| --- | --- |
| `logo.svg` | 导航栏 logo |
| `favicon.svg` | 站点图标（`docusaurus.config.ts` 的 `favicon`） |
| `social-card.png` | 社交分享卡（`themeConfig.image`，1200×539） |

Docusaurus 初始化模板自带的图片（`undraw_docusaurus_*.svg`、`docusaurus.png`、
`docusaurus-social-card.jpg`、模板 `favicon.ico`）已于 2026-11-30 全部删除，
以免出现在公开站点的 `/img/` 下并被误认为本项目的插图。git 历史里仍可找回。

## 7. 商标

- **GeoGebra®** 是 GeoGebra GmbH 的注册商标
- **GitHub®** 是 GitHub, Inc. 的注册商标

本项目与上述主体**无隶属或背书关系**。文中提及仅用于说明技术依赖关系的出处。
