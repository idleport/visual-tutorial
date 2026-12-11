import React, {useState} from 'react';
import shell from './lab/lab.module.css';
import styles from './PythonListLab.module.css';
import {
  LIST_OPS,
  LIST_SAMPLE,
  indexPairs,
  applyOps,
  probeSlice,
  type OpLogEntry,
} from './figuresData';

/**
 * Python 编程 2.1 列表操作台。
 *
 * 两件事在浏览器里直接看：
 *   ① 按钮执行 append / insert / pop / remove / sort，列表与下标实时变，
 *      副作用（返回 None）和下标移动写进日志；
 *   ② 切片探针用三个刻度选择 start / stop / step，被选中的元素高亮，
 *      切片「停在下标处不含它」变成看得见的高亮边界。
 */
export default function PythonListLab() {
  const [items, setItems] = useState<string[]>([...LIST_SAMPLE]);
  const [log, setLog] = useState<OpLogEntry[]>([]);
  const [probe, setProbe] = useState({start: 1, stop: 3, step: 1});

  const picked = probeSlice(items, probe);
  const latest = log[log.length - 1];

  const run = (key: string) => {
    const out = applyOps(items, [key]);
    setItems(out.items);
    setLog((prev) => [...prev, ...out.log].slice(-4));
  };

  const reset = () => {
    setItems([...LIST_SAMPLE]);
    setLog([]);
    setProbe({start: 1, stop: 3, step: 1});
  };

  return (
    <div className={`${shell.lab} ${styles.lab}`}>
      <div className={shell.head}>
        <div className={shell.kicker}>LAB · 列表</div>
        <h3 className={shell.title}>列表操作台</h3>
        <p className={shell.subtitle}>
          点按钮看列表怎么变：<strong>谁被删、谁在移动、返回了什么</strong>。
          下面的切片探针拨三个数，被选中的元素会直接亮起来。
        </p>
      </div>

      <div className={shell.body}>
        <div className={styles.strip} role="img" aria-label={`当前列表，共 ${items.length} 个元素`}>
          {indexPairs(items).map((p) => {
            const hot = picked.indices.includes(p.index);
            return (
              <div key={`${p.index}-${p.value}`} className={`${styles.cell} ${hot ? styles.cellHot : ''}`}>
                <span className={styles.pos}>{p.index}</span>
                <span className={styles.slot}>{p.value}</span>
                <span className={styles.neg}>{p.negative}</span>
              </div>
            );
          })}
          {items.length === 0 ? <span className={styles.empty}>空列表 []</span> : null}
        </div>

        <div className={styles.opGrid} role="group" aria-label="对列表执行操作">
          {LIST_OPS.map((op) => (
            <button key={op.key} type="button" className={styles.op} onClick={() => run(op.key)}>
              <code className={styles.opCode}>{op.code}</code>
              <span className={styles.opDesc}>{op.desc}</span>
            </button>
          ))}
        </div>

        {latest ? (
          <div className={styles.result}>
            <div className={styles.resultTop}>
              <code className={styles.resultCode}>{latest.code}</code>
              <span className={styles.arrow}>→</span>
              <code className={styles.resultValue}>{latest.result}</code>
            </div>
            <p className={styles.resultNote}>{latest.note}</p>
          </div>
        ) : (
          <p className={styles.idle}>点上面任意一个方法，这里会显示它返回了什么。</p>
        )}

        {log.length > 1 ? (
          <ul className={styles.log}>
            {log
              .slice(0, -1)
              .reverse()
              .map((entry, i) => (
                <li key={`${entry.code}-${i}`} className={styles.logItem}>
                  <code>{entry.code}</code> → <code>{entry.result}</code>
                </li>
              ))}
          </ul>
        ) : null}

        <div className={styles.sliceBox}>
          <div className={styles.sliceHead}>
            <span className={styles.sliceTitle}>切片探针</span>
            <code className={styles.sliceExpr}>{picked.expr}</code>
          </div>

          <div className={shell.controls}>
            {(
              [
                ['start', '起点 start'],
                ['stop', '终点 stop（不含）'],
                ['step', '步长 step'],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className={shell.control}>
                <span className={shell.controlTop}>
                  {label}
                  <b>{probe[key]}</b>
                </span>
                <input
                  className={shell.range}
                  type="range"
                  min={key === 'step' ? -3 : -5}
                  max={key === 'step' ? 3 : 6}
                  step={1}
                  value={probe[key]}
                  onChange={(event) =>
                    setProbe((prev) => ({...prev, [key]: Number(event.target.value)}))
                  }
                  aria-label={label}
                />
              </label>
            ))}
          </div>

          <p className={picked.ok ? styles.sliceOut : styles.sliceErr}>
            {picked.ok
              ? `取出 ${picked.values.length} 个：${picked.values
                  .map((v) => `'${v}'`)
                  .join(', ')}`
              : `无法切片：${picked.error}（Python 里步长 0 会抛 ValueError）`}
          </p>
          <p className={shell.hint}>
            提示：把 step 拨到 −1，整条列表会倒过来；把 stop 拨到 3 再往左拨一格，看被选中的元素怎么少一个。
          </p>
        </div>

        <div className={styles.actions}>
          <button type="button" className={styles.ghost} onClick={reset}>
            重置
          </button>
          <span className={styles.count}>当前长度 {items.length}</span>
        </div>
      </div>
    </div>
  );
}
