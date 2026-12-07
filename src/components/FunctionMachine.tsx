import React, { useMemo, useState } from 'react';
import shell from './lab/lab.module.css';
import styles from './FunctionMachine.module.css';
import { clamp, fmt } from './lab/math';
import TeX from './TeX';

type Preset = {
  key: string;
  label: string;
  tex: string;
  short: string;
  f: (x: number) => number;
  domain: (x: number) => boolean;
  domainText: string;
  rangeText: string;
  badReason: string;
  note: string;
};

const PRESETS: Preset[] = [
  {
    key: 'sq',
    label: 'f(x) = x²',
    tex: 'y=x^{2}',
    short: 'x²',
    f: (x) => x * x,
    domain: () => true,
    domainText: '全体实数 ℝ',
    rangeText: 'y ≥ 0',
    badReason: '',
    note: '平方把负数也变成正数：除 0 以外，每个输出都有两个输入对应它，所以它不是一一对应。',
  },
  {
    key: 'recip',
    label: 'f(x) = 1/x',
    tex: 'y=\\frac{1}{x}',
    short: '1/x',
    f: (x) => 1 / x,
    domain: (x) => Math.abs(x) > 1e-9,
    domainText: 'x ≠ 0',
    rangeText: 'y ≠ 0',
    badReason: '分母为 0：除以 0 没有意义。',
    note: 'x 越靠近 0，输出越大（正负两侧各奔一个方向）；0 被排除在定义域外。',
  },
  {
    key: 'sqrt',
    label: 'f(x) = √x',
    tex: 'y=\\sqrt{x}',
    short: '√x',
    f: (x) => Math.sqrt(x),
    domain: (x) => x >= 0,
    domainText: 'x ≥ 0',
    rangeText: 'y ≥ 0',
    badReason: '根号下为负：实数范围内没有平方根。',
    note: '偶次根号下必须非负；图像只出现在 y 轴右侧，从 (0,0) 出发。',
  },
  {
    key: 'abs',
    label: 'f(x) = |x|',
    tex: 'y=\\vert x\\vert',
    short: '|x|',
    f: (x) => Math.abs(x),
    domain: () => true,
    domainText: '全体实数 ℝ',
    rangeText: 'y ≥ 0',
    badReason: '',
    note: '它是分段函数，但仍然是“一个函数”：x≥0 时输出 x，x<0 时输出 −x。',
  },
  {
    key: 'log',
    label: 'f(x) = ln x',
    tex: 'y=\\ln x',
    short: 'ln x',
    f: (x) => Math.log(x),
    domain: (x) => x > 0,
    domainText: 'x > 0',
    rangeText: '全体实数 ℝ',
    badReason: '真数不为正：对数的真数必须大于 0。',
    note: 'x 越靠近 0⁺，ln x 越往 −∞ 走；x 很大时增长得很慢。',
  },
];

const W = 460;
const H = 280;
const PAD = { l: 40, r: 16, t: 16, b: 30 };
const X0 = -3.2;
const X1 = 3.2;
const Y0 = -4.2;
const Y1 = 4.2;
const gx = (x: number) => PAD.l + ((x - X0) / (X1 - X0)) * (W - PAD.l - PAD.r);
const gy = (y: number) => PAD.t + ((Y1 - y) / (Y1 - Y0)) * (H - PAD.t - PAD.b);

function buildCurve(f: (x: number) => number): string[] {
  const segs: string[] = [];
  let cur: string[] = [];
  const N = 360;
  for (let i = 0; i <= N; i += 1) {
    const x = X0 + ((X1 - X0) * i) / N;
    const y = f(x);
    const inView = Number.isFinite(y) && y >= Y0 - 0.15 && y <= Y1 + 0.15;
    if (inView) {
      const px = gx(x).toFixed(1);
      const py = gy(clamp(y, Y0, Y1)).toFixed(1);
      cur.push(`${cur.length === 0 ? 'M' : 'L'}${px},${py}`);
    } else if (cur.length > 0) {
      segs.push(cur.join(' '));
      cur = [];
    }
  }
  if (cur.length > 0) segs.push(cur.join(' '));
  return segs;
}

const X_TICKS = [-3, -2, -1, 1, 2, 3];
const Y_TICKS = [-4, -2, 2, 4];

export default function FunctionMachine() {
  const [key, setKey] = useState('sq');
  const [x, setX] = useState(1.2);
  const preset = PRESETS.find((p) => p.key === key) ?? PRESETS[0];
  const valid = preset.domain(x);
  const y = preset.f(x);
  const curve = useMemo(() => buildCurve(preset.f), [preset]);
  const valueText = valid && Number.isFinite(y) ? fmt(y, 3) : '—';
  const pointY = valid && Number.isFinite(y) ? clamp(y, Y0, Y1) : 0;

  return (
    <div className={`${shell.lab} ${styles.machine}`}>
      <div className={shell.head}>
        <div className={shell.kicker}>LAB · 函数</div>
        <h3 className={shell.title}>函数机器</h3>
        <p className={shell.subtitle}>
          把输入丢进机器，看它按哪条规则变成输出；顺便试试定义域外的输入会发生什么。
        </p>
      </div>

      <div className={shell.body}>
        <div className={shell.pillRow} role="group" aria-label="选择函数">
          {PRESETS.map((item) => (
            <button
              key={item.key}
              type="button"
              className={`${shell.pill} ${item.key === preset.key ? shell.pillActive : ''}`}
              onClick={() => setKey(item.key)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <p className={styles.formula} aria-live="polite">
          <TeX tex={preset.tex} /> <span className={styles.formulaTag}>当前规则</span>
        </p>

        <svg
          className={styles.machineSvg}
          viewBox="0 0 460 104"
          role="img"
          aria-label="输入经过规则变成输出的函数机器示意"
        >
          <defs>
            <marker id="fm-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 z" className={styles.arrowHead} />
            </marker>
          </defs>

          <rect x="12" y="28" width="104" height="52" rx="12" className={styles.box} />
          <text x="64" y="48" textAnchor="middle" className={styles.boxLabel}>
            输入 x
          </text>
          <text x="64" y="68" textAnchor="middle" className={styles.boxValue}>
            {fmt(x, 1)}
          </text>

          <line x1="118" y1="54" x2="164" y2="54" className={styles.arrow} markerEnd="url(#fm-arrow)" />

          <rect x="168" y="20" width="124" height="68" rx="14" className={styles.ruleBox} />
          <text x="230" y="44" textAnchor="middle" className={styles.boxLabel}>
            规则 f
          </text>
          <text x="230" y="66" textAnchor="middle" className={styles.ruleValue}>
            {preset.short}
          </text>

          <line x1="294" y1="54" x2="340" y2="54" className={styles.arrow} markerEnd="url(#fm-arrow)" />

          <rect
            x="344"
            y="28"
            width="104"
            height="52"
            rx="12"
            className={`${styles.box} ${valid ? '' : styles.boxBad}`}
          />
          <text x="396" y="48" textAnchor="middle" className={styles.boxLabel}>
            输出 f(x)
          </text>
          <text x="396" y="68" textAnchor="middle" className={`${styles.boxValue} ${valid ? '' : styles.boxValueBad}`}>
            {valueText}
          </text>
        </svg>

        <label className={styles.sliderRow}>
          <span className={styles.sliderLabel}>拖动输入 x</span>
          <input
            type="range"
            className={shell.range}
            min={-3}
            max={3}
            step={0.1}
            value={x}
            onChange={(event) => setX(Number(event.target.value))}
            aria-label="输入 x"
          />
          <span className={styles.sliderValue}>x = {fmt(x, 1)}</span>
        </label>

        <svg className={styles.graph} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${preset.label} 的图像`}>
          <rect x={PAD.l} y={PAD.t} width={W - PAD.l - PAD.r} height={H - PAD.t - PAD.b} className={styles.plotBg} />
          {X_TICKS.map((tick) => (
            <g key={`x-${tick}`}>
              <line x1={gx(tick)} y1={PAD.t} x2={gx(tick)} y2={H - PAD.b} className={styles.grid} />
              <text x={gx(tick)} y={H - PAD.b + 16} textAnchor="middle" className={styles.tick}>
                {tick}
              </text>
            </g>
          ))}
          {Y_TICKS.map((tick) => (
            <g key={`y-${tick}`}>
              <line x1={PAD.l} y1={gy(tick)} x2={W - PAD.r} y2={gy(tick)} className={styles.grid} />
              <text x={PAD.l - 7} y={gy(tick) + 4} textAnchor="end" className={styles.tick}>
                {tick}
              </text>
            </g>
          ))}
          <line x1={PAD.l} y1={gy(0)} x2={W - PAD.r} y2={gy(0)} className={styles.axis} />
          <line x1={gx(0)} y1={PAD.t} x2={gx(0)} y2={H - PAD.b} className={styles.axis} />
          <text x={W - PAD.r} y={gy(0) - 7} textAnchor="end" className={styles.axisLabel}>
            x
          </text>
          <text x={gx(0) + 7} y={PAD.t + 12} className={styles.axisLabel}>
            y
          </text>

          {curve.map((seg, index) => (
            <path key={`seg-${index}`} d={seg} className={styles.curve} />
          ))}

          <line x1={gx(x)} y1={PAD.t} x2={gx(x)} y2={H - PAD.b} className={styles.probe} />
          {valid ? (
            <>
              <circle cx={gx(x)} cy={gy(pointY)} r={5.5} className={styles.point} />
              <text x={gx(x) + 9} y={gy(pointY) - 9} className={styles.pointLabel}>
                P({fmt(x, 1)}, {valueText})
              </text>
            </>
          ) : (
            <>
              <circle cx={gx(x)} cy={gy(0)} r={5.5} className={styles.pointHole} />
              <text x={gx(x) + 9} y={gy(0) - 10} className={styles.pointLabelBad}>
                不在定义域
              </text>
            </>
          )}
        </svg>

        <div className={shell.readouts}>
          <div className={shell.readout}>
            <div className={shell.readoutK}>输入 x</div>
            <div className={shell.readoutV}>{fmt(x, 1)}</div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>输出 f(x)</div>
            <div className={`${shell.readoutV} ${valid ? shell.teal : ''}`}>{valueText}</div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>定义域</div>
            <div className={shell.readoutV}>{preset.domainText}</div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>状态</div>
            <div className={shell.readoutV}>{valid ? '可以计算' : '定义域外'}</div>
          </div>
        </div>

        {valid ? (
          <p className={shell.note}>
            <strong>{preset.label}</strong> 的值域是 {preset.rangeText}。{preset.note}
          </p>
        ) : (
          <p className={shell.error}>{preset.badReason} 函数机器拒绝这个输入——这不是“算不出来”，而是它本来就不在定义域里。</p>
        )}

        <p className={shell.hint}>
          <span>拖动滑块，注意竖线与图像交点只有一个</span>
          <span>把 x 拖到 0 以下，再切到 √x 或 ln x 看看</span>
        </p>
      </div>
    </div>
  );
}
