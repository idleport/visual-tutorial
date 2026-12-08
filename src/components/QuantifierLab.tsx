import React, { useState } from 'react';
import shell from './lab/lab.module.css';
import styles from './QuantifierLab.module.css';
import TeX from './TeX';
import {
  DOMAIN,
  PREDICATES,
  holdsForAll,
  holdsForSome,
  satisfying,
  falsifying,
} from './figuresData';

/**
 * 1.4 量词实验台。
 * 选一个谓词，看它在论域 U = {1..6} 上哪些元素满足，
 * 并由「反例 / 见证」实时算出 ∀x P(x) 与 ∃x P(x) 的真值。
 */
export default function QuantifierLab() {
  const [key, setKey] = useState(PREDICATES[0].key);
  const pred = PREDICATES.find((p) => p.key === key) ?? PREDICATES[0];

  const yes = satisfying(pred);
  const no = falsifying(pred);
  const all = holdsForAll(pred);
  const some = holdsForSome(pred);

  return (
    <div className={`${shell.lab} ${styles.lab}`}>
      <div className={shell.head}>
        <div className={shell.kicker}>LAB · 谓词与量词</div>
        <h3 className={shell.title}>量词实验台</h3>
        <p className={shell.subtitle}>
          论域固定为 <TeX tex="U=\{1,2,3,4,5,6\}" />。换一个谓词，看论域里谁满足它，
          再看 <TeX tex="\forall x\,P(x)" /> 与 <TeX tex="\exists x\,P(x)" /> 各自是真是假。
        </p>
      </div>

      <div className={shell.body}>
        <div className={shell.pillRow} role="group" aria-label="选择谓词">
          {PREDICATES.map((p) => (
            <button
              key={p.key}
              type="button"
              className={`${shell.pill} ${p.key === key ? shell.pillActive : ''}`}
              onClick={() => setKey(p.key)}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className={styles.predBar}>
          当前谓词：<strong>P(x)：{pred.label}</strong>
        </div>

        <div className={styles.domainRow}>
          {DOMAIN.map((x) => {
            const on = pred.f(x);
            return (
              <div key={x} className={`${styles.tile} ${on ? styles.tileOn : styles.tileOff}`}>
                <div className={styles.tileNum}>{x}</div>
                <div className={styles.tileVal}>{on ? 'T' : 'F'}</div>
              </div>
            );
          })}
        </div>
        <p className={styles.axisHint}>← 论域里的六个元素，T 表示满足 P(x) →</p>

        <div className={styles.verdicts}>
          <div className={`${styles.verdict} ${all ? styles.verdictOk : styles.verdictBad}`}>
            <div className={styles.verdictTitle}>
              <TeX tex="\forall x\,P(x)" />
            </div>
            <div className={styles.verdictValue}>{all ? '真' : '假'}</div>
            <p className={styles.verdictNote}>
              {all
                ? '六个元素全满足 —— 要证真，得逐个都不漏。'
                : `${no.join('、')} 不满足 —— 一个反例就否证了整句。`}
            </p>
          </div>

          <div className={`${styles.verdict} ${some ? styles.verdictOk : styles.verdictBad}`}>
            <div className={styles.verdictTitle}>
              <TeX tex="\exists x\,P(x)" />
            </div>
            <div className={styles.verdictValue}>{some ? '真' : '假'}</div>
            <p className={styles.verdictNote}>
              {some
                ? `${yes.join('、')} 满足 —— 一个见证就证明了整句。`
                : '六个元素都不满足 —— 得逐个跑完才能说它假。'}
            </p>
          </div>
        </div>

        <div className={styles.dual}>
          <span className={styles.dualTag}>对偶</span>
          <span>
            <TeX tex="\lnot\forall x\,P(x)" /> 与 <TeX tex="\exists x\,\lnot P(x)" /> 必须同真同假：
            当前前者为<strong>{all ? '假' : '真'}</strong>，后者也为
            <strong>{no.length > 0 ? '真' : '假'}</strong>
            {no.length > 0 ? `（见证是 ${no.join('、')}）` : '（找不到不满足的元素）'}。
          </span>
        </div>

        <p className={styles.hint}>
          把谓词换成「x &gt; 0」，六个元素全满足，<TeX tex="\forall" /> 才第一次为真；
          换成「x &gt; 6」，一个都不满足，<TeX tex="\exists" /> 才第一次为假。
          这正是全称句最难证、存在句最难否的原因。
        </p>
      </div>
    </div>
  );
}
