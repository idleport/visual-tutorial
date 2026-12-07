import React, { useMemo, useState } from 'react';
import shell from './lab/lab.module.css';
import styles from './TwoLimitsLab.module.css';
import { clamp } from './lab/math';
import TeX from './TeX';

type Tab = 'sin' | 'exp';

const SIN_XS = [1, 0.5, 0.2, 0.1, 0.05, 0.02, 0.01, 0.005, 0.001];
const EXP_XS = [1, 2, 5, 10, 100, 1000, 10000, 100000];

const W = 470;
const H = 280;
const PAD = { l: 46, r: 18, t: 18, b: 38 };
const E = Math.E;
const SIN_XMAX = 1.5;
const SIN_YMIN = 0.6;
const SIN_YMAX = 1.05;

function sinVal(x: number): number {
  return Math.sin(x) / x;
}

function expVal(x: number): number {
  return Math.pow(1 + 1 / x, x);
}

function diffText(d: number): string {
  if (d === 0) return '0';
  return d.toExponential(2).replace('e-', 'e−');
}

export default function TwoLimitsLab() {
  const [tab, setTab] = useState<Tab>('sin');
  const [sinIdx, setSinIdx] = useState(2);
  const [expIdx, setExpIdx] = useState(3);

  const sinX = SIN_XS[sinIdx];
  const expX = EXP_XS[expIdx];

  const sinCurve = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 420; i += 1) {
      const x = 0.001 + ((4 - 0.001) * i) / 420;
      const y = clamp(sinVal(x), SIN_YMIN, SIN_YMAX);
      pts.push(`${i === 0 ? 'M' : 'L'}${(PAD.l + ((x - 0) / SIN_XMAX) * (W - PAD.l - PAD.r)).toFixed(1)},${(PAD.t + ((SIN_YMAX - y) / (SIN_YMAX - SIN_YMIN)) * (H - PAD.t - PAD.b)).toFixed(1)}`);
    }
    return pts.join(' ');
  }, []);

  const sinGY = (y: number) =>
    PAD.t + ((SIN_YMAX - clamp(y, SIN_YMIN, SIN_YMAX)) / (SIN_YMAX - SIN_YMIN)) * (H - PAD.t - PAD.b);
  const sinGX = (x: number) => PAD.l + (x / SIN_XMAX) * (W - PAD.l - PAD.r);

  const expGX = (x: number) => PAD.l + ((Math.log10(x) - 0) / 5) * (W - PAD.l - PAD.r);
  const expGY = (y: number) => PAD.t + ((2.8 - clamp(y, 2, 2.8)) / 0.8) * (H - PAD.t - PAD.b);

  const expPts = useMemo(
    () => EXP_XS.map((x) => ({x, v: expVal(x)})),
    [],
  );

  const sinRows = SIN_XS.map((x) => ({x, v: sinVal(x)}));
  const expRows = EXP_XS.map((x) => ({x, v: expVal(x)}));

  return (
    <div className={`${shell.lab} ${styles.limits}`}>
      <div className={shell.head}>
        <div className={shell.kicker}>LAB · 两个重要极限</div>
        <h3 className={shell.title}>两个重要极限实验台</h3>
        <p className={shell.subtitle}>
          一个凑近 1，一个凑近 e。拖动 x，看数值表与图像怎样一点点“贴”到目标上。
        </p>
      </div>

      <div className={shell.body}>
        <div className={shell.pillRow} role="group" aria-label="选择重要极限">
          <button
            type="button"
            className={`${shell.pill} ${tab === 'sin' ? shell.pillActive : ''}`}
            onClick={() => setTab('sin')}
          >
            sin x / x → 1
          </button>
          <button
            type="button"
            className={`${shell.pill} ${tab === 'exp' ? shell.pillActive : ''}`}
            onClick={() => setTab('exp')}
          >
            (1 + 1/x)ˣ → e
          </button>
        </div>

        <p className={styles.formula}>
          {tab === 'sin' ? <TeX tex="\lim\limits_{x\to 0}\frac{\sin x}{x}=1" /> : <TeX tex="\lim\limits_{x\to\infty}\left(1+\frac{1}{x}\right)^{x}=e" />}
        </p>

        {tab === 'sin' ? (
          <>
            <div className={shell.controls}>
              <label className={shell.control}>
                <span className={shell.controlTop}>
                  <span>x（弧度）</span>
                  <b>{sinX}</b>
                </span>
                <input
                  type="range"
                  className={shell.range}
                  min={0}
                  max={SIN_XS.length - 1}
                  step={1}
                  value={sinIdx}
                  onChange={(event) => setSinIdx(Number(event.target.value))}
                  aria-label="x 的取值"
                />
              </label>
              <p className={styles.hintInline}>x 越小，sin x / x 越贴 1；但 x=0 本身没有定义。</p>
            </div>

            <svg className={styles.chart} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="sin x 除以 x 的图像">
              <rect x={PAD.l} y={PAD.t} width={W - PAD.l - PAD.r} height={H - PAD.t - PAD.b} className={styles.plotBg} />
              {[0.6, 0.7, 0.8, 0.9, 1.0].map((tick) => (
                <g key={`y-${tick}`}>
                  <line x1={PAD.l} y1={sinGY(tick)} x2={W - PAD.r} y2={sinGY(tick)} className={styles.grid} />
                  <text x={PAD.l - 7} y={sinGY(tick) + 4} textAnchor="end" className={styles.tick}>
                    {tick.toFixed(2)}
                  </text>
                </g>
              ))}
              {[0.5, 1, 1.5].map((tick) => (
                <g key={`x-${tick}`}>
                  <line x1={sinGX(tick)} y1={PAD.t} x2={sinGX(tick)} y2={H - PAD.b} className={styles.grid} />
                  <text x={sinGX(tick)} y={H - PAD.b + 17} textAnchor="middle" className={styles.tick}>
                    {tick}
                  </text>
                </g>
              ))}
              <line x1={PAD.l} y1={sinGY(1)} x2={W - PAD.r} y2={sinGY(1)} className={styles.targetLine} />
              <text x={W - PAD.r} y={sinGY(1) - 7} textAnchor="end" className={styles.targetLabel}>
                目标 1
              </text>
              <path d={sinCurve} className={styles.curve} />
              <circle cx={sinGX(sinX)} cy={sinGY(sinVal(sinX))} r={5.5} className={styles.point} />
              <text x={sinGX(sinX) + 9} y={sinGY(sinVal(sinX)) + 4} className={styles.pointLabel}>
                {sinX}
              </text>
            </svg>

            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>x</th>
                    <th>sin x / x</th>
                    <th>与 1 的差</th>
                  </tr>
                </thead>
                <tbody>
                  {sinRows.map((row) => (
                    <tr key={`s-${row.x}`} className={row.x === sinX ? styles.activeRow : ''}>
                      <td>{row.x}</td>
                      <td>{row.v.toFixed(6)}</td>
                      <td>{diffText(Math.abs(row.v - 1))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <>
            <div className={shell.controls}>
              <label className={shell.control}>
                <span className={shell.controlTop}>
                  <span>x</span>
                  <b>{expX}</b>
                </span>
                <input
                  type="range"
                  className={shell.range}
                  min={0}
                  max={EXP_XS.length - 1}
                  step={1}
                  value={expIdx}
                  onChange={(event) => setExpIdx(Number(event.target.value))}
                  aria-label="x 的取值"
                />
              </label>
              <p className={styles.hintInline}>x 越大，(1+1/x)ˣ 越贴 e；1/x 与指数上的 x 必须“互为倒数”。</p>
            </div>

            <svg className={styles.chart} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="(1+1/x) 的 x 次方的图像">
              <rect x={PAD.l} y={PAD.t} width={W - PAD.l - PAD.r} height={H - PAD.t - PAD.b} className={styles.plotBg} />
              {[2.0, 2.2, 2.4, 2.6, 2.8].map((tick) => (
                <g key={`y-${tick}`}>
                  <line x1={PAD.l} y1={expGY(tick)} x2={W - PAD.r} y2={expGY(tick)} className={styles.grid} />
                  <text x={PAD.l - 7} y={expGY(tick) + 4} textAnchor="end" className={styles.tick}>
                    {tick.toFixed(1)}
                  </text>
                </g>
              ))}
              {[1, 10, 100, 1000, 10000, 100000].map((tick) => (
                <g key={`x-${tick}`}>
                  <line x1={expGX(tick)} y1={PAD.t} x2={expGX(tick)} y2={H - PAD.b} className={styles.grid} />
                  <text x={expGX(tick)} y={H - PAD.b + 17} textAnchor="middle" className={styles.tick}>
                    {tick >= 1000 ? `${tick / 1000}k` : tick}
                  </text>
                </g>
              ))}
              <line x1={PAD.l} y1={expGY(E)} x2={W - PAD.r} y2={expGY(E)} className={styles.targetLine} />
              <text x={W - PAD.r} y={expGY(E) - 7} textAnchor="end" className={styles.targetLabel}>
                e ≈ 2.71828
              </text>
              {expPts.map((p) => (
                <circle key={`e-${p.x}`} cx={expGX(p.x)} cy={expGY(p.v)} r={3.4} className={styles.dot} />
              ))}
              <circle cx={expGX(expX)} cy={expGY(expVal(expX))} r={6} className={styles.point} />
              <text x={expGX(expX) - 8} y={expGY(expVal(expX)) - 10} textAnchor="end" className={styles.pointLabel}>
                {expX}
              </text>
            </svg>

            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>x</th>
                    <th>(1 + 1/x)ˣ</th>
                    <th>与 e 的差</th>
                  </tr>
                </thead>
                <tbody>
                  {expRows.map((row) => (
                    <tr key={`e-${row.x}`} className={row.x === expX ? styles.activeRow : ''}>
                      <td>{row.x}</td>
                      <td>{row.v.toFixed(6)}</td>
                      <td>{diffText(Math.abs(row.v - E))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        <div className={shell.readouts}>
          {tab === 'sin' ? (
            <>
              <div className={shell.readout}>
                <div className={shell.readoutK}>当前 x</div>
                <div className={shell.readoutV}>{sinX}</div>
              </div>
              <div className={shell.readout}>
                <div className={shell.readoutK}>sin x / x</div>
                <div className={`${shell.readoutV} ${shell.teal}`}>{sinVal(sinX).toFixed(6)}</div>
              </div>
              <div className={shell.readout}>
                <div className={shell.readoutK}>与 1 的差</div>
                <div className={shell.readoutV}>{diffText(Math.abs(sinVal(sinX) - 1))}</div>
              </div>
              <div className={shell.readout}>
                <div className={shell.readoutK}>目标</div>
                <div className={shell.readoutV}>1</div>
              </div>
            </>
          ) : (
            <>
              <div className={shell.readout}>
                <div className={shell.readoutK}>当前 x</div>
                <div className={shell.readoutV}>{expX}</div>
              </div>
              <div className={shell.readout}>
                <div className={shell.readoutK}>(1 + 1/x)ˣ</div>
                <div className={`${shell.readoutV} ${shell.teal}`}>{expVal(expX).toFixed(6)}</div>
              </div>
              <div className={shell.readout}>
                <div className={shell.readoutK}>与 e 的差</div>
                <div className={shell.readoutV}>{diffText(Math.abs(expVal(expX) - E))}</div>
              </div>
              <div className={shell.readout}>
                <div className={shell.readoutK}>e</div>
                <div className={shell.readoutV}>{E.toFixed(6)}</div>
              </div>
            </>
          )}
        </div>

        <p className={shell.note}>
          {tab === 'sin'
            ? 'x 必须用弧度。x=0.001 时 sin x / x 已经和 1 只差约 1.7×10⁻⁷；但 x=0 本身不在定义域里——极限看的是“靠近的过程”，不是“到达那一点”。'
            : 'x=100000 时 (1+1/x)ˣ 与 e 只差约 1.4×10⁻⁵。注意指数上的 x 和括号里的 1/x 互为倒数；换成 (1+2/x)ˣ，极限就变成 e²。'}
        </p>
        <p className={shell.hint}>
          <span>拖动滑块，看表里最后一列怎样趋近 0</span>
          <span>图像是“贴近”，但永远不会真正等于目标（有限 x 下）</span>
        </p>
      </div>
    </div>
  );
}