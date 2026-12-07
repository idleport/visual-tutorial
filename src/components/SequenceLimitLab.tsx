import React, { useMemo, useState } from 'react';
import shell from './lab/lab.module.css';
import styles from './SequenceLimitLab.module.css';
import { clamp, fmt } from './lab/math';
import TeX from './TeX';
import {firstN} from './lab/limitMath';

type SeqPreset = {
  key: string;
  label: string;
  tex: string;
  a: (n: number) => number;
  limit: number | null;
  yMin: number;
  yMax: number;
  note: string;
};

const SEQS: SeqPreset[] = [
  {
    key: 'invn',
    label: 'aₙ = 1/n',
    tex: 'a_n=\\frac{1}{n}',
    a: (n) => 1 / n,
    limit: 0,
    yMin: -0.08,
    yMax: 1.05,
    note: '1, 1/2, 1/3, … 越往后越贴近 0。ε 越小，需要的 N 越大——这就是“要多近有多近，但要等得够久”。',
  },
  {
    key: 'oneplus',
    label: 'aₙ = 1 + 1/n',
    tex: 'a_n=1+\\frac{1}{n}',
    a: (n) => 1 + 1 / n,
    limit: 1,
    yMin: 0.92,
    yMax: 2.05,
    note: '从 2 出发，一路往下贴到 1。注意 aₙ 永远大于 1，但极限等于 1：极限不要求“取到”。',
  },
  {
    key: 'flip',
    label: 'aₙ = 1 + (−1)ⁿ/n',
    tex: 'a_n=1+\\frac{(-1)^n}{n}',
    a: (n) => 1 + (n % 2 === 0 ? 1 : -1) / n,
    limit: 1,
    yMin: -0.05,
    yMax: 2.05,
    note: '在 1 的上下两侧来回跳，但振幅 1/n 越来越小。上下两边的子列都收敛到 1，所以整体也收敛到 1。',
  },
  {
    key: 'shift',
    label: 'aₙ = n/(n+2)',
    tex: 'a_n=\\frac{n}{n+2}',
    a: (n) => n / (n + 2),
    limit: 1,
    yMin: -0.05,
    yMax: 1.05,
    note: '从 1/3 慢慢爬到 1。它比 1/n 慢：ε=0.01 时 N 大约要到 198，已经超出画面。',
  },
  {
    key: 'sinn',
    label: 'aₙ = sin(n)/n',
    tex: 'a_n=\\frac{\\sin n}{n}',
    a: (n) => Math.sin(n) / n,
    limit: 0,
    yMin: -0.55,
    yMax: 0.55,
    note: 'sin n 在 [−1,1] 里乱跳，但被 1/n 压住：|sin n|/n ≤ 1/n → 0。有界 + 无穷小，振幅被“挤”到 0。',
  },
  {
    key: 'alt',
    label: 'aₙ = (−1)ⁿ',
    tex: 'a_n=(-1)^{n}',
    a: (n) => (n % 2 === 0 ? 1 : -1),
    limit: null,
    yMin: -1.5,
    yMax: 1.5,
    note: '在 1 和 −1 之间永远跳。偶子列恒为 1，奇子列恒为 −1，两个子列极限不同，所以原数列发散。',
  },
  {
    key: 'n',
    label: 'aₙ = n',
    tex: 'a_n=n',
    a: (n) => n,
    limit: null,
    yMin: -1,
    yMax: 12,
    note: '1, 2, 3, … 越走越高，不靠近任何有限数。它发散到 +∞，不是“极限等于无穷大”意义上的收敛。',
  },
];

const EPS = [0.5, 0.2, 0.1, 0.05, 0.02, 0.01];
const NMAX = 100;
const W = 470;
const H = 300;
const PAD = { l: 42, r: 18, t: 18, b: 36 };

function yLabel(v: number): string {
  const abs = Math.abs(v);
  if (abs !== 0 && (abs < 0.01 || abs >= 100)) return v.toExponential(1);
  return fmt(v, 2);
}

export default function SequenceLimitLab() {
  const [key, setKey] = useState('invn');
  const [epsIdx, setEpsIdx] = useState(2);
  const preset = SEQS.find((s) => s.key === key) ?? SEQS[0];
  const eps = EPS[epsIdx];
  const L = preset.limit;

  const gx = (n: number) => PAD.l + ((n - 1) / (NMAX - 1)) * (W - PAD.l - PAD.r);
  const gy = (y: number) => PAD.t + ((preset.yMax - y) / (preset.yMax - preset.yMin)) * (H - PAD.t - PAD.b);

  const N = useMemo(() => (L === null ? null : firstN(preset.a, L, eps, 5000)), [preset, L, eps]);
  const points = useMemo(() => {
    const out: Array<{ n: number; v: number; inBand: boolean; afterN: boolean }> = [];
    for (let n = 1; n <= NMAX; n += 1) {
      const v = preset.a(n);
      const inBand = L !== null && Math.abs(v - L) < eps;
      const afterN = N !== null && n > N;
      out.push({ n, v, inBand, afterN });
    }
    return out;
  }, [preset, L, eps, N]);

  const yTicks = useMemo(() => {
    const out: number[] = [];
    for (let i = 0; i <= 4; i += 1) {
      out.push(preset.yMin + ((preset.yMax - preset.yMin) * i) / 4);
    }
    return out;
  }, [preset]);

  const bandTop = L === null ? 0 : clamp(L + eps, preset.yMin, preset.yMax);
  const bandBottom = L === null ? 0 : clamp(L - eps, preset.yMin, preset.yMax);
  const bandVisible = L !== null && L + eps > preset.yMin && L - eps < preset.yMax;

  const stateText =
    L === null
      ? '发散：找不到有限的 L'
      : N === null
        ? '在 n ≤ 5000 的检查范围内找不到 N'
        : `检查到 n = 5000：从第 ${N + 1} 项起均落入带内`;

  return (
    <div className={`${shell.lab} ${styles.seq}`}>
      <div className={shell.head}>
        <div className={shell.kicker}>LAB · 数列极限</div>
        <h3 className={shell.title}>数列极限实验台</h3>
        <p className={shell.subtitle}>
          把 ε 调小，看“从第几项开始全部落进带子”；再看两个反例，为什么它们找不到 N。
        </p>
      </div>

      <div className={shell.body}>
        <div className={shell.pillRow} role="group" aria-label="选择数列">
          {SEQS.map((item) => (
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
              <span>允许误差 ε</span>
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
              aria-label="允许误差 ε"
            />
          </label>
          <p className={styles.hintInline}>
            ε 是“允许离 L 多远”；N 是“从第几项之后保证不超”。
          </p>
        </div>

        <svg className={styles.chart} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="数列点列与 ε 带">
          <rect x={PAD.l} y={PAD.t} width={W - PAD.l - PAD.r} height={H - PAD.t - PAD.b} className={styles.plotBg} />

          {bandVisible ? (
            <rect
              x={PAD.l}
              y={gy(bandTop)}
              width={W - PAD.l - PAD.r}
              height={gy(bandBottom) - gy(bandTop)}
              className={styles.band}
            />
          ) : null}

          {yTicks.map((tick, index) => (
            <g key={`t-${index}`}>
              <line x1={PAD.l} y1={gy(tick)} x2={W - PAD.r} y2={gy(tick)} className={styles.grid} />
              <text x={PAD.l - 7} y={gy(tick) + 4} textAnchor="end" className={styles.tick}>
                {yLabel(tick)}
              </text>
            </g>
          ))}

          {L !== null ? (
            <>
              <line x1={PAD.l} y1={gy(L)} x2={W - PAD.r} y2={gy(L)} className={styles.limitLine} />
              <text x={W - PAD.r} y={gy(L) - 7} textAnchor="end" className={styles.limitLabel}>
                L = {fmt(L, 2)}
              </text>
            </>
          ) : null}

          {[1, 10, 20, 40, 60, 80, 100].map((n) => (
            <g key={`n-${n}`}>
              <line x1={gx(n)} y1={H - PAD.b} x2={gx(n)} y2={H - PAD.b + 5} className={styles.axisTick} />
              <text x={gx(n)} y={H - PAD.b + 19} textAnchor="middle" className={styles.tick}>
                {n}
              </text>
            </g>
          ))}
          <text x={W - PAD.r} y={H - PAD.b + 33} textAnchor="end" className={styles.axisLabel}>
            n
          </text>

          {N !== null && N <= NMAX ? (
            <>
              <line x1={gx(Math.max(N, 1))} y1={PAD.t} x2={gx(Math.max(N, 1))} y2={H - PAD.b} className={styles.nLine} />
              <text x={Math.min(gx(Math.max(N, 1)) + 6, W - PAD.r - 34)} y={PAD.t + 14} className={styles.nLabel}>
                N = {N}
              </text>
            </>
          ) : null}

          {points.map((p) => {
            if (!Number.isFinite(p.v) || p.v > preset.yMax + 0.1 || p.v < preset.yMin - 0.1) return null;
            const cls =
              L === null
                ? styles.dotAlt
                : p.inBand
                  ? p.afterN
                    ? styles.dotIn
                    : styles.dotNear
                  : styles.dotOut;
            return <circle key={`p-${p.n}`} cx={gx(p.n)} cy={gy(p.v)} r={2.4} className={cls} />;
          })}

          {preset.key === 'n' ? (
            <text x={W - PAD.r - 10} y={PAD.t + 20} textAnchor="end" className={styles.overflow}>
              ↑ 继续增大（画面外）
            </text>
          ) : null}
        </svg>

        <div className={shell.readouts}>
          <div className={shell.readout}>
            <div className={shell.readoutK}>目标 L</div>
            <div className={shell.readoutV}>{L === null ? '不存在' : fmt(L, 2)}</div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>当前 ε</div>
            <div className={shell.readoutV}>{eps}</div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>需要的 N</div>
            <div className={`${shell.readoutV} ${N !== null ? shell.teal : ''}`}>
              {L === null ? '—' : N === null ? '未找到' : N > NMAX ? `${N}（画面外）` : N}
            </div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>结论</div>
            <div className={shell.readoutV}>{stateText}</div>
          </div>
        </div>

        <p className={shell.note}>{preset.note}</p>
        <p className={shell.hint}>
          <span>把 ε 从 0.1 调到 0.01，N 跟着变大</span>
          <span>切到 (−1)ⁿ 与 n，看看带子为什么锁不住它们</span>
        </p>
      </div>
    </div>
  );
}