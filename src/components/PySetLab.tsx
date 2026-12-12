import React, {useState} from 'react';
import shell from './lab/lab.module.css';
import styles from './PySetLab.module.css';
import {
  PY_SET_LIST,
  PY_SET_DEDUP,
  PY_SET_A,
  PY_SET_B,
  PY_SET_OPS,
  pySetLiteral,
  pyDupMarks,
  type PySetOp,
} from './figuresData';

/**
 * Python 编程 2.3「集合」操作台。
 *
 * 两件事在浏览器里直接看：
 *   ① 点交并差对称差四个运算符，看两个集合各被取走哪一部分，结果实时算出来；
 *   ② 去重面板把一份带重复的列表逐格标出「哪些是重复的」，再给出去重后的集合。
 */
export default function PySetLab() {
  const [picked, setPicked] = useState<PySetOp | null>(null);

  const marks = pyDupMarks(PY_SET_LIST);

  return (
    <div className={`${shell.lab} ${styles.lab}`}>
      <div className={shell.head}>
        <div className={shell.kicker}>LAB · 集合</div>
        <h3 className={shell.title}>集合操作台</h3>
        <p className={shell.subtitle}>
          上面是两个集合，点运算符看<strong>各取走哪一部分</strong>；
          下面那格把一份带重复的列表逐个标出重复项，再看集合怎么把它压干净。
        </p>
      </div>

      <div className={shell.body}>
        <div className={styles.setsRow}>
          <div className={styles.setBox}>
            <div className={styles.setHead}>
              <span className={styles.setName}>a</span>
              <code className={styles.setLiteral}>{pySetLiteral(PY_SET_A)}</code>
            </div>
            <div className={styles.strip}>
              {PY_SET_A.map((value) => (
                <span key={value} className={styles.cell}>
                  {value}
                </span>
              ))}
            </div>
          </div>
          <div className={styles.setBox}>
            <div className={styles.setHead}>
              <span className={styles.setName}>b</span>
              <code className={styles.setLiteral}>{pySetLiteral(PY_SET_B)}</code>
            </div>
            <div className={styles.strip}>
              {PY_SET_B.map((value) => (
                <span key={value} className={styles.cell}>
                  {value}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className={styles.opGrid} role="group" aria-label="对两个集合做集合运算">
          {PY_SET_OPS.map((op) => (
            <button
              key={op.key}
              type="button"
              className={`${styles.op} ${picked?.key === op.key ? styles.opActive : ''}`}
              onClick={() => setPicked(op)}
            >
              <code className={styles.opCode}>{op.code}</code>
              <span className={styles.opDesc}>{op.desc}</span>
            </button>
          ))}
        </div>

        {picked ? (
          <div className={styles.result}>
            <div className={styles.resultTop}>
              <code className={styles.resultCode}>
                {pySetLiteral(PY_SET_A)} {picked.code} {pySetLiteral(PY_SET_B)}
              </code>
              <span className={styles.arrow}>→</span>
              <code className={styles.resultValue}>{pySetLiteral(picked.values)}</code>
            </div>
            <p className={styles.resultNote}>
              共 {picked.values.length} 个元素。{picked.desc}。
            </p>
          </div>
        ) : (
          <p className={styles.idle}>点上面任意一个运算符，这里会算出结果。</p>
        )}

        <div className={styles.dedupBox}>
          <div className={styles.dedupHead}>
            <span className={styles.dedupTitle}>去重：列表 → 集合</span>
            <code className={styles.dedupLiteral}>
              {pySetLiteral(PY_SET_LIST)} → {pySetLiteral(PY_SET_DEDUP)}
            </code>
          </div>
          <div className={styles.strip}>
            {marks.map((mark, i) => (
              <span
                key={`${mark.value}-${i}`}
                className={`${styles.cell} ${mark.dup ? styles.cellDup : ''}`}
              >
                {mark.value}
                {mark.dup ? <em className={styles.dupTag}>重复</em> : null}
              </span>
            ))}
          </div>
          <p className={shell.hint}>
            标「重复」的是第二次及以后出现的那些；集合只保留每个值第一次出现的一个，
            {PY_SET_LIST.length} 个元素压成 {PY_SET_DEDUP.length} 个。
          </p>
        </div>

        <div className={styles.actions}>
          <button type="button" className={styles.ghost} onClick={() => setPicked(null)}>
            清空选择
          </button>
          <span className={styles.count}>
            a {PY_SET_A.length} 个 · b {PY_SET_B.length} 个
          </span>
        </div>
      </div>
    </div>
  );
}
