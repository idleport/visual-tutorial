import React, { useMemo, useState } from 'react';
import shell from './lab/lab.module.css';
import styles from './NestedQuantifierLab.module.css';
import TeX from './TeX';
import { NESTED_SAMPLES, quantify } from './figuresData';

type Matrix = boolean[][];

const fromSample = (n: number): Matrix => NESTED_SAMPLES[n].rows.map((row) => [...row]);

const sameMatrix = (a: Matrix, b: readonly (readonly boolean[])[]): boolean =>
  a.length === b.length && a.every((row, i) => row.every((v, j) => v === b[i][j]));

/**
 * 1.5 嵌套量词实验台。
 * 4×4 的格子就是 P(x, y)：行是第一个量词的 x，列是第二个量词的 y。
 * 点格子改真假，下面五个量词判定即时重算——
 * 重点看「每行都有真」与「有一整列全真」什么时候会分道扬镳。
 */
export default function NestedQuantifierLab() {
  const [idx, setIdx] = useState(0);
  const [rows, setRows] = useState<Matrix>(() => fromSample(0));

  const v = useMemo(() => quantify(rows), [rows]);
  const sample = NESTED_SAMPLES[idx];
  const isPreset = sameMatrix(rows, sample.rows);

  const toggle = (i: number, j: number) => {
    setRows((prev) =>
      prev.map((row, ri) => (ri === i ? row.map((cell, cj) => (cj === j ? !cell : cell)) : row)),
    );
  };

  const items = [
    { key: 'aa', label: '∀x∀y P(x, y)', note: '全矩阵都真', val: v.forAllForAll },
    { key: 'ae', label: '∀x∃y P(x, y)', note: '每一行都至少有一个真', val: v.forAllExists },
    { key: 'ea', label: '∃x∀y P(x, y)', note: '存在一整行全真', val: v.existsRowForAll },
    { key: 'ce', label: '∃y∀x P(x, y)', note: '存在一整列全真', val: v.existsColForAll },
    { key: 'ee', label: '∃x∃y P(x, y)', note: '至少有一格真', val: v.existsExists },
  ];

  return (
    <div className={`${shell.lab} ${styles.lab}`}>
      <div className={shell.head}>
        <div className={shell.kicker}>LAB · 嵌套量词</div>
        <h3 className={shell.title}>量词顺序实验台</h3>
        <p className={shell.subtitle}>
          格子 <TeX tex="P(x,y)" /> 的真假由你点。行是 <TeX tex="x" />、列是 <TeX tex="y" />，
          下面五个判定会即时重算——盯着「每行都有真」和「有整列全真」这两条看。
        </p>
      </div>

      <div className={shell.body}>
        <div className={shell.pillRow} role="group" aria-label="选择预置矩阵">
          {NESTED_SAMPLES.map((s, i) => (
            <button
              key={s.key}
              type="button"
              className={`${shell.pill} ${i === idx ? shell.pillActive : ''}`}
              onClick={() => {
                setIdx(i);
                setRows(fromSample(i));
              }}
            >
              {`样本 ${'ABC'[i]}`}
            </button>
          ))}
        </div>

        <div className={styles.board}>
          <div className={styles.matrix}>
            <span className={styles.corner}>x ╲ y</span>
            {[0, 1, 2, 3].map((j) => (
              <span key={`ch-${j}`} className={styles.colHead}>
                {j + 1}
              </span>
            ))}
            {rows.map((row, i) => (
              <React.Fragment key={`r-${i}`}>
                <span className={styles.rowHead}>{i + 1}</span>
                {row.map((cell, j) => (
                  <button
                    key={`c-${i}-${j}`}
                    type="button"
                    aria-label={`P(${i + 1}, ${j + 1}) = ${cell ? '真' : '假'}`}
                    aria-pressed={cell}
                    className={`${styles.cell} ${cell ? styles.cellTrue : styles.cellFalse}`}
                    onClick={() => toggle(i, j)}
                  >
                    {cell ? 'T' : 'F'}
                  </button>
                ))}
              </React.Fragment>
            ))}
          </div>

          <div className={styles.legend}>
            <p className={styles.legendHead}>当前矩阵</p>
            <p className={styles.legendName}>{isPreset ? sample.title : '你改出来的自定义矩阵'}</p>
            <p className={styles.legendNote}>{isPreset ? sample.caption : '点格子继续改，判定会跟着变。'}</p>
          </div>
        </div>

        <p className={styles.tapHint}>点任意格子切换 T / F</p>

        <div className={styles.verdicts}>
          {items.map((it) => (
            <div key={it.key} className={`${styles.verdictRow} ${it.val ? styles.ok : styles.bad}`}>
              <span className={styles.verdictLabel}>{it.label}</span>
              <span className={styles.verdictNote}>{it.note}</span>
              <span className={styles.verdictVal}>{it.val ? '真' : '假'}</span>
            </div>
          ))}
        </div>

        <div className={`${styles.check} ${v.forAllExists && !v.existsColForAll ? styles.checkWarn : styles.checkOk}`}>
          {v.existsColForAll ? (
            <>
              <strong>有整列全真 → 每行必然都有真。</strong>
              同一个 y 对所有 x 都成立，那么随便挑一个 x，它也能用这个 y。
              所以 <TeX tex="\exists y\forall x \Rightarrow \forall x\exists y" /> 恒成立。
            </>
          ) : v.forAllExists ? (
            <>
              <strong>现在正好卡在「顺序不能换」的缝里。</strong>
              每行都有自己的真，却没有任何一列是整列全真——
              <TeX tex="\forall x\exists y" /> 真，而 <TeX tex="\exists y\forall x" /> 假。
              换顺序，句子强度就变了。
            </>
          ) : v.existsRowForAll ? (
            <>
              <strong>有一整行全真。</strong>
              那个 x 对所有 y 都满足 P，于是它一个人就能当每一列的见证——
              不过这一支还不足以推出「有整列全真」，看格子怎么摆。
            </>
          ) : (
            <>
              <strong>还没出现「某一行全真」。</strong>
              先把某一行整行点亮，<TeX tex="\exists x\forall y" /> 才会变成真。
            </>
          )}
        </div>

        <p className={styles.hint}>
          想看到两种顺序分家：点「样本 A」，它就是 <TeX tex="\forall x\exists y" /> 真、{' '}
          <TeX tex="\exists y\forall x" /> 假的最小例子。再把第一列全部点亮，两条就同时真了。
        </p>
      </div>
    </div>
  );
}
