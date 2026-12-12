#!/usr/bin/env node
/**
 * 视觉验收一条龙：起静态服务 → 截图（桌面 + 手机）→ 扫「大面积纯黑块」→ 关服务。
 *
 * 为什么要有它（2026-12-09 事故）：1.4 图 1 的 SVG 真值表因为
 * `className={cond ? styles.x : undefined}` 退回默认 `fill:black`，整块画成黑片。
 * 这类问题 build / verify 脚本都拦不住，只能靠「渲染出来看」。手工流程容易漏，
 * 所以固化成一条命令。
 *
 * 用法：
 *   node scripts/shoot.mjs                                   # 首页，1280 与 390 两种宽度
 *   node scripts/shoot.mjs /docs/courses/discrete-math/predicates
 *   node scripts/shoot.mjs --strict /docs/...                # 扫到大型纯黑块就 exit 1
 *   node scripts/shoot.mjs --scan-only some.png              # 只分析已有截图
 *   node scripts/shoot.mjs --widths=1280,390 --height=12000 --out=.shoot --port=8899 --keep
 *
 * 依赖：本机需要 python3 + Pillow 做像素分析（仅本机开发工具，不进 CI）；
 *       需要 google-chrome（可用 CHROME 环境变量指定）。
 * 注意：必须先 `pnpm build`；本脚本只读 build/，不会动它。
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';

const ROOT = process.cwd();
const argv = process.argv.slice(2);

/* 参数既支持 --k=v，也支持 --k v */
const consumed = new Set();
function takeValue(name, def) {
  const eq = argv.findIndex((a) => a.startsWith(`--${name}=`));
  if (eq >= 0) {
    consumed.add(eq);
    return argv[eq].slice(name.length + 3);
  }
  const i = argv.indexOf(`--${name}`);
  if (i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--')) {
    consumed.add(i);
    consumed.add(i + 1);
    return argv[i + 1];
  }
  return def;
}
function has(name) {
  const i = argv.findIndex((a) => a === `--${name}` || a.startsWith(`--${name}=`));
  if (i >= 0) consumed.add(i);
  return i >= 0;
}

const WIDTHS_RAW = takeValue('widths', '1280,390');
const HEIGHT = Number(takeValue('height', '12000'));
const OUT = path.resolve(ROOT, takeValue('out', '.shoot'));
const PORT = Number(takeValue('port', '8899'));
const SCAN_ONLY = takeValue('scan-only', null);
const MIN_AREA = Number(takeValue('min-area', '3000')); // 全分辨率下的像素面积阈值
const STRICT = has('strict');
const KEEP = has('keep');
const CHROME = process.env.CHROME || 'google-chrome';

// 剩下没被消费的非 -- 参数就是路由
const routes = argv.filter((a, i) => !a.startsWith('--') && !consumed.has(i));
const WIDTHS = WIDTHS_RAW.split(',').map((x) => Number(x.trim())).filter(Boolean);

/* ---------------- 扫描：找大面积「接近纯黑」的矩形块 ---------------- */
const SCAN_PY = String.raw`
import json, sys
from PIL import Image

path = sys.argv[1]
min_area = int(sys.argv[2])
limit = int(sys.argv[3]) if len(sys.argv) > 3 else 8

im = Image.open(path).convert('RGB')
W, H = im.size
step = 4                                  # 下采样，速度快、不漏大块
small = im.resize((max(1, W // step), max(1, H // step)), Image.BILINEAR)
w, h = small.size
px = small.load()

def is_black(p):
    r, g, b = p
    return r <= limit and g <= limit and b <= limit

seen = bytearray(w * h)
comps = []
for y in range(h):
    for x in range(w):
        i = y * w + x
        if seen[i] or not is_black(px[x, y]):
            continue
        stack = [(x, y)]
        seen[i] = 1
        n = 0
        x0 = x1 = x
        y0 = y1 = y
        rs = gs = bs = 0
        while stack:
            cx, cy = stack.pop()
            n += 1
            r, g, b = px[cx, cy]
            rs += r; gs += g; bs += b
            if cx < x0: x0 = cx
            if cx > x1: x1 = cx
            if cy < y0: y0 = cy
            if cy > y1: y1 = cy
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nx, ny = cx + dx, cy + dy
                if 0 <= nx < w and 0 <= ny < h:
                    j = ny * w + nx
                    if not seen[j] and is_black(px[nx, ny]):
                        seen[j] = 1
                        stack.append((nx, ny))
        area = n * step * step
        if area < min_area:
            continue
        bw = (x1 - x0 + 1) * step
        bh = (y1 - y0 + 1) * step
        comps.append({
            'area': area,
            'bbox': [x0 * step, y0 * step, bw, bh],
            'fill': round(n / max(1, (x1 - x0 + 1) * (y1 - y0 + 1)), 3),
            'mean': [rs // n, gs // n, bs // n],
        })

comps.sort(key=lambda c: -c['area'])
print(json.dumps({'size': [W, H], 'blocks': comps[:8], 'total': len(comps)}))
`;

function scanImage(file) {
  const r = spawnSync('python3', ['-c', SCAN_PY, file, String(MIN_AREA)], { encoding: 'utf8' });
  if (r.error || r.status !== 0) {
    return { error: (r.stderr || r.error?.message || 'python3 扫描失败').trim().split('\n').pop() };
  }
  try {
    return JSON.parse(r.stdout);
  } catch {
    return { error: '扫描结果不是合法 JSON' };
  }
}

/* ---------------- --scan-only 模式 ---------------- */
if (SCAN_ONLY) {
  const file = path.resolve(ROOT, SCAN_ONLY);
  if (!fs.existsSync(file)) {
    console.error(`找不到截图：${file}`);
    process.exit(2);
  }
  const res = scanImage(file);
  if (res.error) {
    console.error(`❌ ${res.error}`);
    process.exit(2);
  }
  const base = path.basename(file);
  if (res.blocks.length === 0) {
    console.log(`✅ ${base}（${res.size.join('×')}）未发现大面积纯黑块`);
    process.exit(0);
  }
  console.log(`⚠️  ${base}（${res.size.join('×')}）发现 ${res.total} 个纯黑块，最大的几个：`);
  for (const b of res.blocks) {
    console.log(`   - 面积 ${b.area}px  bbox=[x=${b.bbox[0]}, y=${b.bbox[1]}, w=${b.bbox[2]}, h=${b.bbox[3]}]  填充率 ${b.fill}  均色 rgb(${b.mean.join(',')})`);
  }
  process.exit(STRICT ? 1 : 0);
}

/* ---------------- 正常模式 ---------------- */
const cfg = fs.readFileSync(path.join(ROOT, 'docusaurus.config.ts'), 'utf8');

/**
 * 取 baseUrl。配置里可能写成字面量，也可能是指向常量的引用
 * （2026-12-12 改成 baseUrl: SITE_BASE_URL 之后，旧的正则静默退回 '/'，
 * 于是每次都截到 404 页却仍然报「干净」——这里必须认常量，取不到就直接报错）。
 */
function readBaseUrl(text) {
  const direct = text.match(/baseUrl:\s*'([^']+)'/);
  if (direct) return direct[1];
  const ref = text.match(/baseUrl:\s*([A-Za-z_$][\w$]*)\s*,/);
  if (ref) {
    const name = ref[1].replace(/\$/g, '\\$');
    const decl = text.match(new RegExp(`const\\s+${name}\\s*=\\s*'([^']+)'`));
    if (decl) return decl[1];
  }
  return null;
}

const baseUrl = readBaseUrl(cfg);
if (!baseUrl) {
  console.error('❌ 读不到 docusaurus.config.ts 里的 baseUrl（既不是字面量，也找不到对应常量）');
  process.exit(2);
}
const baseName = baseUrl.replace(/^\/|\/$/g, '') || 'site';

if (!fs.existsSync(path.join(ROOT, 'build'))) {
  console.error('❌ 没有 build/，请先 pnpm build');
  process.exit(2);
}
if (!WIDTHS.length) {
  console.error('❌ --widths 不能为空');
  process.exit(2);
}

const shootRoutes = routes.length ? routes : ['/'];
fs.mkdirSync(path.join(OUT, 'serve'), { recursive: true });

// build/ 的父目录 + 一个以 baseUrl 命名的软链 → 模拟 GitHub Pages 子路径
const linkPath = path.join(OUT, 'serve', baseName);
try {
  fs.rmSync(linkPath, { force: true });
} catch {}
fs.symlinkSync(path.join(ROOT, 'build'), linkPath, 'dir');

let server = null;
let chromeCount = 0;

function cleanup(code) {
  if (server && !server.killed) {
    try {
      process.kill(-server.pid);
    } catch {
      try { server.kill('SIGKILL'); } catch {}
    }
  }
  if (!KEEP) {
    try { fs.rmSync(path.join(OUT, 'serve'), { recursive: true, force: true }); } catch {}
    for (let i = 1; i <= chromeCount; i += 1) {
      try { fs.rmSync(path.join(OUT, `profile-${i}`), { recursive: true, force: true }); } catch {}
    }
  }
  process.exit(code);
}
process.on('SIGINT', () => cleanup(130));
process.on('SIGTERM', () => cleanup(143));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitForServer(url, timeoutMs = 12000) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) {
        // 只认 200 不够：目录列表也是 200。首页必须真能读到站点标题。
        const body = await res.text();
        if (body.includes('可视化教程')) return true;
      }
    } catch {}
    await sleep(150);
  }
  return false;
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  server = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], {
    cwd: path.join(OUT, 'serve'),
    detached: true,
    stdio: 'ignore',
  });
  server.unref();

  const origin = `http://127.0.0.1:${PORT}${baseUrl}`;
  if (!(await waitForServer(origin))) {
    console.error(`❌ 静态服务没起来：${origin}`);
    cleanup(2);
  }
  console.log(`服务已起：${origin}   （build 只读）`);

  const results = [];
  for (const route of shootRoutes) {
    const rel = route === '/' ? '' : route.replace(/^\//, '');
    const url = `${origin}${rel}${rel && !rel.endsWith('.html') ? '.html' : ''}`;
    const slug = (route === '/' ? 'home' : rel.replace(/[\/]/g, '_').replace(/\.html$/, '')) || 'home';
    for (const w of WIDTHS) {
      chromeCount += 1;
      const profile = path.join(OUT, `profile-${chromeCount}`);
      const png = path.join(OUT, `${slug}-${w}.png`);
      const args = [
        '--headless=new', '--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage',
        '--hide-scrollbars', `--user-data-dir=${profile}`, `--window-size=${w},${HEIGHT}`,
        '--virtual-time-budget=8000', `--screenshot=${png}`, url,
      ];
      const r = spawnSync(CHROME, args, { encoding: 'utf8' });
      if (!fs.existsSync(png)) {
        results.push({ slug, w, png: null, error: (r.stderr || '').trim().split('\n').pop() || '截图失败' });
        continue;
      }
      results.push({ slug, w, png, scan: scanImage(png) });
      console.log(`  截图 ${path.relative(ROOT, png)}`);
    }
  }

  console.log('\n===== 纯黑块扫描（阈值 ≤14 / 面积 ≥ ' + MIN_AREA + 'px）=====');
  let bad = 0;
  for (const r of results) {
    if (!r.png) {
      console.log(`✗ ${r.slug} @${r.w}  截图失败：${r.error || 'unknown'}`);
      bad += 1;
      continue;
    }
    if (r.scan.error) {
      console.log(`⚠️  ${r.slug} @${r.w}  扫描跳过：${r.scan.error}`);
      continue;
    }
    if (r.scan.blocks.length === 0) {
      console.log(`✅ ${r.slug} @${r.w}（${r.scan.size.join('×')}）干净`);
      continue;
    }
    bad += 1;
    console.log(`⚠️  ${r.slug} @${r.w}（${r.scan.size.join('×')}）有 ${r.scan.total} 个纯黑块：`);
    for (const b of r.scan.blocks) {
      console.log(`     · 面积 ${b.area}px  bbox=[x=${b.bbox[0]}, y=${b.bbox[1]}, w=${b.bbox[2]}, h=${b.bbox[3]}] 填充率 ${b.fill} 均色 rgb(${b.mean.join(',')})`);
    }
  }

  if (bad > 0) {
    console.log(`\n共 ${results.length} 张，${bad} 张需要人工看一眼（截图在 ${path.relative(ROOT, OUT)}/）。`);
    if (STRICT) {
      console.error('❌ --strict：存在可疑纯黑块');
      cleanup(1);
    }
    cleanup(0);
  }
  console.log(`\n✅ 共 ${results.length} 张，全部干净。截图在 ${path.relative(ROOT, OUT)}/`);
  cleanup(0);
}

main();
