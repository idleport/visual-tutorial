import React, {useEffect, useMemo, useState} from 'react';
import shell from './lab/lab.module.css';
import styles from './GradientDescentLab.module.css';
import {clamp, fmt} from './lab/math';

type TerrainKey = 'bowl' | 'valley';

type Terrain = {
  key: TerrainKey;
  label: string;
  desc: string;
  aw: number;
  bw: number;
  grad: (w1: number, w2: number) => [number, number];
};

const TERRAINS: Record<TerrainKey, Terrain> = {
  bowl: {
    key: 'bowl',
    label: '碗形 L = w₁² + 2w₂²',
    desc: '各方向曲率相近，参数几乎直线冲向谷底。',
    aw: 1,
    bw: 2,
    grad: (w1, w2) => [2 * w1, 4 * w2],
  },
  valley: {
    key: 'valley',
    label: '狭长山谷 L = 0.5w₁² + 8w₂²',
    desc: 'w₂ 方向极陡：大学习率会震荡，走「之」字形。',
    aw: 0.5,
    bw: 8,
    grad: (w1, w2) => [w1, 16 * w2],
  },
};

const STARTS: Array<[number, number]> = [
  [3, 2.5],
  [-3, 2],
  [2.6, -2.6],
  [-2.8, -1.6],
];

const R = 3.5;
const SW = 520;
const SH = 400;
const PAD_L = 44;
const PAD_R = 16;
const PAD_T = 16;
const PAD_B = 42;
const PW = SW - PAD_L - PAD_R;
const PH = SH - PAD_T - PAD_B;
const xOf = (w1: number) => PAD_L + ((w1 + R) / (2 * R)) * PW;
const yOf = (w2: number) => PAD_T + ((R - w2) / (2 * R)) * PH;

function fmtNum(n: number, digits = 3): string {
  if (!Number.isFinite(n)) return '--';
  if (Math.abs(n) < 1e-9) return '0';
  return n.toFixed(digits);
}

export default function GradientDescentLab() {
  const [terrainKey, setTerrainKey] = useState<TerrainKey>('bowl');
  const [startIdx, setStartIdx] = useState(0);
  const [lr, setLr] = useState(0.08);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  const terrain = TERRAINS[terrainKey];
  const start = STARTS[startIdx];

  const traj = useMemo(() => {
    const pts: Array<{ w1: number; w2: number; loss: number }> = [];
    let w1 = start[0];
    let w2 = start[1];
    const n = Math.min(step, 400);
    for (let i = 0; i <= n; i += 1) {
      const loss = terrain.aw * w1 * w1 + terrain.bw * w2 * w2;
      pts.push({ w1, w2, loss });
      const [g1, g2] = terrain.grad(w1, w2);
      w1 = clamp(w1 - lr * g1, -R, R);
      w2 = clamp(w2 - lr * g2, -R, R);
    }
    return pts;
  }, [start, terrain, lr, step]);

  const current = traj[traj.length - 1];
  const pathD = traj
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${xOf(p.w1).toFixed(1)} ${yOf(p.w2).toFixed(1)}`)
    .join('');
  const levels = [0.5, 1, 2, 4, 8, 16, 32];

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setStep((v) => {
        if (v >= 200) {
          setPlaying(false);
          return v;
        }
        return v + 1;
      });
    }, 120);
    return () => window.clearInterval(id);
  }, [playing]);

  const togglePlay = () => {
    if (playing) {
      setPlaying(false);
      return;
    }
    if (step >= 200) setStep(0);
    setPlaying(true);
  };

  const reset = () => {
    setPlaying(false);
    setStep(0);
  };

  const changeTerrain = (key: string) => {
    setTerrainKey(key as TerrainKey);
    reset();
  };
  const nextStart = () => {
    setStartIdx((v) => (v + 1) % STARTS.length);
    reset();
  };

  return (
    <section className={shell.lab} aria-label="梯度下降实验台">
      <header className={shell.head}>
        <div className={shell.kicker}>INTERACTIVE · 机器学习</div>
        <h2 className={shell.title}>梯度下降实验台</h2>
        <p className={shell.subtitle}>
          看参数沿负梯度方向一步步"下山"，调学习率，体会步长太大为什么会震荡。
        </p>
      </header>

      <div className={shell.body}>
        <div className={shell.controls}>
          <label className={shell.control}>
            <span className={shell.controlTop}>
              地形<b>{terrainKey === 'bowl' ? '碗形' : '狭长山谷'}</b>
            </span>
            <select
              className={shell.select}
              value={terrainKey}
              aria-label="选择损失地形"
              onChange={(event) => changeTerrain(event.target.value)}
            >
              {(Object.keys(TERRAINS) as TerrainKey[]).map((key) => (
                <option key={key} value={key}>
                  {TERRAINS[key].label}
                </option>
              ))}
            </select>
          </label>

          <label className={shell.control}>
            <span className={shell.controlTop}>
              学习率 η<b>{lr.toFixed(2)}</b>
            </span>
            <input
              className={shell.range}
              type="range"
              min={0.01}
              max={0.3}
              step={0.01}
              value={lr}
              aria-label="学习率"
              onChange={(event) => {
                setLr(Number(event.target.value));
                reset();
              }}
            />
          </label>

          <div className={shell.control}>
            <span className={shell.controlTop}>
              起点<b>({start[0]}, {start[1]})</b>
            </span>
            <button type="button" className={`${shell.button} ${shell.ghost}`} onClick={nextStart}>
              换个起点
            </button>
          </div>
        </div>

        <div className={styles.stage}>
          <svg
            className={styles.svg}
            viewBox={`0 0 ${SW} ${SH}`}
            role="img"
            aria-label={`损失等高线与梯度下降轨迹。地形 ${terrain.label}，学习率 ${lr.toFixed(
              2,
            )}，已走 ${step} 步，当前参数 (${fmtNum(current.w1)}, ${fmtNum(current.w2)})，损失 ${fmtNum(
              current.loss,
              4,
            )}。`}
          >
            <rect x={0} y={0} width={SW} height={SH} rx={12} className={styles.chartBg} />

            {levels.map((c) => {
              const rx = (Math.sqrt(c / terrain.aw) / (2 * R)) * PW;
              const ry = (Math.sqrt(c / terrain.bw) / (2 * R)) * PH;
              return (
                <ellipse
                  key={c}
                  cx={xOf(0)}
                  cy={yOf(0)}
                  rx={rx}
                  ry={ry}
                  className={styles.contour}
                />
              );
            })}

            <line x1={xOf(-R)} x2={xOf(R)} y1={yOf(0)} y2={yOf(0)} className={styles.axis} />
            <line x1={xOf(0)} x2={xOf(0)} y1={yOf(-R)} y2={yOf(R)} className={styles.axis} />
            <text x={xOf(R) - 4} y={yOf(0) - 6} textAnchor="end" className={styles.axisText}>
              w₁
            </text>
            <text x={xOf(0) + 6} y={PAD_T + 10} className={styles.axisText}>
              w₂
            </text>

            <circle cx={xOf(0)} cy={yOf(0)} r={5} className={styles.minimum} />
            <text x={xOf(0) + 8} y={yOf(0) + 4} className={styles.minLabel}>
              最低点
            </text>

            {traj.length > 1 ? <path d={pathD} className={styles.path} /> : null}
            <circle cx={xOf(start[0])} cy={yOf(start[1])} r={4.5} className={styles.startPoint} />
            <circle cx={xOf(current.w1)} cy={yOf(current.w2)} r={6} className={styles.ball} />
          </svg>
          <p className={styles.stageNote}>{terrain.desc}</p>
        </div>

        <div className={shell.readouts}>
          <div className={shell.readout}>
            <div className={shell.readoutK}>步数</div>
            <div className={`${shell.readoutV} ${styles.valueInk}`}>{step}</div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>当前参数 (w₁, w₂)</div>
            <div className={`${shell.readoutV} ${styles.valueBrand}`}>
              ({fmtNum(current.w1, 2)}, {fmtNum(current.w2, 2)})
            </div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>损失 L(w)</div>
            <div className={`${shell.readoutV} ${styles.valueAmber}`}>{fmtNum(current.loss, 4)}</div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>离最低点距离</div>
            <div className={`${shell.readoutV} ${styles.valueTeal}`}>
              {fmtNum(Math.hypot(current.w1, current.w2), 3)}
            </div>
          </div>
        </div>

        <div className={`${shell.buttonRow} ${styles.actionRow}`}>
          <button type="button" className={shell.button} onClick={() => setStep((v) => v + 1)}>
            走一步
          </button>
          <button type="button" className={shell.button} onClick={() => setStep((v) => v + 20)}>
            走 20 步
          </button>
          <button type="button" className={shell.ghost} onClick={togglePlay} aria-pressed={playing}>
            {playing ? '暂停' : '自动播放'}
          </button>
          <button type="button" className={shell.ghost} onClick={reset}>
            重置
          </button>
        </div>

        <p className={shell.note}>
          每条椭圆是损失值相同的一条等高线，中心是损失最低点。小球沿 <strong>负梯度</strong>（垂直于等高线、指向低处）
          前进。学习率太大时，一步跨过谷底，就会在两侧来回震荡——试试把 η 调到 0.25，选「狭长山谷」看看。
        </p>
      </div>
    </section>
  );
}
