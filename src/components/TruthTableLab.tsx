import React, { useState } from 'react';
import shell from './lab/lab.module.css';
import styles from './TruthTableLab.module.css';
import TeX from './TeX';

type BinOp = {
  key: string;
  tex: string;
  name: string;
  f: (p: boolean, q: boolean) => boolean;
};

/** 五个二元联结词 + 否定；顺序与真值表的列一致。 */
const OPS: BinOp[] = [
  { key: 'not', tex: '\\lnot p', name: '否定', f: (p) => !p },
  { key: 'and', tex: 'p \\land q', name: '合取', f: (p, q) => p && q },
  { key: 'or', tex: 'p \\lor q', name: '析取', f: (p, q) => p || q },
  { key: 'xor', tex: 'p \\oplus q', name: '异或', f: (p, q) => p !== q },
  { key: 'imp', tex: 'p \\to q', name: '蕴含', f: (p, q) => !p || q },
  { key: 'bic', tex: 'p \\leftrightarrow q', name: '双条件', f: (p, q) => p === q },
];

const ROWS: Array<[boolean, boolean]> = [
  [true, true],
  [true, false],
  [false, true],
  [false, false],
];

/** 用「如果今天是周六，学生们就放假」解释蕴含当前这一格。 */
function implyStory(p: boolean, q: boolean): string {
  if (p && q) return '是周六，学校确实放假了——话没说错，为真。';
  if (p && !q) return '是周六，学校却在上课（补课或调休）——唯一反例，为假。';
  if (!p && q) return '不是周六，学校也放假（寒暑假、国庆）——不构成反驳，仍为真。';
  return '不是周六，学校正常上课——和这句话无关，仍为真。';
}

export default function TruthTableLab() {
  const [p, setP] = useState(true);
  const [q, setQ] = useState(false);

  return (
    <div className={`${shell.lab} ${styles.truth}`}>
      <div className={shell.head}>
        <div className={shell.kicker}>LAB · 命题逻辑</div>
        <h3 className={shell.title}>联结词实验台</h3>
        <p className={shell.subtitle}>
          先定下 <TeX tex="p" /> 和 <TeX tex="q" /> 的真假，再看六个联结词各自算出什么。
          下面的真值表会同步高亮当前这一行。
        </p>
      </div>

      <div className={shell.body}>
        <div className={styles.toggleRow} role="group" aria-label="设置 p 与 q 的真值">
          <div className={styles.toggleGroup}>
            <span className={styles.toggleLabel}>
              <TeX tex="p" />
            </span>
            <button
              type="button"
              aria-pressed={p}
              className={`${styles.toggle} ${p ? styles.toggleOn : styles.toggleOff}`}
              onClick={() => setP(true)}
            >
              真 T
            </button>
            <button
              type="button"
              aria-pressed={!p}
              className={`${styles.toggle} ${!p ? styles.toggleOn : styles.toggleOff}`}
              onClick={() => setP(false)}
            >
              假 F
            </button>
          </div>

          <div className={styles.toggleGroup}>
            <span className={styles.toggleLabel}>
              <TeX tex="q" />
            </span>
            <button
              type="button"
              aria-pressed={q}
              className={`${styles.toggle} ${q ? styles.toggleOn : styles.toggleOff}`}
              onClick={() => setQ(true)}
            >
              真 T
            </button>
            <button
              type="button"
              aria-pressed={!q}
              className={`${styles.toggle} ${!q ? styles.toggleOn : styles.toggleOff}`}
              onClick={() => setQ(false)}
            >
              假 F
            </button>
          </div>
        </div>

        <div className={styles.cards}>
          {OPS.map((op) => {
            const value = op.f(p, q);
            return (
              <div
                key={op.key}
                className={`${styles.card} ${value ? styles.cardTrue : styles.cardFalse}`}
              >
                <div className={styles.cardName}>{op.name}</div>
                <div className={styles.cardTex}>
                  <TeX tex={op.tex} />
                </div>
                <div className={styles.cardVal}>{value ? '真' : '假'}</div>
              </div>
            );
          })}
        </div>

        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <caption className={styles.caption}>六个联结词的完整真值表（当前行高亮）</caption>
            <thead>
              <tr>
                <th scope="col">
                  <TeX tex="p" />
                </th>
                <th scope="col">
                  <TeX tex="q" />
                </th>
                {OPS.map((op) => (
                  <th key={op.key} scope="col">
                    <TeX tex={op.tex} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROWS.map(([rp, rq]) => {
                const active = rp === p && rq === q;
                return (
                  <tr key={`${rp}-${rq}`} className={active ? styles.rowActive : undefined}>
                    <th scope="row" className={rp ? styles.cellTrue : styles.cellFalse}>
                      {rp ? '真' : '假'}
                    </th>
                    <th scope="row" className={rq ? styles.cellTrue : styles.cellFalse}>
                      {rq ? '真' : '假'}
                    </th>
                    {OPS.map((op) => {
                      const v = op.f(rp, rq);
                      return (
                        <td key={op.key} className={v ? styles.cellTrue : styles.cellFalse}>
                          {v ? '真' : '假'}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className={styles.tableHint}>← 左右滑动查看完整真值表 →</p>

        <div className={styles.story}>
          <div className={styles.storyHead}>
            把 <TeX tex="p \to q" /> 读成「如果今天是周六（<TeX tex="p" />），学生们就放假（<TeX tex="q" />）」
          </div>
          <p className={styles.storyText}>
            现在 <TeX tex="p" /> 是<strong>{p ? '真' : '假'}</strong>、<TeX tex="q" /> 是
            <strong>{q ? '真' : '假'}</strong>：{implyStory(p, q)}
          </p>
        </div>

        <p className={styles.hint}>
          试试看：先把 <TeX tex="p" /> 设为真、<TeX tex="q" /> 设为假，只有「蕴含」会变成假；
          再让 <TeX tex="p" /> 为假，蕴含又会回到真。
        </p>
      </div>
    </div>
  );
}
