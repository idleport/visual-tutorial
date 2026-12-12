import React from 'react';
// @ts-ignore
import styles from './PythonSetFigures.module.css';
import {
  PY_SET_LIST,
  PY_SET_DEDUP,
  PY_SET_COUNT,
  PY_SET_A,
  PY_SET_B,
  PY_SET_OPS,
  PY_SET_FIND,
  pySetLiteral,
  pyDupMarks,
} from './figuresData';

/**
 * Python 编程第 2 章 2.3「集合」的静态图。
 *
 * 约定：
 *   - 去重结果、交并差四个运算的结果、查找比较次数全部来自 figuresData 的计算，图上不手打；
 *   - 文字用 Unicode（→、×、·），不塞 KaTeX；
 *   - 条件类名的 else 分支一律给真实类，避免 <rect> 退回默认黑填充；
 *   - JSX 文本里不出现裸 `{`，集合字面量统一走 pySetLiteral()。
 */

/* ==================================================================
 * 图 1：去重——集合只留第一次出现的那一个
 * ================================================================== */

export function SetDedupFigure() {
  const boxW = 74;
  const gap = 12;
  const x0 = 46;
  const top = 78;

  const marks = pyDupMarks(PY_SET_LIST);

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 330"
        role="img"
        aria-label="列表里有重复元素，集合只保留每个值第一次出现的那一个，重复的被丢掉"
      >
        <text x="20" y="24" className={styles.leadLabel}>
          集合的第一条规则是「不重复」：同一个值出现几次，最后只留一个。
        </text>

        <text x="20" y="58" className={styles.panelTitle}>
          ① 列表 {pySetLiteral(PY_SET_LIST)}，共 {PY_SET_COUNT.listLen} 个元素
        </text>

        {marks.map((mark, i) => {
          const x = x0 + i * (boxW + gap);
          return (
            <g key={`${mark.value}-${i}`}>
              <rect
                x={x}
                y={top}
                width={boxW}
                height="46"
                rx="9"
                className={mark.dup ? styles.boxDup : styles.box}
              />
              <text x={x + boxW / 2} y={top + 27} className={styles.valText}>
                {mark.value}
              </text>
              <text x={x + boxW / 2} y={top + 62} className={styles.indexText}>
                {i}
              </text>
              {mark.dup ? (
                <text x={x + boxW / 2} y={top - 8} className={styles.dupMark}>
                  × 重复
                </text>
              ) : null}
            </g>
          );
        })}

        <text x="20" y="186" className={styles.panelTitle}>
          ② 集合 {pySetLiteral(PY_SET_DEDUP)}，共 {PY_SET_COUNT.setLen} 个元素
        </text>

        {PY_SET_DEDUP.map((value, i) => {
          const x = x0 + i * (boxW + gap);
          return (
            <g key={`set-${value}`}>
              <rect x={x} y={204} width={boxW} height="46" rx="9" className={styles.boxHot} />
              <text x={x + boxW / 2} y={231} className={styles.valText}>
                {value}
              </text>
            </g>
          );
        })}

        <text x="20" y="300" className={styles.footNote}>
          被丢掉的是重复出现的次数：{PY_SET_COUNT.listLen} − {PY_SET_COUNT.setLen} = {PY_SET_COUNT.removed} 个。
          集合不管「第几个」，只看「有没有」。
        </text>
      </svg>
    </div>
  );
}

/* ==================================================================
 * 图 2：交并差对称差——四个运算符各取哪一部分
 * ================================================================== */

export function SetOpsFigure() {
  const boxW = 84;
  const gap = 8;
  const x0 = 150;

  const strip = (values: readonly string[], y: number, tone: 'plain' | 'hot' = 'plain') =>
    values.map((value, i) => (
      <g key={`${value}-${i}`}>
        <rect
          x={x0 + i * (boxW + gap)}
          y={y}
          width={boxW}
          height="40"
          rx="8"
          className={tone === 'hot' ? styles.boxHot : styles.box}
        />
        <text x={x0 + i * (boxW + gap) + boxW / 2} y={y + 25} className={styles.chipText}>
          {value}
        </text>
      </g>
    ));

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 470"
        role="img"
        aria-label="两个集合的交集取两边都有的元素，并集取至少一边有的，差集取只在左边的，对称差取只在某一边的"
      >
        <text x="20" y="24" className={styles.leadLabel}>
          四个运算符各取两个集合的一部分：交集、并集、差集、对称差。
        </text>

        <text x="20" y="58" className={styles.panelTitle}>
          a = {pySetLiteral(PY_SET_A)}
        </text>
        {strip(PY_SET_A, 74)}

        <text x="20" y="140" className={styles.panelTitle}>
          b = {pySetLiteral(PY_SET_B)}
        </text>
        {strip(PY_SET_B, 156)}

        {PY_SET_OPS.map((op, i) => {
          const y = 232 + i * 58;
          return (
            <g key={op.key}>
              <rect x="20" y={y} width="112" height="40" rx="9" className={styles.boxCode} />
              <text x="76" y={y + 25} className={styles.codeText}>
                {op.code}
              </text>
              <text x="146" y={y + 25} className={styles.caseNote}>
                {op.desc}
              </text>
              {op.values.length === 0 ? (
                <text x={x0} y={y + 25} className={styles.emptyText}>
                  空集 ∅
                </text>
              ) : (
                strip(op.values, y, 'hot')
              )}
              <text x={x0} y={y + 54} className={styles.resultLine}>
                → {pySetLiteral(op.values)}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* ==================================================================
 * 图 3：查一个值——列表要一个个比，集合一步到位
 * ================================================================== */

export function SetFindFigure() {
  const boxW = 88;
  const gap = 14;
  const x0 = 96;

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 340"
        role="img"
        aria-label="在列表里找目标值要从头一个个比较，在集合里查一次就能判定有没有"
      >
        <text x="20" y="24" className={styles.leadLabel}>
          同样是判断「有没有这个值」，列表要一个个比过去，集合一次就能判定。
        </text>

        <text x="20" y="58" className={styles.panelTitle}>
          要找的目标：{`'${PY_SET_FIND.target}'`}
        </text>

        <text x="20" y="92" className={styles.panelTitle}>
          ① 在列表里找
        </text>

        {PY_SET_A.map((value, i) => {
          const x = x0 + i * (boxW + gap);
          const hit = value === PY_SET_FIND.target;
          const step = i + 1;
          return (
            <g key={`list-${value}`}>
              <rect
                x={x}
                y={108}
                width={boxW}
                height="44"
                rx="9"
                className={hit ? styles.boxHot : styles.box}
              />
              <text x={x + boxW / 2} y={135} className={styles.valText}>
                {value}
              </text>
              <text x={x + boxW / 2} y={168} className={styles.indexText}>
                第 {step} 次比较
              </text>
              {hit ? (
                <text x={x + boxW / 2} y={190} className={styles.hitMark}>
                  ✓ 在这里停下
                </text>
              ) : null}
            </g>
          );
        })}

        <text x="20" y="228" className={styles.resultLine}>
          最坏要比 {PY_SET_A.length} 次，目标在末尾时一次都省不掉。
        </text>

        <text x="20" y="268" className={styles.panelTitle}>
          ② 在集合里查
        </text>

        <rect x={x0} y={284} width={boxW} height="44" rx="9" className={styles.boxHot} />
        <text x={x0 + boxW / 2} y={311} className={styles.valText}>
          {PY_SET_FIND.target}
        </text>
        <text x={x0 + boxW + 30} y={304} className={styles.findNote}>
          ∈ s
        </text>
        <text x={x0 + boxW + 30} y={324} className={styles.findNote}>
          1 次判定，直接给出 True / False
        </text>
      </svg>
    </div>
  );
}
