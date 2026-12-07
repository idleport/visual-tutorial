import React, { useMemo, useState } from 'react';
import shell from './lab/lab.module.css';
import styles from './EpsilonDeltaLab.module.css';
import { clamp, fmt } from './lab/math';
import TeX from './TeX';
import {deltaFor, sampleWorst} from './lab/limitMath';
import type {DeltaKind} from './lab/limitMath';

type Preset = {
  key: string;
  label: string;
  tex: string;
  x0: number;
  A: number;
  f: (x: number) => number;
  yMin: number;
  yMax: number;
  note: string;
};

const PRESETS: Preset[] = [
  {
    key: 'linear',
    label: 'f(x) = 2x + 1，x₀ = 1',
    tex: 'f(x)=2x+1,\\quad x\\to 1',
    x0: 1,
    A: 3,
    f: (x) => 2 * x + 1,
    yMin: -2.4,
    yMax: 7.2,
    note: '线性的最好算：|f(x)−3| = 2|x−1|，只要 |x−1| < ε/2，就一定小于 ε，所以 δ = ε/2。',
  },
  {
    key: 'quad',
    label: 'f(x) = x²，x₀ = 2',
    tex: 'f(x)=x^{2},\\quad x\\to 2',
    x0: 2,
    A: 4,
    f: (x) => x * x,
    yMin: -0.8,
    yMax: 13.2,
    note: '先限制 |x−2|<1，此时 |x+2|<5，于是 |x²−4| = |x−2||x+2| < 5|x−2|；取 δ = min(1, ε/5) 就够了。',
  },
  {
    key: 'sin',
    label: 'f(x) = sin x，x₀ = 0',
    tex: 'f(x)=\\sin x,\\quad x\\to 0',
    x0: 0,
    A: 0,
    f: (x) => Math.sin(x),
    yMin: -1.7,
    yMax: 1.7,
    note: '用 |sin x| ≤ |x|：只要 |x| < ε，就有 |sin x| < ε，所以 δ = ε 就够用（不需要更精细）。',
  },
  {
    key: 'jump',
    label: 'f(x) = |x|/x，x₀ = 0',
    tex: 'f(x)=\\frac{\\vert x\\vert}{x},\\quad x\\to 0',
    x0: 0,
    A: 0,
    f: (x) => (Math.abs(x) < 1e-12 ? NaN : Math.abs(x) / x),
    yMin: -1.8,
    yMax: 1.8,
    note: '左边趋近 −1，右边趋近 1；左右极限不相等，所以双侧极限不存在，也就找不到统一的 δ。',
  },
];

const EPS = [0.5, 0.2, 0.1, 0.05, 0.02, 0.01, 0.005];
const W = 470;
const H = 320;
const PAD = { l: 44, r: 18, t: 18, b: 36 };
const X0 = -1.4;
const X1 = 3.6;

export default function EpsilonDeltaLab() {
  const [key, setKey] = useState('linear');
  const [epsIdx, setEpsIdx] = useState(2);
  const preset = PRESETS.find((p) => p.key === key) ?? PRESETS[0];
  const eps = EPS[epsIdx];
  const delta = deltaFor(preset.key as DeltaKind, eps);
  const isJump = preset.key === 'jump';

  const gx = (x: number) => PAD.l + ((x - X0) / (X1 - X0)) * (W - PAD.l - PAD.r);
  const gy = (y: number) => PAD.t + ((preset.yMax - y) / (preset.yMax - preset.yMin)) * (H - PAD.t - PAD.b);

  const curve = useMemo(() => {
    const segs: string[] = [];
    let cur: string[] = [];
    for (let i = 0; i <= 520; i += 1) {
      const x = X0 + ((X1 - X0) * i) / 520;
      if (isJump && Math.abs(x - preset.x0) < 0.02) {
        if (cur.length > 0) {
          segs.push(cur.join(' '));
          cur = [];
        }
        continue;
      }
      const y = preset.f(x);
      if (Number.isFinite(y) && y >= preset.yMin && y <= preset.yMax) {
        cur.push(`${cur.length === 0 ? 'M' : 'L'}${gx(x).toFixed(1)},${gy(y).toFixed(1)}`);
      } else if (cur.length > 0) {
        segs.push(cur.join(' '));
        cur = [];
      }
    }
    if (cur.length > 0) segs.push(cur.join(' '));
    return segs;
  }, [preset, isJump]);

  const verify = useMemo(
    () => sampleWorst(preset.f, preset.x0, preset.A, delta),
    [preset, delta],
  );
  const verifyOk = !isJump && verify.worst < eps;

  const xLo = Number.isFinite(delta) ? clamp(preset.x0 - delta, X0, X1) : preset.x0;
  const xHi = Number.isFinite(delta) ? clamp(preset.x0 + delta, X0, X1) : preset.x0;
  const yLo = clamp(preset.A - eps, preset.yMin, preset.yMax);
  const yHi = clamp(preset.A + eps, preset.yMin, preset.yMax);
  const yTicks = useMemo(() => {
    const out: number[] = [];
    for (let i = 0; i <= 4; i += 1) out.push(preset.yMin + ((preset.yMax - preset.yMin) * i) / 4);
    return out;
  }, [preset]);
  const xTicks = [-1, 0, 1, 2, 3];

  return (
    <div className={`${shell.lab} ${styles.eps}`}>
      <div className={shell.head}>
        <div className={shell.kicker}>LAB · ε-δ</div>
        <h3 className={shell.title}>ε-δ 显微镜</h3>
        <p className={shell.subtitle}>
          ε 是“允许的误差”，δ 是“离 x₀ 多近”。拖 ε，看 δ 怎么回应；再切到跳跃函数，看它为什么回应不了。
        </p>
      </div>

      <div className={shell.body}>
        <div className={shell.pillRow} role="group" aria-label="选择函数与极限点">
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

        <div className={shell.controls}>
          <label className={shell.control}>
            <span className={shell.controlTop}>
              <span>误差上限 ε</span>
              <b>{eps}</b>
            </span>
            <input
              type="range"
              className={shell.range}
              min={0}
              max={EPS.length - 1}
              step={1}
              value={epsIdx}
              onChange={(event) => setEpsIdx(Number(event.target.value))}
              aria-label="误差上限 ε"
            />
          </label>
          <p className={styles.hintInline}>
            {isJump
              ? '跳跃函数没有统一的 A；看左右两条侧线。'
              : '横带是 A±ε，竖带是 x₀±δ；竖带里的点，都必须落进横带。'}
          </p>
        </div>

        <svg className={styles.chart} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="ε-δ 带的示意图">
          <rect x={PAD.l} y={PAD.t} width={W - PAD.l - PAD.r} height={H - PAD.t - PAD.b} className={styles.plotBg} />

          <rect
            x={gx(xLo)}
            y={PAD.t}
            width={Math.max(1, gx(xHi) - gx(xLo))}
            height={H - PAD.t - PAD.b}
            className={styles.xBand}
          />
          {!isJump ? (
          <rect
            x={PAD.l}
            y={gy(yHi)}
            width={W - PAD.l - PAD.r}
            height={Math.max(1, gy(yLo) - gy(yHi))}
            className={styles.yBand}
          />
          ) : null}

          {yTicks.map((tick, index) => (
            <g key={`y-${index}`}>
              <line x1={PAD.l} y1={gy(tick)} x2={W - PAD.r} y2={gy(tick)} className={styles.grid} />
              <text x={PAD.l - 7} y={gy(tick) + 4} textAnchor="end" className={styles.tick}>
                {fmt(tick, 1)}
              </text>
            </g>
          ))}
          {xTicks.map((tick) => (
            <g key={`x-${tick}`}>
              <line x1={gx(tick)} y1={PAD.t} x2={gx(tick)} y2={H - PAD.b} className={styles.grid} />
              <text x={gx(tick)} y={H - PAD.b + 18} textAnchor="middle" className={styles.tick}>
                {tick}
              </text>
            </g>
          ))}

          {!isJump ? (
          <line x1={PAD.l} y1={gy(preset.A)} x2={W - PAD.r} y2={gy(preset.A)} className={styles.aLine} />
          ) : null}
          <line x1={gx(preset.x0)} y1={PAD.t} x2={gx(preset.x0)} y2={H - PAD.b} className={styles.x0Line} />
          <text x={gx(preset.x0) + 6} y={PAD.t + 13} className={styles.lineLabel}>
            x₀ = {fmt(preset.x0, 1)}
          </text>
          {isJump ? (
            <text x={W / 2} y={PAD.t + 22} textAnchor="middle" className={styles.noLimit}>
              双侧极限不存在
            </text>
          ) : null}
          {!isJump ? (
          <text x={W - PAD.r} y={gy(preset.A) - 7} textAnchor="end" className={styles.aLabel}>
            A = {fmt(preset.A, 1)}
          </text>
          ) : null}

          {curve.map((seg, index) => (
            <path key={`seg-${index}`} d={seg} className={styles.curve} />
          ))}

          {!isJump ? <circle cx={gx(preset.x0)} cy={gy(preset.A)} r={5.5} className={styles.point} /> : null}

          {isJump ? (
            <>
              <line x1={PAD.l} y1={gy(-1)} x2={W - PAD.r} y2={gy(-1)} className={styles.sideLine} />
              <line x1={PAD.l} y1={gy(1)} x2={W - PAD.r} y2={gy(1)} className={styles.sideLine} />
              <text x={W - PAD.r} y={gy(-1) - 6} textAnchor="end" className={styles.sideLabel}>
                左极限 −1
              </text>
              <text x={W - PAD.r} y={gy(1) - 6} textAnchor="end" className={styles.sideLabel}>
                右极限 1
              </text>
            </>
          ) : null}
        </svg>

        <div className={shell.readouts}>
          <div className={shell.readout}>
            <div className={shell.readoutK}>ε（误差上限）</div>
            <div className={shell.readoutV}>{eps}</div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>δ（给出的距离）</div>
            <div className={`${shell.readoutV} ${Number.isFinite(delta) ? shell.teal : ''}`}>
              {Number.isFinite(delta) ? fmt(delta, 4) : '不存在'}
            </div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>带内最大偏差</div>
            <div className={shell.readoutV}>
              {isJump ? '—' : verify.worst === Infinity ? '—' : verify.worst.toExponential(2)}
            </div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>校验</div>
            <div className={`${shell.readoutV} ${verifyOk ? shell.teal : ''}`}>
              {isJump ? '不存在' : verifyOk ? '采样点全落入' : '不满足'}
            </div>
          </div>
        </div>

        <p className={shell.note}>
          {isJump
            ? 'x₀ 的左、右两侧分别贴着 −1 和 1。只要 ε < 1，这两条横带就分开；无论 δ 多小，竖带里都同时有左右两侧的点，所以不存在一个能同时罩住它们的 δ。'
            : `当前取 δ = ${fmt(delta, 4)}。带内采样 ${verify.checked} 个点，最大偏差 ${verify.worst === Infinity ? '—' : verify.worst.toExponential(2)}，${verifyOk ? '小于' : '没有小于'} ε = ${eps}。`}
        </p>
        <p className={styles.presetNote}>{preset.note}</p>
        <p className={shell.hint}>
          {isJump ? (
            <span>跳跃函数：左右极限不同，δ 不存在</span>
          ) : (
            <>
              <span>ε 缩小，δ 通常也跟着缩小</span>
              <span>δ 不是唯一的：更小的 δ 也可以</span>
            </>
          )}
        </p>
      </div>
    </div>
  );
}