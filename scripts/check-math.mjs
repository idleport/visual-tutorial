#!/usr/bin/env node
/**
 * 数学公式渲染自检（防止「公式没渲染」类问题）。
 *
 * 检查两类问题：
 *  A. 源码层（docs/**\/*.mdx）
 *     1) 标题（h1–h4）里写了 $...$（会让右侧目录出现裸文本）。
 *     2) 组件字符串属性（Quiz / Checklist / Fold）里 LaTeX 反斜杠写成单个（会被 JS 当转义吃掉，渲染成 rac{…}）。
 *     3) 表格/正文里 $...$ 中用了裸 |（应写 \vert，否则 MDX 解析报错）。
 *     4) TSX/MDX 的 tex="..." 字面量里出现双反斜杠（JSX 属性是原始文本）。
 *     5) 导入路径写成小写 @docusaurus/link。
 *  B. 构建产物层（build/docs/**\/*.html，需先 pnpm build）
 *     4) 可见文本里仍残留 $\partial \frac ^{ _{ rac{ 等（说明没被 KaTeX 渲染）。
 *     5) 右侧目录（table-of-contents）文本里含 $ \ ^{ _。
 *
 * 用法：node scripts/check-math.mjs   （有 error 时 exit 1）
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const errors = [];
const warnings = [];

function walk(dir, filter, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    const st = fs.statSync(p);
    if (st.isDirectory()) walk(p, filter, out);
    else if (filter(p)) out.push(p);
  }
  return out;
}
const rel = (p) => path.relative(ROOT, p);

/* ---------------- A. 源码检查 ---------------- */
const mdxFiles = walk(path.join(ROOT, 'docs'), (p) => p.endsWith('.mdx'));

// 组件块（Quiz/Checklist/Fold）——里面的 LaTeX 反斜杠必须双写
function componentBlocks(s) {
  const blocks = [];
  const re = /<(Quiz|Checklist)\b[\s\S]*?\/>/g;
  let m;
  while ((m = re.exec(s))) blocks.push({ tag: m[1], text: m[0], index: m.index });
  const reFold = /<Fold\b[^>]*>/g;
  while ((m = reFold.exec(s))) blocks.push({ tag: 'Fold', text: m[0], index: m.index });
  return blocks;
}

for (const f of mdxFiles) {
  const s = fs.readFileSync(f, 'utf8');
  const lines = s.split('\n');

  lines.forEach((line, i) => {
    const ln = i + 1;
    // 1) 标题含 $
    if (/^\s*#{1,4}\s/.test(line) && line.includes('$')) {
      errors.push(`${rel(f)}:${ln}  标题里出现 $...$（会让右侧目录裸奔）：${line.trim().slice(0, 80)}`);
    }
    // 3) 表格行里 $...$ 内含裸 |（应写 \vert；纯正文的 |x| 合法，不管）
    if (/^\s*\|/.test(line)) {
      const spans = line.match(/\$[^$\n]+\$/g) || [];
      for (const sp of spans) {
        if (/(?<!\\)\|/.test(sp)) {
          errors.push(`${rel(f)}:${ln}  表格行的 $...$ 里用了裸 |（请写 \\vert）：${line.trim().slice(0, 80)}`);
          break;
        }
      }
    }
  });

  // 2) 组件块里单反斜杠的 LaTeX（漏双写）
  for (const b of componentBlocks(s)) {
    const baseLine = s.slice(0, b.index).split('\n').length;
    // 把已经双写的 \\ 先收成占位，避免误判
    const stripped = b.text.replace(/\\\\/g, '\u0000');
    const bad = /\\[a-zA-Z,]/.exec(stripped);
    if (bad) {
      errors.push(`${rel(f)}:${baseLine}  <${b.tag}> 组件字符串里 LaTeX 反斜杠要双写（如 '$\\\\frac{a}{b}$'），发现单个：${bad[0]}`);
    }
  }
}

// 6) TSX/MDX 里 tex="..." 字面量的双反斜杠
//    JSX 属性是原始文本，不像 JS 字符串；写成 `\\lim` 会被 KaTeX 当成换行。
const tsxFiles = walk(path.join(ROOT, 'src', 'components'), (p) => p.endsWith('.tsx'));
const attrFiles = [...mdxFiles, ...tsxFiles];
for (const f of attrFiles) {
  const s = fs.readFileSync(f, 'utf8');
  const re = /tex="([^"]*)"/g;
  let m;
  while ((m = re.exec(s)) !== null) {
    if (m[1].includes('\\\\')) {
      const line = s.slice(0, m.index).split('\n').length;
      errors.push(
        `${rel(f)}:${line}  tex="..." 字面量里出现双反斜杠；JSX 属性是原始文本，\\\\ 会被 KaTeX 当成换行（请用单反斜杠）。`,
      );
    }
  }
}

// 7) 导入路径小写（应为 @docusaurus/Link）
for (const f of attrFiles) {
  const s = fs.readFileSync(f, 'utf8');
  if (s.includes("from '@docusaurus/link'")) {
    errors.push(`${rel(f)}  Link 导入路径小写；应为 '@docusaurus/Link'。`);
  }
}

/* ---------------- B. 构建产物检查 ---------------- */
const buildDocs = path.join(ROOT, 'build', 'docs');
if (!fs.existsSync(buildDocs)) {
  warnings.push('未找到 build/docs/，跳过渲染层检查（请先 pnpm build）。');
} else {
  const htmlFiles = walk(buildDocs, (p) => p.endsWith('.html'));

  const stripForText = (html) =>
    html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<pre[\s\S]*?<\/pre>/gi, ' ')
      .replace(/<code[\s\S]*?<\/code>/gi, ' ')
      .replace(/<annotation[^>]*>[\s\S]*?<\/annotation>/gi, ' ')
      .replace(/<math[\s\S]*?<\/math>/gi, ' ')
      .replace(/<!--[\s\S]*?-->/g, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#x27;|&#39;/g, "'");

  const RAW_PATTERNS = [
    [/\\partial/, '\\partial'],
    [/\\frac/, '\\frac'],
    [/\\dfrac/, '\\dfrac'],
    [/\\sqrt/, '\\sqrt'],
    [/\\left|\\right/, '\\left/\\right'],
    [/\^\{/, '^{'],
    [/_\{/, '_{'],
    [/rac\{/, 'rac{（断字 frac，反斜杠被转义吃掉）'],
    [/\$[^$\n]{1,120}\$/, '$...$（未渲染的行内公式）'],
  ];

  for (const f of htmlFiles) {
    const html = fs.readFileSync(f, 'utf8');
    const text = stripForText(html);

    // 4) 可见文本残留
    for (const [re, label] of RAW_PATTERNS) {
      const m = re.exec(text);
      if (m) {
        const idx = m.index;
        const ctx = text.slice(Math.max(0, idx - 25), idx + 30).replace(/\s+/g, ' ').trim();
        errors.push(`${rel(f)}  可见文本残留 ${label}：…${ctx}…`);
      }
    }

    // 5) 右侧目录
    const toc = [...html.matchAll(/<a[^>]*class="table-of-contents__link[^"]*"[^>]*>([\s\S]*?)<\/a>/g)]
      .map((m) => m[1].replace(/<[^>]+>/g, '').trim());
    for (const t of toc) {
      if (/[$\\]|\^\{|_\{/.test(t)) {
        errors.push(`${rel(f)}  右侧目录含裸数学：${JSON.stringify(t)}`);
      }
    }
  }
}

/* ---------------- 输出 ---------------- */
for (const w of warnings) console.warn('WARN  ' + w);
if (errors.length === 0) {
  console.log(`\n✅ 公式渲染自检通过：${mdxFiles.length} 个讲义、${fs.existsSync(buildDocs) ? walk(buildDocs, (p) => p.endsWith('.html')).length : 0} 个构建页，未发现裸公式。`);
  process.exit(0);
} else {
  console.error(`\n❌ 公式渲染自检发现 ${errors.length} 处问题：\n`);
  for (const e of errors) console.error('  - ' + e);
  console.error('\n修复参考：AGENTS.md「公式渲染约定」——正文单反斜杠；组件走 MathText/TeX 且反斜杠双写；标题不写 $...$；表格 | 用 \\vert。');
  process.exit(1);
}
