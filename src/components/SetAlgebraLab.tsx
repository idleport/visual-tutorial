import React, {useState} from 'react';
import shell from './lab/lab.module.css';
import styles from './SetAlgebraLab.module.css';
import {
  IDENTITIES,
  SET_UNIVERSE,
  evaluate,
  show,
  type Triple,
} from './lab/setAlgebra';

/**
 * 离散数学 2.2「集合运算与恒等式」实验台。
 *
 * 在全集 {1..6} 上点出 A、B、C，选一条恒等式，左右两边各算一遍：
 * 相等就给绿勾，不相等就指出差在哪几个元素上。
 * 最后一条「差集交换律」是故意留的反例——让「不是所有运算都能交换」看得见。
 */
const START_A = ['1', '2', '3'];
const START_B = ['3', '4'];
const START_C = ['2', '5'];

function Chips({
  label,
  value,
  onToggle,
}: {
  label: string;
  value: string[];
  onToggle: (element: string) => void;
}) {
  return (
    <div className={styles.row}>
      <span className={styles.rowName}>{label}</span>
      <div className={styles.chips} role="group" aria-label={`选择集合 ${label} 的元素`}>
        {SET_UNIVERSE.map((v) => {
          const on = value.includes(v);
          return (
            <button
              key={`${label}-${v}`}
              type="button"
              aria-pressed={on}
              className={`${styles.chip} ${on ? styles.chipOn : ''}`}
              onClick={() => onToggle(v)}
            >
              {v}
            </button>
          );
        })}
      </div>
      <code className={styles.rowValue}>{show(value)}</code>
    </div>
  );
}

export default function SetAlgebraLab() {
  const [a, setA] = useState<string[]>(START_A);
  const [b, setB] = useState<string[]>(START_B);
  const [c, setC] = useState<string[]>(START_C);
  const [picked, setPicked] = useState(IDENTITIES[0].id);

  const identity = IDENTITIES.find((item) => item.id === picked) ?? IDENTITIES[0];
  const triple: Triple = {A: a, B: b, C: c, U: [...SET_UNIVERSE]};
  const verdict = evaluate(identity, triple);

  const toggle = (
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    value: string,
  ) => {
    setter((current) =>
      current.includes(value)
        ? current.filter((v) => v !== value)
        : [...current, value],
    );
  };

  return (
    <section className={shell.lab} aria-label="集合运算实验台">
      <header className={shell.head}>
        <div className={shell.kicker}>INTERACTIVE · 离散数学</div>
        <h2 className={shell.title}>集合运算实验台</h2>
        <p className={shell.subtitle}>
          全集是 (1)–(6)。点任意元素把它放进或拿出 A、B、C，再挑一条恒等式，
          看左右两边算出来是不是同一堆数。
        </p>
      </header>

      <div className={shell.body}>
        <div className={styles.pills} role="group" aria-label="选择恒等式">
          {IDENTITIES.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={item.id === identity.id}
              className={`${styles.pill} ${item.id === identity.id ? styles.pillOn : ''}`}
              onClick={() => setPicked(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className={styles.sets}>
          <Chips label="A" value={a} onToggle={(v) => toggle(setA, v)} />
          <Chips label="B" value={b} onToggle={(v) => toggle(setB, v)} />
          <Chips label="C" value={c} onToggle={(v) => toggle(setC, v)} />
        </div>

        <div className={styles.equation}>
          <div className={styles.side}>
            <div className={styles.sideLabel}>左边</div>
            <div className={styles.sideExpr}>{identity.left}</div>
            <div className={styles.sideValue}>{show(verdict.left, triple.U)}</div>
          </div>
          <div
            className={`${styles.equals} ${verdict.equal ? styles.equalsOk : styles.equalsBad}`}
            aria-hidden="true"
          >
            {verdict.equal ? '=' : '≠'}
          </div>
          <div className={styles.side}>
            <div className={styles.sideLabel}>右边</div>
            <div className={styles.sideExpr}>{identity.right}</div>
            <div className={styles.sideValue}>{show(verdict.right, triple.U)}</div>
          </div>
        </div>

        <p className={`${styles.verdict} ${verdict.equal ? styles.ok : styles.bad}`}>
          {verdict.equal
            ? '两边完全一样——这条定律在你选的这组集合上成立。'
            : `两边不一样：${verdict.leftOnly.length > 0 ? `左边多了 ${show(verdict.leftOnly, triple.U)}` : ''}${
                verdict.leftOnly.length > 0 && verdict.rightOnly.length > 0 ? '，' : ''
              }${verdict.rightOnly.length > 0 ? `右边多了 ${show(verdict.rightOnly, triple.U)}` : ''}。`}
        </p>

        <p className={shell.note}>
          {identity.note}
          {identity.holds ? null : (
            <strong> 注意：这一条本来就不成立，实验台故意把它放进来当对照。</strong>
          )}
        </p>
      </div>
    </section>
  );
}
