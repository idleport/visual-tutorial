#!/usr/bin/env node
/**
 * PyRunner 示例回归测试：浏览器内 Python 跑出来的东西，必须和讲义说的一致。
 *
 * 为什么要有它（2026-12-12）：`PyRunner` 的示例是读者点开就看的东西，
 * 一旦改动代码或换掉运行时，输出悄悄变了没人会发现——组件不会报错，
 * 页面照样渲染，只是讲解与结果对不上。
 *
 * 两道关卡，任一不过就 FAIL：
 *   ① MicroPython（`static/vendor/micropython/`，就是站点实际发给浏览器的那个 wasm）
 *      跑出来的 stdout 必须逐行等于 `PY_PRESETS[i].expect`，异常类型必须等于 `raises`；
 *   ② 系统 `python3`（真 CPython）跑同一段代码，stdout 也必须逐行相等。
 *      只和 ① 对上可能是两家一起错；和 ② 对上才说明「这是真的 Python」这句话站得住。
 *
 * 运行：node --experimental-strip-types scripts/check_py_runner.mjs
 *      node --experimental-strip-types scripts/check_py_runner.mjs --no-python   # 跳过 ②
 *
 * 前提：示例之间必须**互不依赖**——读者可能先点第 5 个示例。
 * 所以这里复用同一个解释器顺序执行，任何依赖前一段遗留变量的写法都会在这里露馅。
 */
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {PY_PRESETS, PY_BASICS_PRESETS} from '../src/components/pyPresets.ts';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MP_MODULE = path.join(ROOT, 'static/vendor/micropython/micropython.mjs');
const MP_WASM = path.join(ROOT, 'static/vendor/micropython/micropython.wasm');

/** 第 2 章与第 1 章的示例都跑：它们都是站点里真实展示的代码。 */
const ALL_PRESETS = [...PY_PRESETS, ...PY_BASICS_PRESETS];

const cases = [];
function check(name, fn) {
  try {
    fn();
    cases.push({name, ok: true});
  } catch (error) {
    cases.push({name, ok: false, message: error.message});
  }
}

function toLines(text) {
  const out = String(text ?? '').split('\n');
  while (out.length > 0 && out[out.length - 1] === '') out.pop();
  return out;
}

/* ---------- 结构性检查 ---------- */

check('示例清单非空且字段齐全', () => {
  assert.ok(Array.isArray(PY_PRESETS) && PY_PRESETS.length >= 3, '示例太少');
  assert.ok(Array.isArray(PY_BASICS_PRESETS) && PY_BASICS_PRESETS.length >= 3, '第 1 章示例太少');
  assert.equal(new Set(ALL_PRESETS.map((p) => p.label)).size, ALL_PRESETS.length, '示例 label 有重复');
  for (const preset of ALL_PRESETS) {
    assert.ok(preset.label && preset.label.length > 0, '示例缺少 label');
    assert.ok(preset.code && preset.code.length > 0, `示例「${preset.label}」缺少 code`);
    assert.ok(Array.isArray(preset.expect), `示例「${preset.label}」的 expect 必须是数组`);
  }
});

/* ---------- ① MicroPython（站点实际使用的运行时） ---------- */

const mpOut = [];
const mpErr = [];

function firstLine(error) {
  return String((error && error.message) || error).split('\n')[0].slice(0, 200);
}

// Emscripten 加载失败时会往 console.error 喷一整份压缩源码（十几 KB）。
// 加载窗口内先把它静音，失败时只打我们自己那句人话。
const realConsoleError = console.error;
console.error = () => {};
let mp;
try {
  const {loadMicroPython} = await import(pathToFileURL(MP_MODULE).href);
  mp = await loadMicroPython({
    url: MP_WASM,
    heapsize: 4 * 1024 * 1024,
    linebuffer: true,
    stdout: (line) => mpOut.push(line),
    stderr: (line) => mpErr.push(line),
  });
} catch (error) {
  console.error = realConsoleError;
  console.error(`❌ 解释器加载失败：${firstLine(error)}`);
  console.error('   检查 static/vendor/micropython/ 下 micropython.mjs 与 micropython.wasm 是否完整。');
  process.exit(1);
} finally {
  console.error = realConsoleError;
}

for (const preset of ALL_PRESETS) {
  mpOut.length = 0;
  mpErr.length = 0;
  let raised = null;
  try {
    mp.runPython(preset.code);
  } catch (error) {
    raised = error;
  }

  check(`MicroPython · ${preset.label} · 输出`, () => {
    assert.deepEqual(toLines(mpOut.join('\n')), preset.expect);
  });
  check(`MicroPython · ${preset.label} · 异常`, () => {
    if (preset.raises) {
      assert.ok(raised, `应当抛 ${preset.raises}，实际正常结束`);
      assert.equal(raised.type, preset.raises);
    } else {
      assert.equal(raised, null, `不应抛异常，实际抛了 ${raised && raised.type}`);
    }
  });
}

/* ---------- ② 系统 python3（真 CPython）交叉核对 ---------- */

const skipPython = process.argv.includes('--no-python');
const python3 = skipPython ? null : spawnSync('python3', ['--version'], {encoding: 'utf8'});

if (!skipPython && python3.error) {
  cases.push({
    name: 'CPython 交叉核对',
    ok: false,
    message: '找不到 python3，无法与真 CPython 对比；装好 Python 3 再跑，或加 --no-python 跳过',
  });
} else if (!skipPython) {
  for (const preset of ALL_PRESETS) {
    const run = spawnSync('python3', ['-c', preset.code], {encoding: 'utf8'});
    check(`CPython · ${preset.label} · 输出`, () => {
      assert.equal(run.error, undefined, String(run.error));
      assert.deepEqual(toLines(run.stdout), preset.expect);
    });
    check(`CPython · ${preset.label} · 退出码`, () => {
      if (preset.raises) {
        assert.notEqual(run.status, 0, `应当因 ${preset.raises} 失败，实际 exit 0`);
        assert.match(run.stderr, new RegExp(preset.raises), `stderr 里没有 ${preset.raises}`);
      } else {
        assert.equal(run.status, 0, `应当 exit 0，实际 ${run.status}：${run.stderr}`);
      }
    });
  }
}

/* ---------- 报告 ---------- */

const failed = cases.filter((item) => !item.ok);
for (const item of cases) {
  console.log(`${item.ok ? 'PASS' : 'FAIL'}  ${item.name}${item.ok ? '' : `  [${item.message}]`}`);
}

if (skipPython) {
  console.log('\n⚠️  已用 --no-python 跳过 CPython 交叉核对，只验了 MicroPython 一侧。');
} else if (python3.error) {
  console.log('\n⚠️  没有 python3，CPython 交叉核对未执行（上面已计为 FAIL）。');
}

console.log(`\n合计 ${cases.length} 项；FAIL ${failed.length} 项。`);
if (failed.length > 0) process.exit(1);
console.log('✅ PyRunner 示例在 MicroPython 与 CPython 上输出一致。');
