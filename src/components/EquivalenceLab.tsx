import React, { useMemo, useState } from 'react';
import shell from './lab/lab.module.css';
import styles from './EquivalenceLab.module.css';

type Assign = Record<string, boolean>;

type Pair = {
  key: string;
  label: string;
  left: string;
  right: string;
  vars: string[];
  leftF: (a: Assign) => boolean;
  rightF: (a: Assign) => boolean;
  note: string;
};

const PAIRS: Pair[] = [
  {
    key: 'dm1',
    label: '德摩根 · 合取',
    left: '¬(p ∧ q)',
    right: '¬p ∨ ¬q',
    vars: ['p', 'q'],
    leftF: (a) => !(a.p && a.q),
    rightF: (a) => !a.p || !a.q,
    note: '两个式子逐行相同：把它们各自的真值列摆在一起完全重合，所以等价。',
  },
  {
    key: 'dm2',
    label: '德摩根 · 析取',
    left: '¬(p ∨ q)',
    right: '¬p ∧ ¬q',
    vars: ['p', 'q'],
    leftF: (a) => !(a.p || a.q),
    rightF: (a) => !a.p && !a.q,
    note: '注意「或」被否定后会变成「且」——括号里换了联结词，这是最常见的手滑点。',
  },
  {
    key: 'imp',
    label: '蕴含改写',
    left: 'p → q',
    right: '¬p ∨ q',
    vars: ['p', 'q'],
    leftF: (a) => !a.p || a.q,
    rightF: (a) => !a.p || a.q,
    note: '这条是把蕴含翻译成「非、或」的桥：后面化简几乎每次都要用。',
  },
  {
    key: 'converse',
    label: '逆命题（不等价）',
    left: 'p → q',
    right: 'q → p',
    vars: ['p', 'q'],
    leftF: (a) => !a.p || a.q,
    rightF: (a) => !a.q || a.p,
    note: '这一组是不等价的示范：只要有一行不同，就足以否定「永远相等」。',
  },
  {
    key: 'bic',
    label: '双条件拆解',
    left: 'p ↔ q',
    right: '(p → q) ∧ (q → p)',
    vars: ['p', 'q'],
    leftF: (a) => a.p === a.q,
    rightF: (a) => ((!a.p || a.q) && (!a.q || a.p)),
    note: '「当且仅当」就是把两个方向的蕴含同时要求成立。',
  },
  {
    key: 'xor',
    label: '异或与双条件',
    left: 'p ⊕ q',
    right: '¬(p ↔ q)',
    vars: ['p', 'q'],
    leftF: (a) => a.p !== a.q,
    rightF: (a) => a.p !== a.q,
    note: '异或就是「不相等」：双条件取反正好描述它。',
  },
  {
    key: 'dist',
    label: '分配律（三变量）',
    left: 'p ∧ (q ∨ r)',
    right: '(p ∧ q) ∨ (p ∧ r)',
    vars: ['p', 'q', 'r'],
    leftF: (a) => a.p && (a.q || a.r),
    rightF: (a) => (a.p && a.q) || (a.p && a.r),
    note: '八行全部相同。分配律和乘法分配律形状一致，但这里两种运算都要成立。',
  },
  {
    key: 'negimp',
    label: '否定蕴含',
    left: '¬(p → q)',
    right: 'p ∧ ¬q',
    vars: ['p', 'q'],
    leftF: (a) => !(!a.p || a.q),
    rightF: (a) => a.p && !a.q,
    note: '「如果 p 就 q」不成立，意思正是「p 成立但 q 不成立」——注意不是 p → ¬q。',
  },
];

function assignments(vars: string[]): Assign[] {
  const n = vars.length;
  const total = 1 << n;
  const rows: Assign[] = [];
  for (let i = 0; i < total; i += 1) {
    const a: Assign = {};
    vars.forEach((v, j) => {
      // 第一个变量变化最慢，和教科书真值表的顺序一致
      a[v] = ((i >> (n - 1 - j)) & 1) === 0;
    });
    rows.push(a);
  }
  return rows;
}

export default function EquivalenceLab() {
  const [key, setKey] = useState(PAIRS[0].key);
  const pair = PAIRS.find((p) => p.key === key) ?? PAIRS[0];

  const rows = useMemo(() => {
    return assignments(pair.vars).map((a, i) => {
      const l = pair.leftF(a);
      const r = pair.rightF(a);
      return { index: i, a, l, r, same: l === r };
    });
  }, [pair]);

  const diffs = rows.filter((r) => !r.same);
  const equivalent = diffs.length === 0;

  return (
    <div className={`${shell.lab} ${styles.lab}`}>
      <div className={shell.head}>
        <div className={shell.kicker}>LAB · 等价式</div>
        <h3 className={shell.title}>等价判定台</h3>
        <p className={shell.subtitle}>
          选一组公式，看两张真值列逐行对比。只要有一行不同，它们就不是等价的。
        </p>
      </div>

      <div className={shell.body}>
        <div className={shell.pillRow} role="group" aria-label="选择公式对">
          {PAIRS.map((item) => (
            <button
              key={item.key}
              type="button"
              className={`${shell.pill} ${item.key === key ? shell.pillActive : ''}`}
              onClick={() => setKey(item.key)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className={styles.formulas}>
          <div className={styles.formulaCard}>
            <div className={styles.cardTag}>左式</div>
            <div className={styles.formulaText}>{pair.left}</div>
          </div>
          <div className={equivalent ? styles.eqMark : styles.neqMark}>{equivalent ? '≡' : '≢'}</div>
          <div className={styles.formulaCard}>
            <div className={styles.cardTag}>右式</div>
            <div className={styles.formulaText}>{pair.right}</div>
          </div>
        </div>

        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <caption className={styles.caption}>
              逐行对比：以判定列为准，全部「同」才算等价
            </caption>
            <thead>
              <tr>
                <th scope="col">#</th>
                {pair.vars.map((v) => (
                  <th key={v} scope="col">
                    {v}
                  </th>
                ))}
                <th scope="col">左式</th>
                <th scope="col">右式</th>
                <th scope="col">判定</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.index} className={row.same ? undefined : styles.rowDiff}>
                  <th scope="row" className={styles.idx}>
                    {row.index + 1}
                  </th>
                  {pair.vars.map((v) => (
                    <td key={v}>{row.a[v] ? '真' : '假'}</td>
                  ))}
                  <td className={styles.val}>{row.l ? '真' : '假'}</td>
                  <td className={styles.val}>{row.r ? '真' : '假'}</td>
                  <td className={row.same ? styles.same : styles.diff}>{row.same ? '同' : '不同'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={styles.tableHint}>← 表格较宽，可左右滑动 →</p>

        <div className={equivalent ? styles.verdictOk : styles.verdictBad}>
          {equivalent ? (
            <>
              <strong>等价。</strong>
              {rows.length} 行取值全部相同——这两条式子在<strong>任何</strong>赋值下真值都一样，
              所以可以互相替换。
            </>
          ) : (
            <>
              <strong>不等价。</strong>
              第 {diffs.map((d) => d.index + 1).join('、')} 行就已经不同了：同一组取值下左边与右边真值相反，
              所以不能说它们永远相等。
            </>
          )}
        </div>

        <p className={styles.note}>{pair.note}</p>
      </div>
    </div>
  );
}
