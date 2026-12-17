import React, {useState} from 'react';
import shell from './lab/lab.module.css';
import styles from './FunctionMapLab.module.css';
import {
  analyzeMapping,
  imageOf,
  preimageMap,
  countFunctions,
  type MapPair,
} from './lab/functionMap';

/**
 * 离散数学 2.3「函数与映射」实验台。
 *
 * A = {1,2,3}，B = {a,b,c}。点九宫格里的一格就画一条箭头 x→y，再点取消。
 * 实时读数是：是不是函数（一对一 / 漏定义都会报出来）、值域、像 f({1,3})、以及每个 b 的原像。
 */
const A = ['1', '2', '3'];
const B = ['a', 'b', 'c'];

const PRESETS: readonly {key: string; label: string; pairs: MapPair[]}[] = [
  {
    key: 'valid',
    label: '合法函数',
    pairs: [
      ['1', 'a'],
      ['2', 'b'],
      ['3', 'a'],
    ],
  },
  {
    key: 'multi',
    label: '一对多',
    pairs: [
      ['1', 'a'],
      ['1', 'b'],
      ['2', 'b'],
      ['3', 'c'],
    ],
  },
  {
    key: 'missing',
    label: '漏定义',
    pairs: [
      ['1', 'a'],
      ['2', 'b'],
    ],
  },
];

const hasPair = (pairs: readonly MapPair[], x: string, y: string) =>
  pairs.some(([a, b]) => a === x && b === y);

export default function FunctionMapLab() {
  const [pairs, setPairs] = useState<MapPair[]>(PRESETS[0].pairs.map((p) => [...p] as MapPair));

  const toggle = (x: string, y: string) => {
    setPairs((current) => {
      if (hasPair(current, x, y)) return current.filter(([a, b]) => !(a === x && b === y));
      return [...current, [x, y] as MapPair];
    });
  };

  const check = analyzeMapping(pairs, A, B);
  const pre = preimageMap(pairs, A, B);
  const imageS = imageOf(pairs, ['1', '3'], B);
  const total = countFunctions(A.length, B.length);

  const verdictText = check.isFunction
    ? '✓ 是函数 f: A → B'
    : `✗ 不是函数：${check.multi.length > 0 ? `${check.multi.join('、')} 有不止一个像` : ''}${
        check.multi.length > 0 && check.missing.length > 0 ? '；' : ''
      }${check.missing.length > 0 ? `${check.missing.join('、')} 没有像` : ''}`;

  return (
    <section className={`${shell.lab} ${styles.lab}`} aria-label="函数映射实验台">
      <header className={shell.head}>
        <div className={shell.kicker}>LAB · 函数</div>
        <h3 className={shell.title}>函数映射台</h3>
        <p className={shell.subtitle}>
          A = (1, 2, 3)，B = (a, b, c)。点格子画箭头 x→y，再点一次取消；看它够不够格当函数。
        </p>
      </header>

      <div className={shell.body}>
        <div className={shell.pillRow} role="group" aria-label="预设映射">
          {PRESETS.map((p) => (
            <button
              key={p.key}
              type="button"
              className={`${shell.pill} ${JSON.stringify(p.pairs) === JSON.stringify(pairs) ? shell.pillActive : ''}`}
              onClick={() => setPairs(p.pairs.map((pair) => [...pair] as MapPair))}
            >
              {p.label}
            </button>
          ))}
          <button
            type="button"
            className={shell.pill}
            onClick={() => setPairs([])}
          >
            清空
          </button>
        </div>

        <div className={styles.gridWrap}>
          <div className={styles.grid} role="group" aria-label="用九宫格定义映射：行是输入 x，列是像 y">
            <span className={styles.corner}>x＼y</span>
            {B.map((y) => (
              <span key={`col-${y}`} className={styles.colHead}>
                {y}
              </span>
            ))}
            {A.map((x) => (
              <React.Fragment key={`row-${x}`}>
                <span className={styles.rowHead}>{x}</span>
                {B.map((y) => {
                  const on = hasPair(pairs, x, y);
                  return (
                    <button
                      key={`${x}-${y}`}
                      type="button"
                      aria-pressed={on}
                      aria-label={`${x} 映到 ${y}`}
                      className={`${styles.cell} ${on ? styles.cellOn : ''}`}
                      onClick={() => toggle(x, y)}
                    >
                      {on ? '●' : '·'}
                    </button>
                  );
                })}
              </React.Fragment>
            ))}
          </div>

          <div className={styles.reads}>
            <p className={check.isFunction ? styles.verdictOk : styles.verdictBad}>{verdictText}</p>

            <div className={styles.readRow}>
              <span className={styles.readKey}>值域 f(A)</span>
              <code className={styles.readVal}>
                {check.range.length === 0 ? '∅' : `{${check.range.join(', ')}}`}
              </code>
            </div>
            <div className={styles.readRow}>
              <span className={styles.readKey}>像 f({'{'}1, 3{'}'})</span>
              <code className={styles.readVal}>
                {imageS.length === 0 ? '∅' : `{${imageS.join(', ')}}`}
              </code>
            </div>
            {B.map((y) => {
              const vals = pre.get(y) ?? [];
              return (
                <div className={styles.readRow} key={`pre-${y}`}>
                  <span className={styles.readKey}>原像 f⁻¹({'{'}{y}{'}'})</span>
                  <code className={styles.readVal}>
                    {vals.length === 0 ? '∅' : `{${vals.join(', ')}}`}
                  </code>
                </div>
              );
            })}

            <p className={styles.footNote}>
              A→B 的函数一共 |B|<sup>|A|</sup> = {B.length}
              <sup>{A.length}</sup> = {total} 个。随便点出来的九宫格，多数都不是函数。
            </p>
          </div>
        </div>

        <p className={shell.note}>
          把预设切到「一对多」：1 同时指向 a、b，就不是函数了；切到「漏定义」：3 没有像，也不是。
          函数只要求每个输入<strong>恰好一个</strong>像，多个输入共享一个像（比如预设「合法函数」里 1、3 都到 a）完全可以。
        </p>
      </div>
    </section>
  );
}
