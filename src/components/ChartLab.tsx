import React, {useState} from 'react';
import shell from './lab/lab.module.css';
import styles from './ChartLab.module.css';

type ChartType = 'line' | 'bar' | 'scatter';

const COLORS = [
  {key: 'indigo', label: '靛蓝', hex: '#4f46e5'},
  {key: 'teal', label: '青绿', hex: '#0d9488'},
  {key: 'amber', label: '琥珀', hex: '#d97706'},
];

const X = [1, 2, 3, 4, 5];

const W = 520;
const H = 300;
const PAD_L = 46;
const PAD_R = 16;
const PAD_T = 20;
const PAD_B = 40;
const PW = W - PAD_L - PAD_R;
const PH = H - PAD_T - PAD_B;
const YMAX = 10;
const xOf = (v: number) => PAD_L + ((v - 1) / 4) * PW;
const yOf = (v: number) => PAD_T + (1 - v / YMAX) * PH;

export default function ChartLab() {
  const [ys, setYs] = useState([3, 6, 4, 8, 5]);
  const [type, setType] = useState<ChartType>('line');
  const [colorKey, setColorKey] = useState('indigo');
  const [marker, setMarker] = useState(true);
  const [grid, setGrid] = useState(true);

  const color = COLORS.find((c) => c.key === colorKey)?.hex ?? COLORS[0].hex;

  const setY = (i: number, v: number) => {
    setYs((prev) => prev.map((old, idx) => (idx === i ? v : old)));
  };

  const codeLines = [
    'import matplotlib.pyplot as plt',
    '',
    `x = ${JSON.stringify(X)}`,
    `y = ${JSON.stringify(ys)}`,
    '',
    type === 'line'
      ? `plt.plot(x, y, color='${colorKey}',${marker ? " marker='o'," : ''} linewidth=2)`
      : type === 'bar'
        ? `plt.bar(x, y, color='${color}')`
        : `plt.scatter(x, y, color='${color}')`,
    ...(grid ? ['plt.grid(True, alpha=0.3)'] : []),
    'plt.xlabel("x")',
    'plt.ylabel("y")',
    'plt.show()',
  ];

  return (
    <section className={shell.lab} aria-label="图表参数实时预览实验台">
      <header className={shell.head}>
        <div className={shell.kicker}>INTERACTIVE · Matplotlib</div>
        <h2 className={shell.title}>图表预览实验台</h2>
        <p className={shell.subtitle}>
          改数据、换图表类型、调颜色和网格，右边实时出图，下面给出对应代码。
        </p>
      </header>

      <div className={shell.body}>
        <div className={shell.controls}>
          <div className={`${shell.control} ${styles.spanAll}`}>
            <span className={shell.controlTop}>
              图表类型<b>{type === 'line' ? '折线图' : type === 'bar' ? '柱状图' : '散点图'}</b>
            </span>
            <div className={styles.seg} role="group" aria-label="选择图表类型">
              {([
                ['line', '折线 plot'],
                ['bar', '柱状 bar'],
                ['scatter', '散点 scatter'],
              ] as Array<[ChartType, string]>).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={type === key}
                  className={`${styles.segBtn} ${type === key ? styles.segActive : ''}`}
                  onClick={() => setType(key)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className={`${shell.control} ${styles.spanAll}`}>
            <span className={shell.controlTop}>
              五个数据点 y<b>拖动滑块改数值</b>
            </span>
            <div className={styles.sliders}>
              {ys.map((v, i) => (
                <label key={i} className={styles.sliderRow}>
                  <span>x={X[i]}</span>
                  <input
                    className={shell.range}
                    type="range"
                    min={0}
                    max={10}
                    step={1}
                    value={v}
                    aria-label={`第 ${i + 1} 个点的 y 值`}
                    onChange={(e) => setY(i, Number(e.target.value))}
                  />
                  <b>{v}</b>
                </label>
              ))}
            </div>
          </div>

          <label className={shell.control}>
            <span className={shell.controlTop}>
              颜色<b>{COLORS.find((c) => c.key === colorKey)?.label}</b>
            </span>
            <select
              className={shell.select}
              value={colorKey}
              aria-label="选择颜色"
              onChange={(e) => setColorKey(e.target.value)}
            >
              {COLORS.map((c) => (
                <option key={c.key} value={c.key}>
                  {c.label}
                </option>
              ))}
            </select>
          </label>

          <div className={shell.control}>
            <span className={shell.controlTop}>显示选项</span>
            <div className={styles.toggles}>
              <button
                type="button"
                aria-pressed={marker}
                className={`${styles.chip} ${marker ? styles.chipOn : ''}`}
                onClick={() => setMarker((v) => !v)}
              >
                数据点
              </button>
              <button
                type="button"
                aria-pressed={grid}
                className={`${styles.chip} ${grid ? styles.chipOn : ''}`}
                onClick={() => setGrid((v) => !v)}
              >
                网格线
              </button>
            </div>
          </div>
        </div>

        <div className={styles.chartCard}>
          <svg className={styles.svg} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="参数对应的图表预览">
            <rect x={0} y={0} width={W} height={H} rx={12} className={styles.chartBg} />

            {grid ? (
              <>
                {[0, 2, 4, 6, 8, 10].map((v) => (
                  <g key={`g-${v}`}>
                    <line x1={PAD_L} x2={PAD_L + PW} y1={yOf(v)} y2={yOf(v)} className={styles.gridLine} />
                    <text x={PAD_L - 8} y={yOf(v) + 4} textAnchor="end" className={styles.axisText}>
                      {v}
                    </text>
                  </g>
                ))}
              </>
            ) : null}

            <line x1={PAD_L} x2={PAD_L} y1={PAD_T} y2={PAD_T + PH} className={styles.axis} />
            <line x1={PAD_L} x2={PAD_L + PW} y1={PAD_T + PH} y2={PAD_T + PH} className={styles.axis} />

            {X.map((v, i) => (
              <text key={`x-${i}`} x={xOf(v)} y={PAD_T + PH + 18} textAnchor="middle" className={styles.axisText}>
                {v}
              </text>
            ))}

            {type === 'bar' ? (
              ys.map((v, i) => (
                <rect
                  key={`b-${i}`}
                  x={xOf(X[i]) - 16}
                  y={yOf(v)}
                  width={32}
                  height={PAD_T + PH - yOf(v)}
                  rx={4}
                  fill={color}
                  opacity={0.8}
                />
              ))
            ) : null}

            {type === 'line' ? (
              <path
                d={ys.map((v, i) => `${i === 0 ? 'M' : 'L'}${xOf(X[i])} ${yOf(v)}`).join('')}
                className={styles.line}
                style={{stroke: color}}
              />
            ) : null}

            {marker || type === 'scatter' ? (
              ys.map((v, i) => (
                <circle key={`p-${i}`} cx={xOf(X[i])} cy={yOf(v)} r={5} fill={color} stroke="#fff" strokeWidth={1.5} />
              ))
            ) : null}

            <text x={PAD_L + PW} y={H - 4} textAnchor="end" className={styles.axisTitle}>
              x
            </text>
            <text x={6} y={PAD_T + 4} className={styles.axisTitle}>
              y
            </text>
          </svg>
        </div>

        <div className={styles.codeCard}>
          <div className={styles.codeHead}>对应代码</div>
          <pre className={styles.code}>
            {codeLines.join('\n')}
          </pre>
        </div>

        <p className={shell.note}>
          <code>plt.plot</code> 画折线、<code>plt.bar</code> 画柱状、<code>plt.scatter</code> 画散点；
          <code>color</code> 控制颜色，<code>marker='o'</code> 给折线加点，<code>plt.grid(True)</code> 开网格。
          改动上面任一参数，图和代码会一起更新。
        </p>
      </div>
    </section>
  );
}
