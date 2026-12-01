# 内容许可：CC BY-NC-SA 4.0

本仓库的**讲义内容**（不是代码）采用
[知识共享 署名-非商业性使用-相同方式共享 4.0 国际](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh-hans)
许可协议，简称 **CC BY-NC-SA 4.0**。

协议全文（具有法律效力的正式文本）：
<https://creativecommons.org/licenses/by-nc-sa/4.0/legalcode.zh-hans>

英文原文（如有歧义以此为准）：<https://creativecommons.org/licenses/by-nc-sa/4.0/legalcode.en>

## 覆盖范围

**适用**（以下内容按 CC BY-NC-SA 4.0 授权）：

- `docs/` 下的全部教程正文（`.mdx`），包括文字、公式、表格、习题与自测题
- 讲义中手写的 SVG 插图、几何示意图、坐标轴与曲线图
- 解释性的注释文字、章节导读、术语解释、“动手任务”描述

**不适用**（以下内容按 [MIT](./LICENSE) 授权）：

- `docusaurus.config.ts`、`sidebars.ts`、`tsconfig.json`、`*.yaml` 等配置
- `src/components/` 下的全部 React/TypeScript 组件
  （`SliceLab`、`GradientDescentLab`、`BinaryLab`、`CacheLab` 等 16 个交互实验）
- `src/css/` 下的样式表、`src/components/lab/` 下的共享外壳
- `package.json`、构建脚本
- `src/data/course.ts`、`src/pages/index.tsx` 中的教程目录数据与卡片文案（它们是站点程序的一部分，不是讲义正文）

**分界原则**：你可以把这里的交互实验组件单独拿进自己的项目（MIT 允许，保留版权声明即可）；
但要复制讲义正文、换名字当成自己的课卖，不行。

## 第三方内容另有其许可

`static/vendor/katex/` 来自 KaTeX（MIT），保留其原始授权；
`GeoGebraLab` 组件调用的 GeoGebra 服务**仅限非商业使用**，其条款优先于本协议。
详见 [THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md)。

**特别注意**：CC BY-NC-SA 4.0 的 NC（非商业）条款，与 GeoGebra 的非商业限制方向一致，
但并不等于「你可以为了商用而去掉 GeoGebra」——两者是各自独立的限制，都要满足。

## 你被允许做

- **分享**：复制、转载本站任意讲义，发布到任何平台（个人博客、知乎、公众号、教学平台、纸质讲义）
- **改编**：改写、翻译、增删、重排、做成幻灯片或视频、抽成你自己的教案
- **教学使用**：在自己的教学、社团、培训班里使用（只要不额外向学生收费卖这份材料）

## 你必须遵守

| 条件 | 含义 | 具体怎么做 |
| --- | --- | --- |
| **署名 BY** | 保留原作者署名 | 注明「作者：idleport」并链回 <https://idleport.github.io/visual-tutorial/> ，保留原许可协议链接，并**说明你是否做了修改** |
| **非商业 NC** | 不得用于商业目的 | 不能把讲义放进付费课、付费电子书、带广告的付费专栏，不能用于培训机构招生宣传材料 |
| **相同方式共享 SA** | 你的改编也要同样开放 | 你改过的版本，必须以 **CC BY-NC-SA 4.0**（或兼容的更严格协议）发布，不能改成「保留所有权利」 |

## 不需要许可就能做的事

以下属于协议允许、且法律本身也认可的情形，**不必**征求同意：

- 链接、转载标题+摘要
- 教学、备课、个人学习中的复制与打印
- 合理引用（引用一小段并注明出处，用于评论、说明、教学）
- 机器抓取与索引（搜索引擎、AI 训练等请遵守各平台自己的 robots 条款）

## 免责

本站内容仅用于教学演示，不构成任何专业建议，也不保证正确性完备。
数学示例中的数值、坐标、单位均按教学需要简化书写，推导过程可能省略严格性论证。
发现错误请提 Issue，我会改，但不承担因使用本内容造成的任何后果。

## 联系方式

需要**商业授权**（在收费教程、出版物、企业培训、广告合作的站点中使用这些讲义），
或者需要**豁免 NC 条款**，请先通过 GitHub Issues 联系作者取得书面许可。
