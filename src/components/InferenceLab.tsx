import React, { useMemo, useState } from 'react';
import shell from './lab/lab.module.css';
import styles from './InferenceLab.module.css';
import TeX from './TeX';
import { INFERENCE_RULES, allAssignments, counterexamples } from './figuresData';

/**
 * 1.6 推理规则实验台。
 *
 * 选一条规则、给变量赋值，看「前提是否全真、结论是否也真」，
 * 并在真值表里直接把反例行标出来——有效性不再是背下来的结论，
 * 而是可以一行一行看出来的东西。
 */
export default function InferenceLab() {
  const [key, setKey] = useState(INFERENCE_RULES[0].key);
  const rule = INFERENCE_RULES.find((r) => r.key === key) ?? INFERENCE_RULES[0];

  // 每条规则的变量集不同，切换规则时重置成「全真」
  const [envState, setEnv] = useState<Record<string, boolean>>({});
  const env = useMemo(() => {
    const next: Record<string, boolean> = {};
    for (const v of rule.vars) next[v] = envState[v] ?? true;
    return next;
  }, [rule, envState]);

  const premises = rule.premiseFns.map((f) => f(env));
  const conclusion = rule.conclusionFn(env);
  const allPremises = premises.every(Boolean);
  const isCounterexample = allPremises && !conclusion;

  const rows = allAssignments(rule.vars).map((values) => {
    const rowEnv: Record<string, boolean> = {};
    rule.vars.forEach((v, i) => {
      rowEnv[v] = values[i];
    });
    const ps = rule.premiseFns.map((f) => f(rowEnv));
    return {
      values,
      premises: ps,
      conclusion: rule.conclusionFn(rowEnv),
      isCe: ps.every(Boolean) && !rule.conclusionFn(rowEnv),
    };
  });

  const bad = counterexamples(rule);

  return (
    <div className={`${shell.lab} ${styles.lab}`}>
      <div className={shell.head}>
        <div className={shell.kicker}>LAB · 推理规则</div>
        <h3 className={shell.title}>有效性判定台</h3>
        <p className={shell.subtitle}>
          有效性说的是「<strong>前提全真时结论能不能也假</strong>」。
          选一条规则、拨动变量，看这一行是不是反例。
        </p>
      </div>

      <div className={shell.body}>
        <div className={shell.pillRow} role="group" aria-label="选择推理规则">
          {INFERENCE_RULES.map((r) => (
            <button
              key={r.key}
              type="button"
              className={`${shell.pill} ${r.key === key ? shell.pillActive : ''}`}
              onClick={() => setKey(r.key)}
            >
              {r.name.replace('（谬误）', '')}
              {r.valid ? '' : ' ⚠'}
            </button>
          ))}
        </div>

        <div className={styles.toggleRow} role="group" aria-label="设置变量真值">
          {rule.vars.map((v) => (
            <div key={v} className={styles.toggleGroup}>
              <span className={styles.toggleLabel}>{v}</span>
              <button
                type="button"
                aria-pressed={env[v]}
                className={`${styles.toggle} ${env[v] ? styles.on : styles.off}`}
                onClick={() => setEnv((s) => ({ ...s, [v]: true }))}
              >
                真
              </button>
              <button
                type="button"
                aria-pressed={!env[v]}
                className={`${styles.toggle} ${!env[v] ? styles.on : styles.off}`}
                onClick={() => setEnv((s) => ({ ...s, [v]: false }))}
              >
                假
              </button>
            </div>
          ))}
        </div>

        <div className={styles.lineGrid}>
          {rule.premises.map((p, i) => (
            <div
              key={`p-${i}`}
              className={`${styles.lineCard} ${premises[i] ? styles.lineTrue : styles.lineFalse}`}
            >
              <div className={styles.lineTag}>前提 {i + 1}</div>
              <div className={styles.lineFormula}>{p}</div>
              <div className={styles.lineVal}>{premises[i] ? '真' : '假'}</div>
            </div>
          ))}
          <div className={styles.arrow}>⊢</div>
          <div
            className={`${styles.lineCard} ${conclusion ? styles.lineTrue : styles.lineFalse} ${
              isCounterexample ? styles.lineBad : ''
            }`}
          >
            <div className={styles.lineTag}>结论</div>
            <div className={styles.lineFormula}>{rule.conclusion}</div>
            <div className={styles.lineVal}>{conclusion ? '真' : '假'}</div>
          </div>
        </div>

        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <caption className={styles.caption}>
              全部赋值：反例行标红，当前行加框（{rows.length} 行）
            </caption>
            <thead>
              <tr>
                <th scope="col">#</th>
                {rule.vars.map((v) => (
                  <th key={v} scope="col">
                    {v}
                  </th>
                ))}
                {rule.premises.map((_, i) => (
                  <th key={`ph-${i}`} scope="col">
                    前{i + 1}
                  </th>
                ))}
                <th scope="col">结论</th>
                <th scope="col">反例？</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => {
                const active = rule.vars.every((v, j) => row.values[j] === env[v]);
                return (
                  <tr
                    key={`r-${i}`}
                    className={`${active ? styles.rowActive : ''} ${row.isCe ? styles.rowCe : ''}`}
                  >
                    <th scope="row" className={styles.idx}>
                      {i + 1}
                    </th>
                    {row.values.map((v, j) => (
                      <td key={`v-${j}`}>{v ? 'T' : 'F'}</td>
                    ))}
                    {row.premises.map((v, j) => (
                      <td key={`pv-${j}`} className={v ? styles.true : styles.false}>
                        {v ? 'T' : 'F'}
                      </td>
                    ))}
                    <td className={row.conclusion ? styles.true : styles.false}>
                      {row.conclusion ? 'T' : 'F'}
                    </td>
                    <td className={row.isCe ? styles.ce : styles.dash}>{row.isCe ? '是' : '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className={styles.tableHint}>← 表格较宽，可左右滑动 →</p>

        <div
          className={`${styles.verdict} ${
            rule.valid ? styles.verdictOk : styles.verdictBad
          }`}
        >
          {rule.valid ? (
            <>
              <strong>这是一条有效规则。</strong>
              {rows.length} 行赋值里，
              {bad.length === 0 ? '没有一行能让前提全真而结论为假' : '居然有反例（数据有误）'}。
              所以「前提全真 ⇒ 结论必然为真」。
            </>
          ) : (
            <>
              <strong>这是一条谬误。</strong>
              共 {bad.length} 行反例：比如 <TeX tex="p" /> 假、<TeX tex="q" /> 真时，
              两条前提都成立，结论却是假的——这种论证不能当证明用。
            </>
          )}
        </div>

        <p className={styles.note}>{rule.note}</p>

        <p className={shell.hint}>
          当前这一行：{allPremises ? '前提全真' : '有前提为假'}，
          结论{conclusion ? '真' : '假'}
          {isCounterexample ? ' —— 这就是反例。' : '。'}
          提示：把变量拨到「前提全真、结论为假」的组合，谬误会立刻现形。
        </p>
      </div>
    </div>
  );
}
