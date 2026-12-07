import React, { useMemo, useState } from 'react';
import shell from './lab/lab.module.css';
import styles from './FunctionGallery.module.css';
import { clamp, fmt } from './lab/math';
import TeX from './TeX';

type FamilyKey = 'power' | 'exp' | 'log' | 'trig' | 'inverse';
type InverseKind = 'asin' | 'atan';

const FAMILIES: Array<{ key: FamilyKey; label: string }> = [
  { key: 'power', label: '幂函数' },
  { key: 'exp', label: '指数函数' },
  { key: 'log', label: '对数函数' },
  { key: 'trig', label: '三角函数' },
  { key: 'inverse', label: '反三角函数' },
];

const W = 460;
const H = 300;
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
  const N = 380;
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

type Props = {
  domain: string;
  range: string;
  mono: string;
  parity: string;
  keyPoint: string;
  asymptote: string;
};

function properties(
  family: FamilyKey,
  p: number,
  a: number,
  amp: number,
  w: number,
  inv: InverseKind,
): Props {
  if (family === 'power') {
    if (p === 2) {
      return {
        domain: '全体实数 ℝ',
        range: '[0, +∞)',
        mono: '(−∞, 0] 减，[0, +∞) 增',
        parity: '偶函数',
        keyPoint: '(0,0)、(±1,1)',
        asymptote: '无',
      };
    }
    if (p === 3) {
      return {
        domain: '全体实数 ℝ',
        range: '全体实数 ℝ',
        mono: 'ℝ 上单调递增',
        parity: '奇函数',
        keyPoint: '(0,0)、(±1,±1)',
        asymptote: '无',
      };
    }
    if (p === 0.5) {
      return {
        domain: '[0, +∞)',
        range: '[0, +∞)',
        mono: '[0, +∞) 增',
        parity: '非奇非偶',
        keyPoint: '(0,0)、(1,1)、(4,2)',
        asymptote: '无',
      };
    }
    return {
      domain: 'x ≠ 0',
      range: 'y ≠ 0',
      mono: '(−∞,0) 与 (0,+∞) 各自递减',
      parity: '奇函数',
      keyPoint: '(1,1)、(−1,−1)',
      asymptote: 'x = 0，y = 0',
    };
  }

  if (family === 'exp') {
    return {
      domain: '全体实数 ℝ',
      range: '(0, +∞)',
      mono: a > 1 ? 'ℝ 上单调递增' : 'ℝ 上单调递减',
      parity: '非奇非偶',
      keyPoint: '(0,1)、(1,' + fmt(a, 2) + ')',
      asymptote: 'y = 0',
    };
  }

  if (family === 'log') {
    return {
      domain: '(0, +∞)',
      range: '全体实数 ℝ',
      mono: a > 1 ? '(0,+∞) 上单调递增' : '(0,+∞) 上单调递减',
      parity: '非奇非偶',
      keyPoint: '(1,0)、(' + fmt(a, 2) + ',1)',
      asymptote: 'x = 0',
    };
  }

  if (family === 'trig') {
    return {
      domain: '全体实数 ℝ',
      range: `[−${fmt(amp, 2)}, ${fmt(amp, 2)}]`,
      mono: `不是整体单调；周期 2π/${fmt(w, 2)}`,
      parity: '奇函数',
      keyPoint: `(0,0)、(π/(2·${fmt(w, 2)}), ${fmt(amp, 2)})`,
      asymptote: '无',
    };
  }

  return inv === 'asin'
    ? {
        domain: '[−1, 1]',
        range: '[−π/2, π/2]',
        mono: '[−1,1] 上单调递增',
        parity: '奇函数',
        keyPoint: '(0,0)、(1, π/2)',
        asymptote: '无',
      }
    : {
        domain: '全体实数 ℝ',
        range: '(−π/2, π/2)',
        mono: 'ℝ 上单调递增',
        parity: '奇函数',
        keyPoint: '(0,0)、(1, π/4)',
        asymptote: 'y = ±π/2',
      };
}

export default function FunctionGallery() {
  const [family, setFamily] = useState<FamilyKey>('power');
  const [p, setP] = useState(2);
  const [a, setA] = useState(2);
  const [amp, setAmp] = useState(1);
  const [w, setW] = useState(1);
  const [inv, setInv] = useState<InverseKind>('asin');
  const [x, setX] = useState(1.1);

  const invalidBase = (family === 'exp' || family === 'log') && Math.abs(a - 1) < 1e-9;

  const f = (t: number): number => {
    switch (family) {
      case 'power':
        return Math.pow(t, p);
      case 'exp':
        return invalidBase ? NaN : Math.pow(a, t);
      case 'log':
        return invalidBase || t <= 0 ? NaN : Math.log(t) / Math.log(a);
      case 'trig':
        return amp * Math.sin(w * t);
      case 'inverse':
        return inv === 'asin' ? Math.asin(t) : Math.atan(t);
      default:
        return NaN;
    }
  };

  const curve = useMemo(() => buildCurve(f), [family, p, a, amp, w, inv, invalidBase]);
  const props = invalidBase ? null : properties(family, p, a, amp, w, inv);
  const y = f(x);
  const inDomain = Number.isFinite(y);
  const yText = inDomain ? fmt(y, 3) : '—';

  const formula =
    family === 'power'
      ? p === 2
        ? 'y=x^{2}'
        : p === 3
          ? 'y=x^{3}'
          : p === 0.5
            ? 'y=\\sqrt{x}'
            : 'y=\\frac{1}{x}'
      : family === 'exp'
        ? `y=${fmt(a, 2)}^{x}`
        : family === 'log'
          ? `y=\\log_{${fmt(a, 2)}} x`
          : family === 'trig'
            ? `y=${fmt(amp, 2)}\\sin(${fmt(w, 2)}x)`
            : inv === 'asin'
              ? 'y=\\arcsin x'
              : 'y=\\arctan x';

  const note =
    family === 'power'
      ? '指数 a 决定“弯”的方向：正指数向上翘，负指数把 0 变成渐近线；分数指数只让 x≥0 的部分出现在实数里。'
      : family === 'exp'
        ? '底数 a>1 时越往右越陡，0<a<1 时曲线左右翻转；a=1 会退化成常函数，所以指数函数要求 a>0 且 a≠1。'
        : family === 'log'
          ? '对数与同底的指数互为反函数，图像关于 y=x 对称；它只定义在 x>0 上，x=0 是竖直渐近线。'
          : family === 'trig'
            ? 'A 控制振幅（上下能到多高），ω 控制周期（横向多久重复一次）；正弦是奇函数，整体不单调。'
            : '反三角函数的办法是：先把三角函数限制在一段单调区间上，再反过来；所以值域被“压”在有限区间里。';

  return (
    <div className={`${shell.lab} ${styles.gallery}`}>
      <div className={shell.head}>
        <div className={shell.kicker}>LAB · 初等函数</div>
        <h3 className={shell.title}>初等函数图鉴</h3>
        <p className={shell.subtitle}>
          切换五类基本函数，拧动参数，看图像与定义域、值域、单调性怎样一起变化。
        </p>
      </div>

      <div className={shell.body}>
        <div className={shell.pillRow} role="group" aria-label="选择函数族">
          {FAMILIES.map((item) => (
            <button
              key={item.key}
              type="button"
              className={`${shell.pill} ${item.key === family ? shell.pillActive : ''}`}
              onClick={() => setFamily(item.key)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <p className={styles.formula} aria-live="polite">
          {invalidBase ? (
            <span className={styles.invalidInline}>a = 1 时退化成常数，不是指数/对数函数</span>
          ) : (
            <TeX tex={formula} />
          )}
        </p>

        {family === 'power' ? (
          <label className={`${shell.control} ${styles.singleControl}`}>
            <span className={shell.controlTop}>
              <span>指数 a</span>
              <b>{p}</b>
            </span>
            <select
              className={shell.select}
              value={p}
              onChange={(event) => setP(Number(event.target.value))}
              aria-label="幂函数的指数"
            >
              <option value={2}>a = 2（抛物线）</option>
              <option value={3}>a = 3（立方）</option>
              <option value={0.5}>a = 1/2（平方根）</option>
              <option value={-1}>a = −1（反比例）</option>
            </select>
          </label>
        ) : null}

        {family === 'exp' || family === 'log' ? (
          <div className={shell.controls}>
            <label className={shell.control}>
              <span className={shell.controlTop}>
                <span>底数 a</span>
                <b>{fmt(a, 2)}</b>
              </span>
              <input
                type="range"
                className={shell.range}
                min={0.2}
                max={3}
                step={0.05}
                value={a}
                onChange={(event) => setA(Number(event.target.value))}
                aria-label="底数 a"
              />
            </label>
            <p className={styles.aNote}>
              {invalidBase ? 'a = 1 时不是指数/对数函数，图像不显示。' : a > 1 ? 'a > 1：单调递增。' : '0 < a < 1：单调递减。'}
            </p>
          </div>
        ) : null}

        {family === 'trig' ? (
          <div className={shell.controls}>
            <label className={shell.control}>
              <span className={shell.controlTop}>
                <span>振幅 A</span>
                <b>{fmt(amp, 2)}</b>
              </span>
              <input
                type="range"
                className={shell.range}
                min={0.5}
                max={2}
                step={0.05}
                value={amp}
                onChange={(event) => setAmp(Number(event.target.value))}
                aria-label="振幅 A"
              />
            </label>
            <label className={shell.control}>
              <span className={shell.controlTop}>
                <span>角频率 ω</span>
                <b>{fmt(w, 2)}</b>
              </span>
              <input
                type="range"
                className={shell.range}
                min={0.5}
                max={3}
                step={0.1}
                value={w}
                onChange={(event) => setW(Number(event.target.value))}
                aria-label="角频率 ω"
              />
            </label>
          </div>
        ) : null}

        {family === 'inverse' ? (
          <label className={`${shell.control} ${styles.singleControl}`}>
            <span className={shell.controlTop}>
              <span>选择函数</span>
            </span>
            <select
              className={shell.select}
              value={inv}
              onChange={(event) => setInv(event.target.value as InverseKind)}
              aria-label="反三角函数"
            >
              <option value="asin">arcsin x（值域 [−π/2, π/2]）</option>
              <option value="atan">arctan x（值域 (−π/2, π/2)）</option>
            </select>
          </label>
        ) : null}

        <div className={styles.split}>
          <div>
            <svg className={styles.graph} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="函数图像">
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
              {invalidBase ? (
                <text x={W / 2} y={H / 2} textAnchor="middle" className={styles.invalidChart}>
                  a = 1：不是指数/对数函数
                </text>
              ) : null}
              <text x={gx(0) + 7} y={PAD.t + 12} className={styles.axisLabel}>
                y
              </text>

              {curve.map((seg, index) => (
                <path key={`seg-${index}`} d={seg} className={styles.curve} />
              ))}

              <line x1={gx(x)} y1={PAD.t} x2={gx(x)} y2={H - PAD.b} className={styles.probe} />
              {inDomain ? (
                <circle cx={gx(x)} cy={gy(clamp(y, Y0, Y1))} r={5.5} className={styles.point} />
              ) : (
                <circle cx={gx(x)} cy={gy(0)} r={5.5} className={styles.pointHole} />
              )}
            </svg>
          </div>

          <div>
            {props ? (
            <dl className={styles.props}>
              <div>
                <dt>定义域</dt>
                <dd>{props.domain}</dd>
              </div>
              <div>
                <dt>值域</dt>
                <dd>{props.range}</dd>
              </div>
              <div>
                <dt>单调性</dt>
                <dd>{props.mono}</dd>
              </div>
              <div>
                <dt>奇偶性</dt>
                <dd>{props.parity}</dd>
              </div>
              <div>
                <dt>关键点</dt>
                <dd>{props.keyPoint}</dd>
              </div>
              <div>
                <dt>渐近线</dt>
                <dd>{props.asymptote}</dd>
              </div>
            </dl>
            ) : (
              <p className={styles.invalidPanel}>
                a = 1 时，指数与对数都退化成常函数，不是指数/对数函数；定义域、值域、单调性这些性质不适用。
              </p>
            )}
          </div>
        </div>

        <label className={styles.sliderRow}>
          <span className={styles.sliderLabel}>看点 P 的横坐标</span>
          <input
            type="range"
            className={shell.range}
            min={-3}
            max={3}
            step={0.05}
            value={x}
            onChange={(event) => setX(Number(event.target.value))}
            aria-label="看点横坐标"
          />
          <span className={styles.sliderValue}>
            x = {fmt(x, 2)}，f(x) = {yText}
          </span>
        </label>

        <div className={shell.readouts}>
          <div className={shell.readout}>
            <div className={shell.readoutK}>当前点</div>
            <div className={shell.readoutV}>
              ({fmt(x, 2)}, {yText})
            </div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>是否在定义域</div>
            <div className={`${shell.readoutV} ${inDomain ? shell.teal : ''}`}>{inDomain ? '是' : '否'}</div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>值域</div>
            <div className={shell.readoutV}>{props ? props.range : '—'}</div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>奇偶性</div>
            <div className={shell.readoutV}>{props ? props.parity : '—'}</div>
          </div>
        </div>

        <p className={shell.note}>
          {invalidBase
            ? 'a = 1 时指数/对数退化成常数，不是指数/对数函数；把 a 调离 1 才恢复。'
            : note}
        </p>
        <p className={shell.hint}>
          <span>拧底数 a，注意过 (0,1) 或 (1,0) 的点不动</span>
          <span>把 P 拖到定义域外，看图像上还剩什么</span>
        </p>
      </div>
    </div>
  );
}
