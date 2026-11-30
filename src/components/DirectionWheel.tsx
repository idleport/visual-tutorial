import React, { useMemo, useState } from 'react';
import shell from './lab/lab.module.css';
import styles from './DirectionWheel.module.css';

const CX = 190;
const CY = 190;
const R = 140;
const SEGMENTS = 72;
const STEP = 5;

type SectorStyle = React.CSSProperties & { '--sector-a': number };

function pointAt(angleDeg: number, radius: number): { x: number; y: number } {
  const rad = (angleDeg * Math.PI) / 180;
  return { x: CX + radius * Math.cos(rad), y: CY - radius * Math.sin(rad) };
}

function wedgePath(start: number, end: number): string {
  const a = pointAt(start, R);
  const b = pointAt(end, R);
  const large = end - start > 180 ? 1 : 0;
  return `M ${CX} ${CY} L ${a.x.toFixed(2)} ${a.y.toFixed(2)} A ${R} ${R} 0 ${large} 0 ${b.x.toFixed(2)} ${b.y.toFixed(2)} Z`;
}

function fmtNum(value: number, digits: number): string {
  return value.toFixed(digits).replace('-', '−');
}

function fmtPart(value: number): string {
  if (Math.abs(value) < 5e-4) return '0.00';
  return value.toFixed(2).replace('-', '−');
}

const SECTORS = Array.from({ length: SEGMENTS }, (_, i) => {
  const start = i * STEP;
  const end = start + STEP;
  const mid = start + STEP / 2;
  const value = 0.5 * Math.sin((2 * mid * Math.PI) / 180);
  const t = Math.min(1, Math.abs(value) / 0.5);
  return {
    d: wedgePath(start, end),
    positive: value >= 0,
    alpha: 0.07 + 0.83 * Math.pow(t, 0.85),
  };
});

const QUICK: { label: string; theta: number }[] = [
  { label: '沿 x 轴', theta: 0 },
  { label: '沿 y 轴', theta: 90 },
  { label: '沿 y=x', theta: 45 },
  { label: '沿 y=−x', theta: 135 },
];

export default function DirectionWheel() {
  const [theta, setTheta] = useState(45);

  const rad = (theta * Math.PI) / 180;
  const limit = 0.5 * Math.sin(2 * rad);
  const cosT = Math.cos(rad);
  const sinT = Math.sin(rad);
  const noBase = Math.abs(cosT) < 1e-6;
  const tanText = noBase ? '∞' : fmtNum(Math.tan(rad), 2);

  const modX = ((theta % 180) + 180) % 180;
  const distX = Math.min(modX, 180 - modX);
  const distY = Math.min(Math.abs(theta - 90), Math.abs(theta - 270));
  const dev = Math.min(distX, distY);
  const nearestAxis = distX <= distY ? 'x 轴' : 'y 轴';
  const nearAxis = dev <= 0.5;

  const end = pointAt(theta, R);
  const activeIndex = Math.floor(theta / STEP) % SEGMENTS;
  const limitText = fmtNum(limit, 3);
  const labelX = Math.max(44, Math.min(336, end.x));
  const labelY = Math.max(24, end.y - 12);

  return (
    <div className={`${shell.lab} ${styles.lab}`}>
      <div className={shell.head}>
        <div className={shell.kicker}>INTERACTIVE · 反例</div>
        <h3 className={shell.title}>方向转盘</h3>
        <p className={shell.subtitle}>
          偏导数只看两条坐标轴方向。可函数在其他方向上的变化，可能完全不讲武德。
        </p>
      </div>

      <div className={shell.body}>
        <p className={styles.mathLine}>
          沿射线 x = r cos θ，y = r sin θ（r &gt; 0）：
          <b>
            f = ½ sin 2θ
          </b>
          ，与 r 无关。
        </p>

        <div className={styles.split}>
          <div className={styles.wheelCol}>
            <div className={`${shell.canvasWrap} ${styles.wheelWrap}`}>
              <svg
                className={styles.wheel}
                viewBox="0 0 380 380"
                role="img"
                aria-label={`方向转盘：当前方向角 ${theta} 度，沿该方向的函数值为 ${limitText}；沿坐标轴方向值为 0`}
              >
                <circle className={styles.disk} cx={CX} cy={CY} r={R} />
                {SECTORS.map((sector, i) => (
                  <path
                    key={i}
                    d={sector.d}
                    className={
                      i === activeIndex ? `${styles.sector} ${styles.sectorCurrent}` : styles.sector
                    }
                    fill={sector.positive ? 'var(--dsh-amber)' : 'var(--dsh-y)'}
                    style={{ '--sector-a': sector.alpha } as SectorStyle}
                  />
                ))}

                {[35, 70, 105].map((r) => (
                  <circle key={r} className={styles.ring} cx={CX} cy={CY} r={r} />
                ))}
                <circle className={styles.outerRing} cx={CX} cy={CY} r={R} />

                <line className={styles.axis} x1={CX - R} y1={CY} x2={CX + R} y2={CY} />
                <line className={styles.axis} x1={CX} y1={CY - R} x2={CX} y2={CY + R} />

                <line
                  className={styles.diagonal}
                  x1={pointAt(45, R).x}
                  y1={pointAt(45, R).y}
                  x2={pointAt(225, R).x}
                  y2={pointAt(225, R).y}
                />
                <line
                  className={styles.diagonal}
                  x1={pointAt(135, R).x}
                  y1={pointAt(135, R).y}
                  x2={pointAt(315, R).x}
                  y2={pointAt(315, R).y}
                />

                <text className={styles.axisLabel} x={CX + R - 12} y={CY - 7} textAnchor="end">
                  +x
                </text>
                <text className={styles.axisLabel} x={CX - R + 12} y={CY - 7} textAnchor="start">
                  −x
                </text>
                <text className={styles.axisLabel} x={CX + 6} y={CY - R + 16} textAnchor="start">
                  +y
                </text>
                <text className={styles.axisLabel} x={CX + 6} y={CY + R - 6} textAnchor="start">
                  −y
                </text>
                <text
                  className={styles.diagLabel}
                  x={pointAt(45, R - 26).x}
                  y={pointAt(45, R - 26).y}
                  textAnchor="middle"
                >
                  y=x
                </text>
                <text
                  className={styles.diagLabel}
                  x={pointAt(135, R - 26).x}
                  y={pointAt(135, R - 26).y}
                  textAnchor="middle"
                >
                  y=−x
                </text>

                <line className={styles.ray} x1={CX} y1={CY} x2={end.x} y2={end.y} />
                <circle className={styles.pointDot} cx={end.x} cy={end.y} r={6.5} />

                <rect
                  className={styles.centerPill}
                  x={CX - 64}
                  y={CY - 12}
                  width={128}
                  height={24}
                  rx={8}
                />
                <text className={styles.centerText} x={CX} y={CY + 4} textAnchor="middle">
                  原点：偏导都为 0
                </text>
                <text className={styles.valueLabel} x={labelX} y={labelY} textAnchor="middle">
                  f = {limitText}
                </text>
              </svg>
            </div>

            <div className={styles.legend} aria-hidden="true">
              <span className={styles.legendItem}>
                <i className={`${styles.swatch} ${styles.swatchNeg}`} />负值
              </span>
              <span className={styles.legendItem}>
                <i className={`${styles.swatch} ${styles.swatchZero}`} />接近 0
              </span>
              <span className={styles.legendItem}>
                <i className={`${styles.swatch} ${styles.swatchPos}`} />正值
              </span>
            </div>
          </div>

          <div className={styles.panel}>
            <div className={styles.controlBlock}>
              <div className={styles.angleTop}>
                <label className={styles.angleLabel} htmlFor="wheel-theta">
                  方向角 θ
                </label>
                <span className={styles.angleValue}>{theta}°</span>
              </div>
              <input
                id="wheel-theta"
                className={`${shell.range} ${styles.range}`}
                type="range"
                min={0}
                max={360}
                step={1}
                value={theta}
                onChange={(e) => setTheta(Number(e.target.value))}
              />
              <span className={styles.angleHint}>自 +x 轴逆时针；360° 回到 x 轴</span>
            </div>

            <div className={shell.pillRow}>
              {QUICK.map((item) => (
                <button
                  key={item.theta}
                  type="button"
                  className={`${shell.pill} ${theta === item.theta ? shell.pillActive : ''}`}
                  onClick={() => setTheta(item.theta)}
                  aria-pressed={theta === item.theta}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className={shell.readouts}>
              <div className={shell.readout}>
                <div className={shell.readoutK}>θ</div>
                <div className={shell.readoutV}>{theta}°</div>
              </div>
              <div className={shell.readout}>
                <div className={shell.readoutK}>方向向量 (cos θ, sin θ)</div>
                <div className={`${shell.readoutV} ${styles.vec}`}>
                  ({fmtPart(cosT)}, {fmtPart(sinT)})
                </div>
              </div>
              <div className={shell.readout}>
                <div className={shell.readoutK}>f_θ = ½ sin 2θ</div>
                <div className={`${shell.readoutV} ${styles.limitV}`}>{limitText}</div>
              </div>
              <div className={shell.readout}>
                <div className={shell.readoutK}>k = tan θ</div>
                <div className={shell.readoutV}>{tanText}</div>
              </div>
              <div className={shell.readout}>
                <div className={shell.readoutK}>∂f/∂x (0, 0)</div>
                <div className={`${shell.readoutV} ${styles.zero}`}>0</div>
              </div>
              <div className={shell.readout}>
                <div className={shell.readoutK}>∂f/∂y (0, 0)</div>
                <div className={`${shell.readoutV} ${styles.zero}`}>0</div>
              </div>
            </div>

            <div className={styles.conclusion}>
              <span className={nearAxis ? styles.badgeOk : styles.badgeBad}>
                {nearAxis ? '沿坐标轴：极限 = 0' : '偏离坐标轴：极限 ≠ 0'}
              </span>
              <p className={styles.dynamic}>
                {nearAxis
                  ? `这个方向与 ${nearestAxis}重合，极限 ${limitText} 与两个偏导的 0 一致。`
                  : `这个方向与 ${nearestAxis} 只差 ${dev.toFixed(1)}°，极限却是 ${limitText}。偏导只保证了两条轴，没保证附近。`}
              </p>
            </div>
          </div>
        </div>

        <div className={shell.note}>
          <b>为什么两个偏导都是 0，还是不可微？</b>
          沿两条坐标轴看，f 恒为 0，切片在原点连续、可导。但沿 y = kx（x ≠ 0），f = k /（1 +
          k²），随 k 而变：取 y = x 得 ½，取 y = −x 得 −½。两条路逼近原点得到不同的值，所以 f
          在原点根本不连续；不连续当然不可微。
          <br />
          偏导存在只说明两条切片在原点可导，不能说明整个曲面在原点连续，更不能说明可微。下一页把“可微”写成线性主部：不仅要求两个偏导存在，还要求四面八方的高阶误差被同一个线性近似统一压住。
        </div>

        <div className={shell.hint}>
          <span>沿两条轴看都是 0，沿 45° 看却是 0.5。二维极限要求“四面八方”都到同一个数。</span>
        </div>
      </div>
    </div>
  );
}
