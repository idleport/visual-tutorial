import React, {useMemo, useState} from 'react';
import shell from './lab/lab.module.css';
import styles from './ArrayLab.module.css';

type SlicePreset = {label: string; expr: string};

const ROW_PRESETS: SlicePreset[] = [
  {label: '全部 :', expr: ':'},
  {label: '前两行 0:2', expr: '0:2'},
  {label: '从第2行 1:', expr: '1:'},
  {label: '隔行 ::2', expr: '::2'},
  {label: '去首尾 1:-1', expr: '1:-1'},
  {label: '第2行 1', expr: '1'},
];

const COL_PRESETS: SlicePreset[] = [
  {label: '全部 :', expr: ':'},
  {label: '前两列 0:2', expr: '0:2'},
  {label: '从第2列 1:', expr: '1:'},
  {label: '隔列 ::2', expr: '::2'},
  {label: '去首尾 1:-1', expr: '1:-1'},
  {label: '第3列 2', expr: '2'},
];

// 解析一个切片表达式，返回被选中的下标列表
function parsePart(expr: string, len: number): number[] {
  const out: number[] = [];
  if (/^-?\d+$/.test(expr.trim())) {
    let i = Number.parseInt(expr.trim(), 10);
    if (i < 0) i += len;
    if (i >= 0 && i < len) out.push(i);
    return out;
  }
  const parts = expr.split(':');
  let start = parts[0] === '' ? 0 : Number.parseInt(parts[0], 10);
  let stop = parts[1] === '' || parts[1] === undefined ? len : Number.parseInt(parts[1], 10);
  const step = parts[2] ? Number.parseInt(parts[2], 10) : 1;
  if (start < 0) start += len;
  if (stop < 0) stop += len;
  if (step > 0) {
    for (let i = start; i < stop; i += step) {
      if (i >= 0 && i < len) out.push(i);
    }
  }
  return out;
}

const CELL = 42;
const PAD = 34;

export default function ArrayLab() {
  const [rows, setRows] = useState(4);
  const [cols, setCols] = useState(5);
  const [rowExpr, setRowExpr] = useState('0:2');
  const [colExpr, setColExpr] = useState(':');

  const rowIdx = useMemo(() => parsePart(rowExpr, rows), [rowExpr, rows]);
  const colIdx = useMemo(() => parsePart(colExpr, cols), [colExpr, cols]);
  const scalarRow = /^-?\d+$/.test(rowExpr.trim());
  const scalarCol = /^-?\d+$/.test(colExpr.trim());
  const scalar = scalarRow && scalarCol;
  const outRows = scalarRow ? 1 : rowIdx.length;
  const outCols = scalarCol ? 1 : colIdx.length;

  const value = (r: number, c: number) => r * cols + c + 1;
  const selected = (r: number, c: number) => rowIdx.includes(r) && colIdx.includes(c);

  const w = PAD + cols * CELL + 12;
  const h = PAD + rows * CELL + 12;
  const pickedValues = rowIdx.flatMap((r) => colIdx.map((c) => value(r, c)));

  return (
    <section className={shell.lab} aria-label="数组切片可视化实验台">
      <header className={shell.head}>
        <div className={shell.kicker}>INTERACTIVE · NumPy</div>
        <h2 className={shell.title}>数组切片实验台</h2>
        <p className={shell.subtitle}>
          选行、选列，看切片怎样从二维数组里"抠"出一块，形状随之改变。
        </p>
      </header>

      <div className={shell.body}>
        <div className={shell.controls}>
          <label className={shell.control}>
            <span className={shell.controlTop}>
              行数<b>{rows}</b>
            </span>
            <input
              className={shell.range}
              type="range"
              min={3}
              max={6}
              step={1}
              value={rows}
              aria-label="数组行数"
              onChange={(e) => setRows(Number(e.target.value))}
            />
          </label>

          <label className={shell.control}>
            <span className={shell.controlTop}>
              列数<b>{cols}</b>
            </span>
            <input
              className={shell.range}
              type="range"
              min={3}
              max={6}
              step={1}
              value={cols}
              aria-label="数组列数"
              onChange={(e) => setCols(Number(e.target.value))}
            />
          </label>

          <label className={shell.control}>
            <span className={shell.controlTop}>
              行切片<b>{rowExpr}</b>
            </span>
            <select
              className={shell.select}
              value={rowExpr}
              aria-label="选择行切片"
              onChange={(e) => setRowExpr(e.target.value)}
            >
              {ROW_PRESETS.map((p) => (
                <option key={p.expr} value={p.expr}>
                  {p.label}
                </option>
              ))}
            </select>
          </label>

          <label className={shell.control}>
            <span className={shell.controlTop}>
              列切片<b>{colExpr}</b>
            </span>
            <select
              className={shell.select}
              value={colExpr}
              aria-label="选择列切片"
              onChange={(e) => setColExpr(e.target.value)}
            >
              {COL_PRESETS.map((p) => (
                <option key={p.expr} value={p.expr}>
                  {p.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <p className={styles.code}>
          <code>a = np.arange(1, {rows * cols + 1}).reshape({rows}, {cols})</code>
          <br />
          <code className={styles.codeActive}>
            a[{rowExpr}, {colExpr}]
          </code>
        </p>

        <div className={styles.stage}>
          <svg
            className={styles.svg}
            viewBox={`0 0 ${w} ${h}`}
            role="img"
            aria-label={`${rows} 行 ${cols} 列数组，切片 a[${rowExpr}, ${colExpr}] 选中 ${pickedValues.length} 个元素`}
          >
            {Array.from({length: rows}, (_, r) =>
              Array.from({length: cols}, (_, c) => {
                const x = PAD + c * CELL;
                const y = PAD + r * CELL;
                const on = selected(r, c);
                return (
                  <g key={`${r}-${c}`}>
                    <rect
                      x={x}
                      y={y}
                      width={CELL - 3}
                      height={CELL - 3}
                      rx={6}
                      className={on ? styles.cellOn : styles.cellOff}
                    />
                    <text x={x + (CELL - 3) / 2} y={y + (CELL - 3) / 2 + 4} textAnchor="middle" className={on ? styles.numOn : styles.numOff}>
                      {value(r, c)}
                    </text>
                  </g>
                );
              }),
            )}
            {Array.from({length: cols}, (_, c) => (
              <text key={`c-${c}`} x={PAD + c * CELL + (CELL - 3) / 2} y={PAD - 12} textAnchor="middle" className={styles.axis}>
                {c}
              </text>
            ))}
            {Array.from({length: rows}, (_, r) => (
              <text key={`r-${r}`} x={PAD - 12} y={PAD + r * CELL + (CELL - 3) / 2 + 4} textAnchor="middle" className={styles.axis}>
                {r}
              </text>
            ))}
          </svg>
        </div>

        <div className={shell.readouts}>
          <div className={shell.readout}>
            <div className={shell.readoutK}>原数组形状</div>
            <div className={`${shell.readoutV} ${styles.valueInk}`}>
              ({rows}, {cols})
            </div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>切片后形状</div>
            <div className={`${shell.readoutV} ${styles.valueBrand}`}>
              {scalar ? '() 标量' : `(${outRows}, ${outCols})`}
            </div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>选中元素个数</div>
            <div className={`${shell.readoutV} ${styles.valueTeal}`}>{pickedValues.length}</div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>行 / 列下标</div>
            <div className={`${shell.readoutV} ${styles.valueSmall}`}>
              {rowIdx.join(',') || '—'} / {colIdx.join(',') || '—'}
            </div>
          </div>
        </div>

        <p className={shell.note}>
          切片规则是 <strong>左闭右开</strong>：<code>0:2</code> 取下标 0、1，不含 2；<code>-1</code> 表示最后一个；
          <code>::2</code> 表示隔一个取一个。行、列都写成整数时（如 <code>a[1, 2]</code>）取到的是单个数字，形状从二维降到零维。
        </p>
      </div>
    </section>
  );
}
