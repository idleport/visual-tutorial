import React, {useMemo, useState} from 'react';
import shell from './lab/lab.module.css';
import styles from './DataFrameLab.module.css';

type Row = {name: string; age: number; city: string; score: number};

const DATA: Row[] = [
  {name: '小林', age: 21, city: '北京', score: 88},
  {name: '阿敏', age: 23, city: '上海', score: 72},
  {name: '小张', age: 20, city: '广州', score: 95},
  {name: '老王', age: 25, city: '北京', score: 61},
  {name: '小陈', age: 22, city: '深圳', score: 83},
  {name: '小李', age: 24, city: '上海', score: 77},
];

const COLUMNS: Array<{key: keyof Row; label: string}> = [
  {key: 'name', label: 'name'},
  {key: 'age', label: 'age'},
  {key: 'city', label: 'city'},
  {key: 'score', label: 'score'},
];

type Filter = 'none' | 'score80' | 'beijing' | 'age22';
const FILTERS: Array<{key: Filter; label: string; expr: string}> = [
  {key: 'none', label: '不筛选', expr: ''},
  {key: 'score80', label: 'score ≥ 80', expr: 'df[df.score >= 80]'},
  {key: 'beijing', label: 'city = 北京', expr: 'df[df.city == "北京"]'},
  {key: 'age22', label: 'age ≥ 22', expr: 'df[df.age >= 22]'},
];

export default function DataFrameLab() {
  const [cols, setCols] = useState<Array<keyof Row>>(['name', 'age', 'city', 'score']);
  const [filterKey, setFilterKey] = useState<Filter>('none');
  const [headN, setHeadN] = useState(6);

  const filtered = useMemo(() => {
    let rows = DATA;
    if (filterKey === 'score80') rows = rows.filter((r) => r.score >= 80);
    if (filterKey === 'beijing') rows = rows.filter((r) => r.city === '北京');
    if (filterKey === 'age22') rows = rows.filter((r) => r.age >= 22);
    return rows.slice(0, headN);
  }, [filterKey, headN]);

  const toggleCol = (key: keyof Row) => {
    setCols((prev) => {
      if (prev.includes(key)) {
        return prev.length > 1 ? prev.filter((k) => k !== key) : prev;
      }
      return COLUMNS.map((c) => c.key).filter((k) => k === key || prev.includes(k));
    });
  };

  const filterExpr = FILTERS.find((f) => f.key === filterKey)?.expr ?? '';
  const colExpr = cols.length === COLUMNS.length ? '' : `[${cols.map((c) => `'${c}'`).join(', ')}]`;

  return (
    <section className={shell.lab} aria-label="DataFrame 筛选可视化实验台">
      <header className={shell.head}>
        <div className={shell.kicker}>INTERACTIVE · Pandas</div>
        <h2 className={shell.title}>DataFrame 筛选实验台</h2>
        <p className={shell.subtitle}>
          勾选要显示的列、选一个筛选条件，看表格怎样实时"缩水"。
        </p>
      </header>

      <div className={shell.body}>
        <div className={shell.controls}>
          <div className={`${shell.control} ${styles.spanAll}`}>
            <span className={shell.controlTop}>
              显示哪些列<b>{cols.length} / 4</b>
            </span>
            <div className={styles.chips} role="group" aria-label="选择显示的列">
              {COLUMNS.map((c) => (
                <button
                  key={c.key}
                  type="button"
                  aria-pressed={cols.includes(c.key)}
                  className={`${styles.chip} ${cols.includes(c.key) ? styles.chipOn : ''}`}
                  onClick={() => toggleCol(c.key)}
                >
                  {cols.includes(c.key) ? '✓ ' : ''}
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          <label className={shell.control}>
            <span className={shell.controlTop}>
              筛选条件<b>{FILTERS.find((f) => f.key === filterKey)?.label}</b>
            </span>
            <select
              className={shell.select}
              value={filterKey}
              aria-label="选择筛选条件"
              onChange={(e) => setFilterKey(e.target.value as Filter)}
            >
              {FILTERS.map((f) => (
                <option key={f.key} value={f.key}>
                  {f.label}
                </option>
              ))}
            </select>
          </label>

          <label className={shell.control}>
            <span className={shell.controlTop}>
              显示前几行<b>{headN}</b>
            </span>
            <input
              className={shell.range}
              type="range"
              min={1}
              max={6}
              step={1}
              value={headN}
              aria-label="显示前几行"
              onChange={(e) => setHeadN(Number(e.target.value))}
            />
          </label>
        </div>

        <p className={styles.code}>
          <code>
            {filterExpr || 'df'}
            {colExpr}
            {headN < 6 ? `.head(${headN})` : ''}
          </code>
        </p>

        <div className={styles.tableWrap}>
          <table className={styles.table} aria-label="筛选后的 DataFrame">
            <thead>
              <tr>
                <th scope="col" className={styles.rownum}>index</th>
                {cols.map((c) => (
                  <th key={c} scope="col">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => (
                <tr key={row.name}>
                  <th scope="row" className={styles.rownum}>
                    {DATA.indexOf(row)}
                  </th>
                  {cols.map((c) => (
                    <td key={c} className={c === 'score' && row.score < 80 ? styles.low : undefined}>
                      {row[c]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 ? <p className={styles.empty}>没有符合条件的行</p> : null}
        </div>

        <div className={shell.readouts}>
          <div className={shell.readout}>
            <div className={shell.readoutK}>原始行数</div>
            <div className={`${shell.readoutV} ${styles.valueInk}`}>{DATA.length}</div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>筛选后行数</div>
            <div className={`${shell.readoutV} ${styles.valueBrand}`}>{filtered.length}</div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>显示列数</div>
            <div className={`${shell.readoutV} ${styles.valueTeal}`}>{cols.length}</div>
          </div>
        </div>

        <p className={shell.note}>
          <code>df[条件]</code> 用布尔条件筛选行，<code>df[['列1','列2']]</code> 选列，
          <code>df.head(n)</code> 取前 n 行。三者可以像搭积木一样串起来——试着组合"北京 + 只看 name 和 score + 前 2 行"。
        </p>
      </div>
    </section>
  );
}
