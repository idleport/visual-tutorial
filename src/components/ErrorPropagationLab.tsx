import React, {useMemo, useState} from 'react';
import shell from './lab/lab.module.css';
import styles from './ErrorPropagationLab.module.css';
import {fmt} from './lab/math';
import TeX from './TeX';

type Preset = {
  key: string;
  label: string;
  short: string;
  tex: string;
  unit: string;
  x0: number;
  y0: number;
  f: (x: number, y: number) => number;
  fx: (x: number, y: number) => number;
  fy: (x: number, y: number) => number;
};

const PRESETS: Preset[] = [
  {
    key: 'area',
    label: '矩形面积 A = xy',
    short: 'xy',
    tex: 'A = xy',
    unit: 'cm²',
    x0: 5,
    y0: 3,
    f: (x, y) => x * y,
    fx: (_x, y) => y,
    fy: (x) => x,
  },
  {
    key: 'x2y',
    label: 'z = x²y',
    short: 'x²y',
    tex: 'z = x^{2}y',
    unit: '',
    x0: 2,
    y0: 3,
    f: (x, y) => x * x * y,
    fx: (x, y) => 2 * x * y,
    fy: (x) => x * x,
  },
  {
    key: 'ratio',
    label: 'z = x / y',
    short: 'x/y',
    tex: 'z = x/y',
    unit: '',
    x0: 6,
    y0: 3,
    f: (x, y) => x / y,
    fx: (_x, y) => 1 / y,
    fy: (x, y) => -x / (y * y),
  },
  {
    key: 'sincos',
    label: 'z = sin(xy)',
    short: 'sin(xy)',
    tex: 'z = \\sin(xy)',
    unit: '',
    x0: 1,
    y0: 0.8,
    f: (x, y) => Math.sin(x * y),
    fx: (x, y) => y * Math.cos(x * y),
    fy: (x, y) => x * Math.cos(x * y),
  },
];

const ERR_STEPS = [0.2, 0.1, 0.05, 0.02, 0.01, 0.005];

function fmtNum(n: number, digits = 4): string {
  if (!Number.isFinite(n)) return '--';
  if (n === 0) return '0';
  const abs = Math.abs(n);
  if (abs < Math.pow(10, -digits) || abs >= 1e5) return n.toExponential(2);
  return n.toFixed(digits).replace(/\.?0+$/, '');
}

export default function ErrorPropagationLab() {
  const [presetKey, setPresetKey] = useState('area');
  const [x, setX] = useState(5);
  const [y, setY] = useState(3);
  const [exIdx, setExIdx] = useState(2);
  const [eyIdx, setEyIdx] = useState(2);

  const preset = PRESETS.find((item) => item.key === presetKey) ?? PRESETS[0];
  const ex = ERR_STEPS[exIdx];
  const ey = ERR_STEPS[eyIdx];

  const value = preset.f(x, y);
  const sx = Math.abs(preset.fx(x, y));
  const sy = Math.abs(preset.fy(x, y));
  const partX = sx * ex;
  const partY = sy * ey;
  const bound = partX + partY;
  const relBound = value !== 0 ? bound / Math.abs(value) : null;

  const worst = useMemo(() => {
    const candidates = [
      {x: x + ex, y: y + ey},
      {x: x + ex, y: y - ey},
      {x: x - ex, y: y + ey},
      {x: x - ex, y: y - ey},
    ];
    let maxDev = 0;
    for (const c of candidates) {
      const dev = Math.abs(preset.f(c.x, c.y) - value);
      if (Number.isFinite(dev)) maxDev = Math.max(maxDev, dev);
    }
    return maxDev;
  }, [preset, x, y, ex, ey, value]);

  const totalPart = partX + partY;
  const pctX = totalPart > 0 ? (partX / totalPart) * 100 : 0;
  const pctY = totalPart > 0 ? (partY / totalPart) * 100 : 0;
  const dominant = partX >= partY ? 'x' : 'y';

  const choosePreset = (key: string) => {
    const next = PRESETS.find((item) => item.key === key) ?? PRESETS[0];
    setPresetKey(key);
    setX(next.x0);
    setY(next.y0);
  };

  return (
    <section className={shell.lab} aria-label="误差传播实验台">
      <header className={shell.head}>
        <div className={shell.kicker}>INTERACTIVE · 全微分</div>
        <h2 className={shell.title}>误差传播实验台</h2>
        <p className={shell.subtitle}>
          测量有误差，算出来的结果会偏多少？偏导就是误差的「灵敏度」。
        </p>
      </header>

      <div className={shell.body}>
        <div className={shell.controls}>
          <label className={shell.control}>
            <span className={shell.controlTop}>
              函数<b>{preset.short}</b>
            </span>
            <select
              className={shell.select}
              value={presetKey}
              aria-label="选择函数"
              onChange={(event) => choosePreset(event.target.value)}
            >
              {PRESETS.map((item) => (
                <option key={item.key} value={item.key}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>

          <label className={shell.control}>
            <span className={shell.controlTop}>
              x 的测量值<b>{fmt(x, 2)}</b>
            </span>
            <input
              className={shell.range}
              type="range"
              min={0.5}
              max={8}
              step={0.1}
              value={x}
              aria-label="变量 x 的测量值"
              onChange={(event) => setX(Number(event.target.value))}
            />
          </label>

          <label className={shell.control}>
            <span className={shell.controlTop}>
              y 的测量值<b>{fmt(y, 2)}</b>
            </span>
            <input
              className={shell.range}
              type="range"
              min={0.5}
              max={8}
              step={0.1}
              value={y}
              aria-label="变量 y 的测量值"
              onChange={(event) => setY(Number(event.target.value))}
            />
          </label>

          <label className={shell.control}>
            <span className={shell.controlTop}>
              x 的误差限 Δx<b>±{ex}</b>
            </span>
            <input
              className={shell.range}
              type="range"
              min={0}
              max={ERR_STEPS.length - 1}
              step={1}
              value={exIdx}
              aria-label="变量 x 的误差限"
              aria-valuetext={`±${ex}`}
              onChange={(event) => setExIdx(Number(event.target.value))}
            />
          </label>

          <label className={shell.control}>
            <span className={shell.controlTop}>
              y 的误差限 Δy<b>±{ey}</b>
            </span>
            <input
              className={shell.range}
              type="range"
              min={0}
              max={ERR_STEPS.length - 1}
              step={1}
              value={eyIdx}
              aria-label="变量 y 的误差限"
              aria-valuetext={`±${ey}`}
              onChange={(event) => setEyIdx(Number(event.target.value))}
            />
          </label>
        </div>

        <div className={shell.readouts}>
          <div className={shell.readout}>
            <div className={shell.readoutK}>计算结果 <TeX tex={preset.tex} /></div>
            <div className={`${shell.readoutV} ${styles.valueInk}`}>
              {fmtNum(value, 3)} {preset.unit}
            </div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>绝对误差上界 |dz|</div>
            <div className={`${shell.readoutV} ${styles.valueAmber}`}>
              {fmtNum(bound, 4)} {preset.unit}
            </div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>相对误差上界</div>
            <div className={`${shell.readoutV} ${styles.valueBrand}`}>
              {relBound === null ? '--' : `${fmtNum(relBound * 100, 2)}%`}
            </div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>四角实测最大偏差</div>
            <div className={`${shell.readoutV} ${styles.valueTeal}`}>
              {fmtNum(worst, 4)} {preset.unit}
            </div>
          </div>
        </div>

        <div className={styles.bars}>
          <div className={styles.barRow}>
            <span className={styles.barLabel}>来自 x 的贡献 |fₓ|Δx</span>
            <div className={styles.barTrack}>
              <div className={`${styles.barFill} ${styles.barX}`} style={{width: `${pctX}%`}} />
            </div>
            <span className={styles.barValue}>{fmtNum(partX, 4)}</span>
          </div>
          <div className={styles.barRow}>
            <span className={styles.barLabel}>来自 y 的贡献 |f<sub>y</sub>|Δy</span>
            <div className={styles.barTrack}>
              <div className={`${styles.barFill} ${styles.barY}`} style={{width: `${pctY}%`}} />
            </div>
            <span className={styles.barValue}>{fmtNum(partY, 4)}</span>
          </div>
        </div>

        <p className={`${shell.note} ${styles.verdict}`}>
          <strong>{dominant} 更敏感</strong>：它贡献了约 {fmt(dominant === 'x' ? pctX : pctY, 0)}% 的误差。
          想提高精度，优先把 {dominant} 测得准一些，比两个变量一起死磕更有效。
        </p>

        <p className={shell.note}>
          用全微分估计误差：|dz| ≈ |fₓ|·|Δx| + |f<sub>y</sub>|·|Δy|。这里用偏导的绝对值，是因为误差可能朝任何方向，
          我们取最坏情况的界。四角实测偏差一般略小于这个上界——因为它丢掉了 ΔxΔy 这类二阶小量；
          误差限越小，两者越接近。
        </p>
      </div>
    </section>
  );
}
