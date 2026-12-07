import React, { useMemo, useState } from 'react';
import shell from './lab/lab.module.css';
import styles from './ContinuityLab.module.css';
import { clamp, fmt } from './lab/math';
import TeX from './TeX';

type Kind = 'removable' | 'jump' | 'infinite' | 'oscillate';

type Preset = {
  key: Kind;
  label: string;
  tex: string;
  x0: number;
  f: (x: number) => number;
  left: string;
  right: string;
  kindText: string;
  note: string;
};

const PRESETS: Preset[] = [
  {
    key: 'removable',
    label: '可去间断',
    tex: 'f(x)=\\frac{x^{2}-1}{x-1}',
    x0: 1,
    f: (x) => (Math.abs(x - 1) < 1e-12 ? NaN : (x * x - 1) / (x - 1)),
    left: '2',
    right: '2',
    kindText: '可去间断',
    note: '左右极限都存在且相等（都是 2），但 f(1) 没有定义，所以图像在 (1,2) 处是一个“洞”。只要补上 f(1)=2，它就变成连续。',
  },
  {
    key: 'jump',
    label: '跳跃间断',
    tex: 'f(x)=\\frac{\\vert x\\vert}{x}',
    x0: 0,
    f: (x) => (Math.abs(x) < 1e-12 ? 0 : Math.abs(x) / x),
    left: '−1',
    right: '1',
    kindText: '跳跃间断',
    note: '规定 f(0)=0，但左右极限分别是 −1 和 1：都存在，却不相等。图像在 x=0 处“跳”了一下，这就是跳跃间断。',
  },
  {
    key: 'infinite',
    label: '无穷间断',
    tex: 'f(x)=\\frac{1}{x}',
    x0: 0,
    f: (x) => (Math.abs(x) < 1e-9 ? NaN : 1 / x),
    left: '−∞',
    right: '+∞',
    kindText: '无穷间断',
    note: 'x→0⁺ 时 1/x→+∞，x→0⁻ 时 1/x→−∞。至少一侧跑向无穷，所以是第二类无穷间断。',
  },
  {
    key: 'oscillate',
    label: '振荡间断',
    tex: 'f(x)=\\sin\\frac{1}{x}',
    x0: 0,
    f: (x) => (Math.abs(x) < 1e-9 ? NaN : Math.sin(1 / x)),
    left: '不存在',
    right: '不存在',
    kindText: '振荡间断',
    note: 'x 越靠近 0，1/x 转得越快，sin(1/x) 在 −1 和 1 之间无限次振荡，极限不存在。',
  },
];

const W = 470;
const H = 310;
const PAD = { l: 44, r: 18, t: 18, b: 36 };
const X0 = -2.1;
const X1 = 2.1;
const Y0 = -3.2;
const Y1 = 3.2;

export default function ContinuityLab() {
  const [key, setKey] = useState<Kind>('removable');
  const [defined, setDefined] = useState(false);
  const [fillValue, setFillValue] = useState(2);
  const preset = PRESETS.find((p) => p.key === key) ?? PRESETS[0];

  const gx = (x: number) => PAD.l + ((x - X0) / (X1 - X0)) * (W - PAD.l - PAD.r);
  const gy = (y: number) => PAD.t + ((Y1 - y) / (Y1 - Y0)) * (H - PAD.t - PAD.b);

  const curve = useMemo(() => {
    const segs: string[] = [];
    let cur: string[] = [];
    const N = preset.key === 'oscillate' ? 2200 : 700;
    for (let i = 0; i <= N; i += 1) {
      const x = X0 + ((X1 - X0) * i) / N;
      if (preset.key === 'oscillate' && Math.abs(x) < 0.0015) continue;
      if (preset.key === 'jump' && Math.abs(x) < 0.004) {
        if (cur.length > 0) {
          segs.push(cur.join(' '));
          cur = [];
        }
        continue;
      }
      const y = preset.f(x);
      if (Number.isFinite(y) && y >= Y0 - 0.05 && y <= Y1 + 0.05) {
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
  }, [preset]);

  const isRemovableContinuous = key === 'removable' && defined && Math.abs(fillValue - 2) < 1e-9;
  const fillText = defined ? fmt(fillValue, 1) : '未定义';
  const fAtX0 = key === 'removable' ? fillText : key === 'jump' ? '0' : '未定义';
  const kindText = isRemovableContinuous ? '连续' : preset.kindText;
  const atTwo = defined && Math.abs(fillValue - 2) < 1e-9;

  return (
    <div className={`${shell.lab} ${styles.continuity}`}>
      <div className={shell.head}>
        <div className={shell.kicker}>LAB · 连续</div>
        <h3 className={shell.title}>间断点博物馆</h3>
        <p className={shell.subtitle}>
          四个间断点样本：可去、跳跃、无穷、振荡。切换看看它们的左右极限与图像有什么不同。
        </p>
      </div>

      <div className={shell.body}>
        <div className={shell.pillRow} role="group" aria-label="选择间断点类型">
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

        <p className={styles.formula}>
          <TeX tex={preset.tex} />
        </p>

        <svg className={styles.chart} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="间断点附近的图像">
          <rect x={PAD.l} y={PAD.t} width={W - PAD.l - PAD.r} height={H - PAD.t - PAD.b} className={styles.plotBg} />
          {[-3, -2, -1, 1, 2, 3].map((tick) => (
            <g key={`y-${tick}`}>
              <line x1={PAD.l} y1={gy(tick)} x2={W - PAD.r} y2={gy(tick)} className={styles.grid} />
              <text x={PAD.l - 7} y={gy(tick) + 4} textAnchor="end" className={styles.tick}>
                {tick}
              </text>
            </g>
          ))}
          {[-2, -1, 1, 2].map((tick) => (
            <g key={`x-${tick}`}>
              <line x1={gx(tick)} y1={PAD.t} x2={gx(tick)} y2={H - PAD.b} className={styles.grid} />
              <text x={gx(tick)} y={H - PAD.b + 17} textAnchor="middle" className={styles.tick}>
                {tick}
              </text>
            </g>
          ))}
          <line x1={PAD.l} y1={gy(0)} x2={W - PAD.r} y2={gy(0)} className={styles.axis} />
          <line x1={gx(0)} y1={PAD.t} x2={gx(0)} y2={H - PAD.b} className={styles.axis} />
          <text x={W - PAD.r} y={gy(0) - 7} textAnchor="end" className={styles.axisLabel}>
            x
          </text>

          {key === 'infinite' ? (
            <line x1={gx(0)} y1={PAD.t} x2={gx(0)} y2={H - PAD.b} className={styles.asymptote} />
          ) : null}

          {curve.map((seg, index) => (
            <path key={`seg-${index}`} d={seg} className={styles.curve} />
          ))}

          {key === 'removable' ? (
            <>
              {atTwo ? (
                <circle cx={gx(1)} cy={gy(2)} r={5.5} className={styles.solid} />
              ) : (
                <>
                  <circle cx={gx(1)} cy={gy(2)} r={5.5} className={styles.hole} />
                  {defined ? (
                    <circle cx={gx(1)} cy={gy(clamp(fillValue, Y0, Y1))} r={5.5} className={styles.solid} />
                  ) : null}
                </>
              )}
              {defined ? (
                <text x={gx(1) + 9} y={gy(clamp(fillValue, Y0, Y1)) - 10} className={styles.pointLabel}>
                  f(1) = {fillText}
                </text>
              ) : (
                <text x={gx(1) + 9} y={gy(2) - 10} className={styles.pointLabel}>
                  (1, 2) 未定义
                </text>
              )}
            </>
          ) : null}

          {key === 'jump' ? (
            <>
              <circle cx={gx(0)} cy={gy(0)} r={5.5} className={styles.solid} />
              <circle cx={gx(0)} cy={gy(-1)} r={5.5} className={styles.hole} />
              <circle cx={gx(0)} cy={gy(1)} r={5.5} className={styles.hole} />
              <text x={gx(0) + 9} y={gy(1) - 9} className={styles.pointLabel}>
                (0, 1)
              </text>
            </>
          ) : null}

          {key === 'oscillate' ? (
            <text x={gx(0) + 9} y={PAD.t + 16} className={styles.pointLabelBad}>
              在 0 附近无限振荡
            </text>
          ) : null}
        </svg>

        <div className={shell.readouts}>
          <div className={shell.readout}>
            <div className={shell.readoutK}>左极限</div>
            <div className={shell.readoutV}>{preset.left}</div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>右极限</div>
            <div className={shell.readoutV}>{preset.right}</div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>f(x₀)</div>
            <div className={shell.readoutV}>{fAtX0}</div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>判定</div>
            <div className={`${shell.readoutV} ${isRemovableContinuous ? shell.teal : ''}`}>{kindText}</div>
          </div>
        </div>

        {key === 'removable' ? (
          <div className={styles.fixBox}>
            <label className={styles.checkRow}>
              <input
                type="checkbox"
                checked={defined}
                onChange={(event) => setDefined(event.target.checked)}
              />
              <span>给 f(1) 一个定义</span>
            </label>
            {defined ? (
              <label className={styles.fillRow}>
                <span>令 f(1) =</span>
                <input
                  type="range"
                  className={shell.range}
                  min={1}
                  max={3}
                  step={0.1}
                  value={fillValue}
                  onChange={(event) => setFillValue(Number(event.target.value))}
                  aria-label="f(1) 的值"
                />
                <b>{fmt(fillValue, 1)}</b>
                <button type="button" className={shell.ghost} onClick={() => setFillValue(2)}>
                  补成 2
                </button>
              </label>
            ) : null}
          </div>
        ) : null}

        <p className={shell.note}>
          {isRemovableContinuous
            ? '现在极限存在（2），f(1) 也存在（2），两者相等——函数在 x=1 处连续了。'
            : key === 'removable' && defined
              ? `极限是 2，f(1)=${fillText}，两者不相等——仍然是可去间断；把 f(1) 调到 2 就连续。`
              : preset.note}
        </p>
        <p className={shell.hint}>
          <span>可去型：把 f(1) 补成 2，徽标会变成「连续」</span>
          <span>振荡型：图像在 0 附近挤成一团，这正是「极限不存在」</span>
        </p>
      </div>
    </div>
  );
}