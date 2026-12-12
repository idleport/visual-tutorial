// 生成 Logisim 的测试向量文件（读者下载用）。
//
//   node --experimental-strip-types scripts/gen-logisim-vectors.mjs
//   node --experimental-strip-types scripts/gen-logisim-vectors.mjs --check
//
// 设计要点：
//   ① 期望值一律由 src/components/lab/adderMath.ts 推导，本文件不写任何字面量答案。
//      站内的 AdderLab 与这里的向量走的是同一个 fullAdder()，所以「实验台显示的结果」
//      和「Logisim 判读者通过的答案」不可能互相矛盾。
//   ② --check 模式不写盘，只重算一遍并与磁盘上的文件逐字比对，供 CI 用。
//      这样手改生成物会当场被抓住。
//   ③ 向量格式按 Logisim 的约定：每行一组，`|` 左边是输入引脚，右边是输出引脚，
//      引脚顺序与标签必须和讲义里要求读者命名的引脚一致（A B Cin / S Cout）。

import {mkdir, readFile, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {fullAdder, addSub4} from '../src/components/lab/adderMath.ts';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = path.join(ROOT, 'static/downloads/logisim');
const CHECK_ONLY = process.argv.includes('--check');

function render(comment, header, rows) {
  // Logisim 的测试向量格式：表头一行列出所有引脚（多位于写 name[位宽]），
  // 之后每行用空白分隔给出各列的值；不接受 '|' 之类的分隔符。
  const lines = [
    ...comment.map((line) => `# ${line}`),
    '#',
    '# 这一行是列名，必须与电路里的引脚标签一字不差；多位引脚要写 [位宽]。',
    header.join(' '),
    ...rows.map((row) => [...row.inputs, ...row.outputs].join(' ')),
    '',
  ];
  return lines.join('\n');
}

// ---------- ① 一位全加器：穷举全部 8 种输入 ----------
function fullAdderRows() {
  const rows = [];
  for (const a of [0, 1]) {
    for (const b of [0, 1]) {
      for (const cin of [0, 1]) {
        const {sum, carryOut} = fullAdder(a, b, cin);
        rows.push({inputs: [String(a), String(b), String(cin)], outputs: [String(sum), String(carryOut)]});
      }
    }
  }
  return rows;
}

// ---------- ② 4 位行波加法器：穷举 16 × 16（c₀ = 0） ----------
function adder4Rows() {
  const rows = [];
  for (let a = 0; a < 16; a++) {
    for (let b = 0; b < 16; b++) {
      const aBits = a.toString(2).padStart(4, '0');
      const bBits = b.toString(2).padStart(4, '0');
      const result = addSub4(aBits, bBits, false);
      rows.push({
        inputs: [aBits, bBits],
        outputs: [result.bits, String(result.carryOut)],
      });
    }
  }
  return rows;
}

// ---------- ③ 自检：错一行就不许写盘 ----------
let failures = 0;
function check(label, ok, detail = '') {
  if (!ok) {
    failures += 1;
    console.error(`FAIL ${label}${detail ? ` — ${detail}` : ''}`);
  }
}

const fullRows = fullAdderRows();
check('全加器 8 行', fullRows.length === 8, `得到 ${fullRows.length}`);
check('输入组合不重复', new Set(fullRows.map((r) => r.inputs.join(''))).size === 8);
// 三个输入全 1 是唯一「和与进位同时为 1」的情况，也是最容易被连错的一行。
check('1+1+1 → S=1, Cout=1', fullRows[7].outputs.join('') === '11', fullRows[7].outputs.join(''));
// 全 0 必须全 0。
check('0+0+0 → S=0, Cout=0', fullRows[0].outputs.join('') === '00', fullRows[0].outputs.join(''));
// 只有一个 1 时不会进位。
check('恰一个输入为 1 的四种情况都不进位',
  fullRows.filter((r) => r.inputs.filter((v) => v === '1').length === 1).every((r) => r.outputs[1] === '0'));
// 恰两个 1 时一定进位、本位为 0。
check('恰两个输入为 1 的三种情况都进位且本位为 0',
  fullRows.filter((r) => r.inputs.filter((v) => v === '1').length === 2)
    .every((r) => r.outputs[0] === '0' && r.outputs[1] === '1'));

const adder4 = adder4Rows();
check('4 位加法器 256 行', adder4.length === 256, `得到 ${adder4.length}`);
check('4 位：0+0=0000 且无进位', adder4[0].outputs.join('') === '00000', adder4[0].outputs.join(''));
// 15 + 15 = 30 = 11110，低 4 位 1110，c₄ = 1
const maxRow = adder4.find((r) => r.inputs[0] === '1111' && r.inputs[1] === '1111');
check('4 位：15+15 → 1110 且 c₄=1', maxRow?.outputs.join('') === '11101', String(maxRow?.outputs.join('')));
// 每个和值都必须等于两输入之和的低 4 位（独立复算，不走 addSub4）
check('4 位：全部 256 组的和值独立复算一致', adder4.every((row) => {
  const a = Number.parseInt(row.inputs[0], 2);
  const b = Number.parseInt(row.inputs[1], 2);
  const expectSum = (a + b) & 0b1111;
  const expectCarry = a + b > 0b1111 ? '1' : '0';
  return row.outputs[0] === expectSum.toString(2).padStart(4, '0') && row.outputs[1] === expectCarry;
}));

if (failures > 0) {
  console.error(`\n向量自检 ${failures} 项失败，未写盘。`);
  process.exit(1);
}

// ---------- 输出 ----------
const files = [
  {
    name: 'full-adder-vectors.txt',
    content: render(
      [
        '一位全加器的测试向量：穷举全部 8 种输入组合。',
        `由 scripts/gen-logisim-vectors.mjs 生成，期望值来自 src/components/lab/adderMath.ts 的 fullAdder()。`,
        '不要手改这个文件——改了会被 pnpm verify:logisim 抓出来。',
        '',
        '电路里必须有三个输入引脚：A、B、Cin',
        '以及两个输出引脚：S、Cout',
      ],
      ['A', 'B', 'Cin', 'S', 'Cout'],
      fullRows,
    ),
  },
  {
    name: 'adder4-vectors.txt',
    content: render(
      [
        '4 位行波进位加法器的测试向量：穷举 16 × 16 = 256 种组合（初始进位 c₀ = 0）。',
        `由 scripts/gen-logisim-vectors.mjs 生成，期望值来自 src/components/lab/adderMath.ts 的 addSub4()。`,
        '不要手改这个文件——改了会被 pnpm verify:logisim 抓出来。',
        '',
        '电路里必须有两个 4 位输入引脚：A、B（A 是最低位）',
        '以及两个输出引脚：S（4 位）、Cout（1 位）',
      ],
      ['A[4]', 'B[4]', 'S[4]', 'Cout'],
      adder4,
    ),
  },
];

// 参考电路的结构检查：不启动 Java，只做「XML 能读 + 必需引脚齐 + 主电路名对」。
// 这拦不住逻辑错误（那只能靠 Logisim 实跑），但能拦住手滑改坏标签或删掉引脚。
const CIRCUITS = [
  {file: 'FullAdder.circ', circuit: 'FullAdder', pins: ['A', 'B', 'Cin', 'S', 'Cout']},
];

async function checkCircuit({file, circuit, pins}) {
  const target = path.join(OUT_DIR, file);
  let xml = '';
  try {
    xml = await readFile(target, 'utf8');
  } catch {
    console.error(`FAIL 缺少参考电路 ${file}`);
    return 1;
  }
  let bad = 0;
  // ① 基本结构：project / circuit / main 都在，且尖括号配对（粗检）
  if (!/<project[\s>]/.test(xml) || !/\/project>/.test(xml)) {
    console.error(`FAIL ${file} 缺少 <project> 结构`);
    bad += 1;
  }
  if (!new RegExp(`<main name="${circuit}"`).test(xml)) {
    console.error(`FAIL ${file} 的 <main> 不是 ${circuit}`);
    bad += 1;
  }
  if (!new RegExp(`<circuit name="${circuit}"`).test(xml)) {
    console.error(`FAIL ${file} 缺少 <circuit name="${circuit}">`);
    bad += 1;
  }
  // ② 必需引脚：每个都要有一个 <a name="label" val="引脚"/> 的 Pin
  for (const pin of pins) {
    if (!new RegExp(`<a name="label" val="${pin}"/>`).test(xml)) {
      console.error(`FAIL ${file} 缺少引脚 ${pin}`);
      bad += 1;
    }
  }
  // ③ 不能有悬空的 <wire> 到同一个点（宽度为 0 的线）
  if (/(\d+),(\d+)" to="\1,\2"/.test(xml)) {
    const m = xml.match(/from="(\d+),(\d+)" to="\1,\2"/);
    console.error(`FAIL ${file} 有一条零长度导线 ${m[0]}`);
    bad += 1;
  }
  return bad;
}

if (CHECK_ONLY) {
  let stale = 0;
  for (const file of files) {
    const target = path.join(OUT_DIR, file.name);
    let actual = '';
    try {
      actual = await readFile(target, 'utf8');
    } catch {
      console.error(`FAIL 缺少 ${file.name}`);
      stale += 1;
      continue;
    }
    if (actual !== file.content) {
      console.error(`FAIL ${file.name} 与生成器不一致（被手改过，或生成器改了没重跑）`);
      stale += 1;
    }
  }
  if (stale > 0) process.exit(1);
  let badCirc = 0;
  for (const spec of CIRCUITS) badCirc += await checkCircuit(spec);
  if (badCirc > 0) process.exit(1);
  console.log(
    `✅ 测试向量与生成器一致（${files.length} 个文件，${fullRows.length} + ${adder4.length} 行）；` +
      `参考电路结构完整（${CIRCUITS.length} 个）。`,
  );
} else {
  await mkdir(OUT_DIR, {recursive: true});
  for (const file of files) {
    await writeFile(path.join(OUT_DIR, file.name), file.content, 'utf8');
    const lines = file.content.split('\n').length - 1;
    console.log(`  写入 ${path.relative(ROOT, path.join(OUT_DIR, file.name))}（${lines} 行）`);
  }
  console.log(`\n✅ 已生成 ${files.length} 个测试向量文件。`);
}
