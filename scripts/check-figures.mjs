#!/usr/bin/env node
/**
 * 图文并茂自检（棘轮式）：统计每篇讲义的静态图（<figure>）数量。
 *
 * 用户规则（2026-11-30 立规，2026-12-08 因 1.1 只有 1 张图再次纠正）：
 *   已上线的讲义小节 ≥ 2 张自绘静态图；章导览 ≥ 1 张知识地图。
 *
 * 存量债务已经存在（老讲义多数靠交互实验台，没有静态图），所以这里用「棘轮」：
 *   - 0 张的页面必须登记在 scripts/figures-baseline.json 里；
 *   - **新增**一篇 0 图的讲义 → FAIL，挡住回退；
 *   - 低于建议阈值的 → 只提示，不阻塞。
 *
 * 另含一项源码级硬检查（2026-12-09 事故后加）：SVG 图元上的
 * `className={cond ? styles.x : undefined}`（或 `&&` 写法）会退回浏览器默认
 * `fill: black`，把整块画成黑片。脚本扫 src/components 下所有 .tsx，命中 SVG 图元就 FAIL。
 * 确实要留空的，在该行（或上一行）写 `// svg-fill-ok` 说明理由即可放行。
 *
 * 用法：
 *   node scripts/check-figures.mjs            # 检查
 *   node scripts/check-figures.mjs --update   # 把当前 0 图清单写回基线（只应在「存量确实无法立刻补齐」时用）
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DOCS = path.join(ROOT, 'docs');
const BASELINE = path.join(ROOT, 'scripts', 'figures-baseline.json');
const update = process.argv.includes('--update');

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    const st = fs.statSync(p);
    if (st.isDirectory()) walk(p, out);
    else if (p.endsWith('.mdx')) out.push(p);
  }
  return out;
}

const rel = (p) => path.relative(ROOT, p).split(path.sep).join('/');

/* ---------- 源码级检查：SVG 图元的条件类名不能落到 undefined ---------- */
const SVG_SHAPES = new Set([
  'rect', 'circle', 'ellipse', 'line', 'path', 'polygon', 'polyline',
  'g', 'text', 'tspan', 'marker', 'clipPath', 'mask', 'use', 'image',
]);
/** 按扩展名递归收集文件（walk 只收 .mdx，这里要 .tsx）。 */
function walkExt(dir, ext, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    if (fs.statSync(p).isDirectory()) walkExt(p, ext, out);
    else if (p.endsWith(ext)) out.push(p);
  }
  return out;
}

const RISKY = [
  /:\s*undefined\b/,          // cond ? styles.x : undefined
  /className=\{\s*undefined\s*\}/, // 直接写 undefined
  /&&\s*styles\./,             // cond && styles.x（false 时整个属性消失）
];

/** 取出 `<Tag ...>` 这个开标签的属性文本（跨行、跳过 {} 内的 >）。 */
function openingTagAt(src, from) {
  let depth = 0;
  for (let i = from; i < src.length; i += 1) {
    const ch = src[i];
    if (ch === '{') depth += 1;
    else if (ch === '}') depth -= 1;
    else if (ch === '>' && depth === 0) return src.slice(from, i);
  }
  return src.slice(from, from + 800);
}

const usesSvgFillOk = (src, from, to) => /svg-fill-ok/.test(src.slice(Math.max(0, from - 120), to));

function lintSvgFill(onError) {
  const dir = path.join(ROOT, 'src', 'components');
  for (const file of walkExt(dir, '.tsx')) {
    const src = fs.readFileSync(file, 'utf8');
    const re = new RegExp(`<(${[...SVG_SHAPES].join('|')})\\b`, 'g');
    let m;
    while ((m = re.exec(src))) {
      const start = m.index;
      const tag = openingTagAt(src, start);
      if (!/className|style=/.test(tag)) continue;
      if (usesSvgFillOk(src, start, start + tag.length)) continue;
      if (!RISKY.some((r) => r.test(tag))) continue;
      const line = src.slice(0, start).split('\n').length;
      const snippet = tag.replace(/\s+/g, ' ').slice(0, 100);
      onError(`${rel(file)}:${line}  <${m[1]}> 的条件类名可能落到 undefined/false，SVG 会画成黑块：${snippet}`);
    }
  }
}

const fillErrors = [];
lintSvgFill((msg) => fillErrors.push(msg));
if (fillErrors.length > 0) {
  console.error('❌ SVG 图元的条件类名有落空风险（会让图元退回默认 fill:black）：');
  for (const e of fillErrors) console.error(`   - ${e}`);
  console.error('\n修法：else 分支给真实类（如 styles.rowBg），或显式 fill="none"；确有需要就在该行加 // svg-fill-ok。');
  process.exit(1);
}

const rows = [];
for (const file of walk(DOCS)) {
  const src = fs.readFileSync(file, 'utf8');
  if (!src.includes('<LessonMeta')) continue;
  if (/time="规划中"/.test(src)) continue;

  const figures = (src.match(/<figure\b/g) || []).length;
  const labs = (src.match(/^\s*<([A-Za-z0-9]+Lab)\s*\/>/gm) || []).length;
  const isChapterIntro = /level="章节导览"/.test(src);
  const threshold = isChapterIntro ? 1 : 2;

  rows.push({ file: rel(file), figures, labs, threshold });
}

const baseline = new Set(
  fs.existsSync(BASELINE) ? JSON.parse(fs.readFileSync(BASELINE, 'utf8')) : [],
);

const zero = rows.filter((r) => r.figures === 0);
const newZero = zero.filter((r) => !baseline.has(r.file));
const fixed = [...baseline].filter((f) => !zero.some((r) => r.file === f));
const warn = rows.filter((r) => r.figures > 0 && r.figures < r.threshold);

if (update) {
  const next = zero.map((r) => r.file).sort();
  fs.writeFileSync(BASELINE, `${JSON.stringify(next, null, 2)}\n`, 'utf8');
  console.log(`已更新基线：${next.length} 篇 0 图讲义登记在 ${rel(BASELINE)}`);
  process.exit(0);
}

const pad = (s, n) => String(s).padEnd(n, ' ');
const head = `${pad('静态图', 8)}${pad('实验台', 8)}${pad('建议', 6)}讲义`;
console.log(head);
console.log('-'.repeat(head.length + 10));
for (const r of [...rows].sort((a, b) => a.figures - b.figures || a.file.localeCompare(b.file))) {
  const flag = r.figures === 0 ? '  ← 存量' : r.figures < r.threshold ? '  ← 建议补图' : '';
  console.log(`${pad(r.figures, 8)}${pad(r.labs, 8)}${pad(r.threshold, 6)}${r.file}${flag}`);
}

console.log(
  `\n共 ${rows.length} 篇：达标 ${rows.length - zero.length - warn.length}、` +
    `建议补图 ${warn.length}、零图 ${zero.length}（其中存量 ${zero.length - newZero.length}、新增 ${newZero.length}）。`,
);

if (newZero.length > 0) {
  console.error('\n❌ 有讲义一张静态图都没有，且不在基线里（图文并茂的硬底线）：');
  for (const r of newZero) console.error(`   - ${r.file}`);
  console.error('\n如果确实是刚起草的骨架，请先补图；确需暂缓，用 --update 登记进基线（会留下记录）。');
  process.exit(1);
}

if (fixed.length > 0) {
  console.log('\n可以更新基线了（这些页面已经补上图）：');
  for (const f of fixed) console.log(`   - ${f}`);
}

console.log('\n✅ 没有「新增的零图讲义」。');
process.exit(0);
