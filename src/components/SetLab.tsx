import React, {useState} from 'react';
import shell from './lab/lab.module.css';
import styles from './SetLab.module.css';
import {summarizeSet, subsetLabel} from './figuresData';

/**
 * 离散数学 2.1 子集与幂集台。
 *
 * 点选元素组成 A、B，右侧三个读数一起变：
 *   |P(A)| = 2^|A|（逐项列出，可以数）、A ⊆ B（含见证元素）、|A×B| = |A|·|B|。
 * 目的是让「幂集有 2^n 个」「子集漏一个就不成立」这两句话有可数的对象。
 */
const UNIVERSE = ['a', 'b', 'c', 'd'];

export default function SetLab() {
  const [a, setA] = useState<string[]>(['a', 'b']);
  const [b, setB] = useState<string[]>(['a', 'b', 'c']);

  const summary = summarizeSet(a, b);

  const toggle = (which: 'a' | 'b', value: string) => {
    const current = which === 'a' ? a : b;
    const next = current.includes(value)
      ? current.filter((v) => v !== value)
      : UNIVERSE.filter((v) => current.includes(v) || v === value);
    if (which === 'a') setA(next);
    else setB(next);
  };

  const row = (which: 'a' | 'b', label: string, set: readonly string[]) => (
    <div className={styles.setRow} key={which}>
      <span className={styles.setName}>{label}</span>
      <div className={styles.chips} role="group" aria-label={`选择集合 ${label} 的元素`}>
        {UNIVERSE.map((v) => {
          const on = set.includes(v);
          return (
            <button
              key={`${which}-${v}`}
              type="button"
              aria-pressed={on}
              className={`${styles.chip} ${on ? styles.chipOn : ''}`}
              onClick={() => toggle(which, v)}
            >
              {v}
            </button>
          );
        })}
      </div>
      <code className={styles.setValue}>
        {label} = {subsetLabel(set)}
      </code>
    </div>
  );

  return (
    <div className={`${shell.lab} ${styles.lab}`}>
      <div className={shell.head}>
        <div className={shell.kicker}>LAB · 集合</div>
        <h3 className={shell.title}>子集与幂集台</h3>
        <p className={shell.subtitle}>
          点元素改集合，三个读数一起变：<strong>幂集列得出来</strong>、
          <strong>包含关系有见证</strong>、<strong>笛卡尔积数得清</strong>。
        </p>
      </div>

      <div className={shell.body}>
        <div className={styles.sets}>
          {row('a', 'A', a)}
          {row('b', 'B', b)}
        </div>

        <div className={styles.cards}>
          <section className={styles.card}>
            <h4 className={styles.cardTitle}>幂集 P(A)</h4>
            <div className={styles.formula}>
              |P(A)| = 2<sup className={styles.exp}>{summary.size}</sup> = {summary.powerExpected}
              <span className={styles.check}>
                {summary.powerCount === summary.powerExpected ? '✓ 与枚举一致' : '✗ 不一致'}
              </span>
            </div>
            <div className={styles.powerRows}>
              {summary.powerRows.map((r) => (
                <div key={r.size} className={styles.powerRow}>
                  <span className={styles.powerSize}>{r.size} 个元素</span>
                  <span className={styles.powerChips}>
                    {r.subsets.length === 0 ? (
                      <span className={styles.none}>—</span>
                    ) : (
                      r.subsets.map((s) => (
                        <code key={subsetLabel(s)} className={styles.miniChip}>
                          {subsetLabel(s)}
                        </code>
                      ))
                    )}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className={styles.card}>
            <h4 className={styles.cardTitle}>A ⊆ B 成立吗</h4>
            <div className={summary.subset.holds ? styles.holdYes : styles.holdNo}>
              {summary.subset.holds
                ? '成立：A 的每个元素都在 B 里'
                : `不成立：${summary.subset.witness.join('、')} 在 A 里，却不在 B 里`}
            </div>
            <p className={styles.cardNote}>
              判定标准只有一个：A 里有没有元素漏在 B 外面。漏一个，整条就不成立——这就是「反例」。
            </p>

            <h4 className={styles.cardTitle}>笛卡尔积 A × B</h4>
            <div className={styles.formula}>
              |A × B| = {summary.size} · {b.length} = {summary.cartesianCount}
            </div>
            <div className={styles.pairs}>
              {summary.cartesianCount === 0 ? (
                <span className={styles.none}>A 或 B 为空集时，A × B = ∅</span>
              ) : (
                summary.cartesian.map(([x, y]) => (
                  <code key={`${x}${y}`} className={styles.miniChip}>
                    ({x}, {y})
                  </code>
                ))
              )}
            </div>
          </section>
        </div>

        <p className={shell.hint}>
          提示：把 A 清空，幂集只剩 ∅ 一个元素——空集也有幂集，{'{∅}'}；
          把 B 改成 A 的真子集，看「不成立」里报出哪个见证元素。
        </p>
      </div>
    </div>
  );
}
