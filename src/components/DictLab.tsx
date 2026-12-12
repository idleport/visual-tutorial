import React, {useState} from 'react';
import shell from './lab/lab.module.css';
import styles from './DictLab.module.css';
import {
  DICT_SAMPLE,
  DICT_OPS,
  DICT_MISSING,
  type DictPairs,
  dictEntries,
  dictLiteral,
} from './figuresData';

/**
 * Python 编程 2.2「字典」操作台。
 *
 * 两件事在浏览器里直接看：
 *   ① 点按钮执行赋值 / 新增 / pop / get / del，键值对实时变，
 *      返回值（None、被删的值、默认值）和键的个数写进日志；
 *   ② 缺键对照固定演示 d[k] 抛 KeyError 与 d.get(k, 默认) 给默认值的差别。
 */
export default function DictLab() {
  const [pairs, setPairs] = useState<DictPairs>([...DICT_SAMPLE]);
  const [log, setLog] = useState<string[]>([]);

  const entries = dictEntries(pairs);
  const latest = log[log.length - 1];

  const run = (key: string) => {
    const op = DICT_OPS.find((item) => item.key === key);
    if (!op) return;
    const out = op.apply(pairs);
    setPairs(out.next);
    setLog((prev) => [...prev, `${op.code} → ${out.result}`].slice(-4));
  };

  const reset = () => {
    setPairs([...DICT_SAMPLE]);
    setLog([]);
  };

  return (
    <div className={`${shell.lab} ${styles.lab}`}>
      <div className={shell.head}>
        <div className={shell.kicker}>LAB · 字典</div>
        <h3 className={shell.title}>字典操作台</h3>
        <p className={shell.subtitle}>
          点按钮看键值对怎么变：<strong>键的个数变不变、返回了什么</strong>。
          下面那格固定演示缺键时两种取法的差别。
        </p>
      </div>

      <div className={shell.body}>
        <div className={styles.strip} role="img" aria-label={`当前字典，共 ${pairs.length} 个键`}>
          {entries.map((entry) => (
            <div key={entry.key} className={styles.pair}>
              <span className={styles.keyCell}>{entry.key}</span>
              <span className={styles.arrow}>→</span>
              <span className={styles.valCell}>{entry.value}</span>
            </div>
          ))}
          {pairs.length === 0 ? <span className={styles.empty}>空字典 dict()</span> : null}
        </div>

        <div className={styles.opGrid} role="group" aria-label="对字典执行操作">
          {DICT_OPS.map((op) => (
            <button key={op.key} type="button" className={styles.op} onClick={() => run(op.key)}>
              <code className={styles.opCode}>{op.code}</code>
              <span className={styles.opDesc}>{op.desc}</span>
            </button>
          ))}
        </div>

        {latest ? (
          <div className={styles.result}>
            <div className={styles.resultTop}>
              <code className={styles.resultCode}>{latest}</code>
            </div>
            <p className={styles.resultNote}>
              当前字典 <code>{dictLiteral(pairs)}</code>，共 {pairs.length} 个键。
            </p>
          </div>
        ) : (
          <p className={styles.idle}>点上面任意一个操作，这里会显示它返回了什么。</p>
        )}

        <div className={styles.missingBox}>
          <div className={styles.missingHead}>
            <span className={styles.missingTitle}>缺键对照</span>
            <code className={styles.missingKey}>键 {`'${DICT_MISSING.key}'`} 不在表里</code>
          </div>
          <div className={styles.missingRows}>
            <div className={`${styles.missingRow} ${styles.missingBad}`}>
              <code>{`d['${DICT_MISSING.key}']`}</code>
              <span>抛 {DICT_MISSING.viaIndex.error}</span>
            </div>
            <div className={`${styles.missingRow} ${styles.missingGood}`}>
              <code>{`d.get('${DICT_MISSING.key}', ${DICT_MISSING.defaultValue})`}</code>
              <span>返回 {DICT_MISSING.viaGet.value}</span>
            </div>
          </div>
          <p className={shell.hint}>
            取值不确定键一定在不在，就用 <code>get</code> 给默认值；直接用下标取，缺键就是运行时错误。
          </p>
        </div>

        {log.length > 1 ? (
          <ul className={styles.log}>
            {log
              .slice(0, -1)
              .reverse()
              .map((entry, i) => (
                <li key={`${entry}-${i}`} className={styles.logItem}>
                  {entry}
                </li>
              ))}
          </ul>
        ) : null}

        <div className={styles.actions}>
          <button type="button" className={styles.ghost} onClick={reset}>
            重置
          </button>
          <span className={styles.count}>当前 {pairs.length} 个键</span>
        </div>
      </div>
    </div>
  );
}
