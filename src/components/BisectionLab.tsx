import React, { useMemo, useState } from 'react';
import shell from './lab/lab.module.css';
import styles from './BisectionLab.module.css';
import { clamp, fmt } from './lab/math';
import TeX from './TeX';

type Preset = {
  key: string;
  label: string;
  tex: string;
  f: (x: number) => number;
  a: number;
  b: number;
  yMin: number;
  yMax: number;
  rootText: string;
  note: string;
};

const PRESETS: Preset[] = [
  {
    key: 'cubic',
    label: 'x³ − x − 1 = 0',
    tex: 'f(x)=x^{3}-x-1',
    f: (x) => x * x * x - x - 1,
    a: 1,
    b: 2,
    yMin: -2.6,
    yMax: 7.2,
    rootText: '≈ 1.324718',
    note: 'f(1)=−1<0，f(2)=5>0，零点定理保证 (1,2) 内有根；又因为 f′(x)=3x²−1>0（x≥1），函数单调，所以根唯一。',
  },
  {
    key: 'cos',
    label: 'cos x − x = 0',
    tex: 'f(x)=\\cos x-x',
    f: (x) => Math.cos(x) - x,
    a: 0,
    b: 1,
    yMin: -1.2,
    yMax: 1.4,
    rootText: '≈ 0.739085',
    note: 'f(0)=1>0，f(1)=cos1−1<0，零点定理保证 (0,1) 内有根。这个方程没法用初等式子解出精确值，二分法给出近似根。',
  },
];

type Step = { a: number; b: number; m: number; fm: number };

const W = 470;
const H = 300;
const PAD = { l: 42, r: 18, t: 18, b: 38 };

function nextStep(preset: Preset, a: number, b: number): Step {
  const m = (a + b) / 2;
  const fm = preset.f(m);
  if (Math.abs(fm) < 1e-12) return {a: m, b: m, m, fm};
  const fa = preset.f(a);
  const same = Math.sign(fm) === Math.sign(fa);
  return same ? {a: m, b, m, fm} : {a, b: m, m, fm};
}

export default function BisectionLab() {
  const [key, setKey] = useState('cubic');
  const [steps, setSteps] = useState<Step[]>([]);
  const preset = PRESETS.find((p) => p.key === key) ?? PRESETS[0];

  const a = steps.length > 0 ? steps[steps.length - 1].a : preset.a;
  const b = steps.length > 0 ? steps[steps.length - 1].b : preset.b;
  const width = b - a;
  const last = steps.length > 0 ? steps[steps.length - 1] : null;
  const m = last ? last.m : (preset.a + preset.b) / 2;

  const gx = (x: number) => PAD.l + ((x - (preset.a - 0.15)) / (preset.b + 0.15 - (preset.a - 0.15))) * (W - PAD.l - PAD.r);
  const gy = (y: number) => PAD.t + ((preset.yMax - y) / (preset.yMax - preset.yMin)) * (H - PAD.t - PAD.b);

  const curve = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 360; i += 1) {
      const x = preset.a - 0.15 + ((preset.b + 0.15 - (preset.a - 0.15)) * i) / 360;
      const y = clamp(preset.f(x), preset.yMin, preset.yMax);
      pts.push(`${i === 0 ? 'M' : 'L'}${gx(x).toFixed(1)},${gy(y).toFixed(1)}`);
    }
    return pts.join(' ');
  }, [preset]);

  const advance = (count: number) => {
    setSteps((prev) => {
      let cur = prev.length > 0 ? {a: prev[prev.length - 1].a, b: prev[prev.length - 1].b} : {a: preset.a, b: preset.b};
      const out = [...prev];
      for (let i = 0; i < count; i += 1) {
        if (out.length >= 14) break;
        const step = nextStep(preset, cur.a, cur.b);
        out.push(step);
        cur = {a: step.a, b: step.b};
        if (Math.abs(step.fm) < 1e-12) break;
      }
      return out;
    });
  };

  const reset = () => setSteps([]);

  const rows = useMemo(() => {
    const list: Array<{label: string; a: number; b: number; m: number | null; fm: number | null}> = [
      {label: '初始', a: preset.a, b: preset.b, m: null, fm: null},
    ];
    steps.forEach((step, index) => {
      list.push({label: `${index + 1}`, a: step.a, b: step.b, m: step.m, fm: step.fm});
    });
    return list;
  }, [preset, steps]);

  return (
    <div className={`${shell.lab} ${styles.bisect}`}>
      <div className={shell.head}>
        <div className={shell.kicker}>LAB · 二分法</div>
        <h3 className={shell.title}>二分法实验室</h3>
        <p className={shell.subtitle}>
          零点定理保证根存在；二分法告诉你根大概在哪。每切一刀，区间缩小一半。
        </p>
      </div>

      <div className={shell.body}>
        <div className={shell.pillRow} role="group" aria-label="选择方程">
          {PRESETS.map((item) => (
            <button
              key={item.key}
              type="button"
              className={`${shell.pill} ${item.key === preset.key ? shell.pillActive : ''}`}
              onClick={() => {
                setKey(item.key);
                setSteps([]);
              }}
            >
              {item.label}
            </button>
          ))}
        </div>

        <p className={styles.formula}>
          <TeX tex={preset.tex} />
          <span className={styles.rootTag}>根 {preset.rootText}</span>
        </p>

        <svg className={styles.chart} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="方程曲线与二分区间">
          <rect x={PAD.l} y={PAD.t} width={W - PAD.l - PAD.r} height={H - PAD.t - PAD.b} className={styles.plotBg} />
          {[preset.yMin, preset.yMin / 2, 0, preset.yMax / 2, preset.yMax].map((tick, index) => (
            <g key={`y-${index}`}>
              <line x1={PAD.l} y1={gy(tick)} x2={W - PAD.r} y2={gy(tick)} className={styles.grid} />
              <text x={PAD.l - 7} y={gy(tick) + 4} textAnchor="end" className={styles.tick}>
                {fmt(tick, 1)}
              </text>
            </g>
          ))}
          {[preset.a, (preset.a + preset.b) / 2, preset.b].map((tick) => (
            <g key={`x-${tick}`}>
              <line x1={gx(tick)} y1={PAD.t} x2={gx(tick)} y2={H - PAD.b} className={styles.grid} />
              <text x={gx(tick)} y={H - PAD.b + 17} textAnchor="middle" className={styles.tick}>
                {fmt(tick, 1)}
              </text>
            </g>
          ))}
          <line x1={PAD.l} y1={gy(0)} x2={W - PAD.r} y2={gy(0)} className={styles.zeroLine} />
          <rect
            x={gx(Math.min(a, b))}
            y={PAD.t}
            width={Math.max(1, gx(Math.max(a, b)) - gx(Math.min(a, b)))}
            height={H - PAD.t - PAD.b}
            className={styles.interval}
          />
          <path d={curve} className={styles.curve} />
          <line x1={gx(m)} y1={PAD.t} x2={gx(m)} y2={H - PAD.b} className={styles.mLine} />
          <circle cx={gx(m)} cy={gy(clamp(preset.f(m), preset.yMin, preset.yMax))} r={5} className={styles.point} />
          <text x={gx(m) + 8} y={PAD.t + 15} className={styles.mLabel}>
            m = {fmt(m, 4)}
          </text>
        </svg>

        <div className={shell.readouts}>
          <div className={shell.readout}>
            <div className={shell.readoutK}>当前区间</div>
            <div className={shell.readoutV}>
              [{fmt(a, 4)}, {fmt(b, 4)}]
            </div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>区间长度</div>
            <div className={`${shell.readoutV} ${shell.teal}`}>{fmt(width, 4)}</div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>根估计</div>
            <div className={shell.readoutV}>m = {fmt(m, 4)}</div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>误差界</div>
            <div className={shell.readoutV}>= {fmt(width / 2, 4)}</div>
          </div>
        </div>

        <div className={shell.buttonRow}>
          <button type="button" className={shell.button} onClick={() => advance(1)}>
            再二分一次
          </button>
          <button type="button" className={shell.ghost} onClick={() => advance(3)}>
            连做 3 步
          </button>
          <button type="button" className={shell.ghost} onClick={reset}>
            重置
          </button>
        </div>

        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>步</th>
                <th>a</th>
                <th>b</th>
                <th>中点 m</th>
                <th>f(m)</th>
                <th>区间长</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={`${preset.key}-row-${index}`} className={index === rows.length - 1 ? styles.activeRow : ''}>
                  <td>{row.label}</td>
                  <td>{fmt(row.a, 4)}</td>
                  <td>{fmt(row.b, 4)}</td>
                  <td>{row.m === null ? '—' : fmt(row.m, 4)}</td>
                  <td>{row.fm === null ? '—' : fmt(row.fm, 4)}</td>
                  <td>{fmt(row.b - row.a, 4)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className={shell.note}>{preset.note}</p>
        <p className={shell.hint}>
          <span>每步都把区间折半，误差界也跟着折半</span>
          <span>二分法只找“一个”根；唯一性要靠单调性另证</span>
        </p>
      </div>
    </div>
  );
}