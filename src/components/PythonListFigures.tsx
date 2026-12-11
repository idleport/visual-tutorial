import React from 'react';
// @ts-ignore
import styles from './PythonListFigures.module.css';
import {
  LIST_SAMPLE,
  indexPairs,
  sliceValue,
  LIST_OPS,
  LIST_ALIAS,
} from './figuresData';

/**
 * Python 编程第 2 章 2.1「列表」的静态图。
 *
 * 约定：
 *   - 索引、切片结果、操作前后的列表全部来自 figuresData 的计算，图上不手打；
 *   - 文字用 Unicode（−、→、∈），不塞 KaTeX；
 *   - 条件类名的 else 分支一律给真实类，避免 <rect> 退回默认黑填充。
 */

/* ==================================================================
 * 图 1：索引尺——同一个元素的两个写法
 * ================================================================== */

export function IndexRulerFigure() {
  const pairs = indexPairs(LIST_SAMPLE);
  const boxW = 92;
  const gap = 18;
  const x0 = (720 - (pairs.length * boxW + (pairs.length - 1) * gap)) / 2;
  const centerOf = (i: number) => x0 + i * (boxW + gap) + boxW / 2;
  const last = pairs.length - 1;

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 240"
        role="img"
        aria-label="列表的每个元素有两个下标：非负下标从 0 开始向右递增，负下标从 -1 开始向左递减"
      >
        <text x="20" y="24" className={styles.leadLabel}>
          同一个元素有两个下标：左边从 0 数，右边从 −1 数。
        </text>

        {pairs.map((p, i) => {
          const x = x0 + i * (boxW + gap);
          const hot = i === 0 || i === last;
          return (
            <g key={p.value}>
              <text x={x + boxW / 2} y="56" className={styles.indexPos}>
                {p.index}
              </text>
              <rect
                x={x}
                y="68"
                width={boxW}
                height="58"
                rx="10"
                className={hot ? styles.boxHot : styles.box}
              />
              <text x={x + boxW / 2} y="104" className={styles.valueText}>
                {p.value}
              </text>
              <text x={x + boxW / 2} y="152" className={styles.indexNeg}>
                {p.negative}
              </text>
            </g>
          );
        })}

        <text x={centerOf(0)} y="186" className={styles.legend}>
          a[0] = a[{pairs[0].negative}]
        </text>
        <text x={centerOf(last)} y="186" className={styles.legend}>
          a[{last}] = a[−1]
        </text>

        <text x="20" y="220" className={styles.footNote}>
          越界不会「取最近的」：a[{pairs.length}] 直接抛 IndexError。
        </text>
      </svg>
    </div>
  );
}

/* ==================================================================
 * 图 2：切片量的是「缝」，不是元素
 * ================================================================== */

export function SliceFigure() {
  const forward = sliceValue(LIST_SAMPLE, { start: 1, stop: 3 });
  const reverse = sliceValue(LIST_SAMPLE, { step: -1 });
  const boxW = 84;
  const gap = 14;
  const x0 = 150;

  const row = (y: number, picked: string[], label: string, expr: string, note: string) => (
    <g>
      <text x="20" y={y + 34} className={styles.rowLabel}>
        {label}
      </text>
      <text x={x0} y={y - 8} className={styles.caseNote}>
        {note}
      </text>
      {LIST_SAMPLE.map((v, i) => {
        const x = x0 + i * (boxW + gap);
        const isPicked = picked.includes(v);
        return (
          <g key={`${label}-${v}`}>
            <rect
              x={x}
              y={y}
              width={boxW}
              height="50"
              rx="9"
              className={isPicked ? styles.boxHot : styles.box}
            />
            <text x={x + boxW / 2} y={y + 31} className={styles.valueText}>
              {v}
            </text>
            <text x={x + boxW / 2} y={y + 68} className={styles.indexPos}>
              {i}
            </text>
            {i < LIST_SAMPLE.length - 1 ? (
              <line
                x1={x + boxW + gap / 2}
                y1={y - 12}
                x2={x + boxW + gap / 2}
                y2={y + 62}
                className={styles.seam}
              />
            ) : null}
          </g>
        );
      })}
      <text x={x0} y={y + 100} className={styles.resultLine}>
        {expr} → [{picked.map((v) => `'${v}'`).join(', ')}]
      </text>
    </g>
  );

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 300"
        role="img"
        aria-label="切片的下标指向元素之间的缝：a[1:3] 取第 1 缝到第 3 缝之间的元素；步长为负时从右往左取"
      >
        <text x="20" y="24" className={styles.leadLabel}>
          虚线是「缝」：下标 i 指的是第 i 条缝，取的是缝右边的元素，停在下标处而不含它。
        </text>
        {row(48, forward, 'a[1:3]', 'a[1:3]', '从缝 1 取到缝 3 之前：B、C')}
        {row(184, reverse, 'a[::-1]', 'a[::-1]', '步长 −1 反向取，整条倒过来')}
      </svg>
    </div>
  );
}

/* ==================================================================
 * 图 3：插入与弹出——谁在移动
 * ================================================================== */

export function MutationFigure() {
  const insertOp = LIST_OPS.find((o) => o.key === 'insert')!;
  const popOp = LIST_OPS.find((o) => o.key === 'pop2')!;
  const inserted = insertOp.apply(LIST_SAMPLE);
  const popped = popOp.apply(LIST_SAMPLE);

  const boxW = 52;
  const gap = 8;

  const strip = (items: readonly string[], x: number, y: number, hot: (i: number) => boolean) =>
    items.map((v, i) => (
      <g key={`${v}-${i}`}>
        <rect
          x={x + i * (boxW + gap)}
          y={y}
          width={boxW}
          height="42"
          rx="8"
          className={hot(i) ? styles.boxHot : styles.box}
        />
        <text x={x + i * (boxW + gap) + boxW / 2} y={y + 26} className={styles.valueText}>
          {v}
        </text>
        <text x={x + i * (boxW + gap) + boxW / 2} y={y - 8} className={styles.indexPos}>
          {i}
        </text>
      </g>
    ));

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 380"
        role="img"
        aria-label="insert 从中间插入使后面元素下标全部加一，pop 删掉元素使后面元素下标全部减一"
      >
        <text x="20" y="22" className={styles.leadLabel}>
          列表是「按位置排队」的：中间插一个，后面所有元素的下标都变；中间删一个，前面所有元素的下标都变。
        </text>

        <text x="20" y="62" className={styles.panelTitle}>
          ① {insertOp.code}
        </text>
        <text x="230" y="62" className={styles.caseNote}>
          插入点之后的元素整体右移，新增元素拿到下标 1
        </text>
        {strip(LIST_SAMPLE, 20, 84, () => false)}
        <text x="20" y="150" className={styles.caseNote}>
          插入后
        </text>
        {strip(inserted.next, 20, 170, (i) => i === 1)}

        <text x="20" y="240" className={styles.panelTitle}>
          ② {popOp.code}
        </text>
        <text x="180" y="240" className={styles.caseNote}>
          被弹出的 C 原来在下标 2，后面的 D、E 各前移一位
        </text>
        {strip(LIST_SAMPLE, 20, 262, (i) => i === 2)}
        {strip(popped.next, 20, 312, () => false)}
        <text x="600" y="336" className={styles.caseNote}>
          长度 {LIST_SAMPLE.length} → {popped.next.length}
        </text>
      </svg>
    </div>
  );
}

/* ==================================================================
 * 图 4：b = a 与 b = a[:] 是两件事
 * ================================================================== */

export function AliasFigure() {
  const boxW = 72;
  const gap = 10;
  const x0 = 120;
  const width = LIST_SAMPLE.length * boxW + (LIST_SAMPLE.length - 1) * gap;

  const strip = (y: number, key: string, items: readonly string[], hotValue?: string) => (
    <g key={`${key}-${y}`}>
      <text x="70" y={y + 26} className={styles.rowLabel}>
        {key}
      </text>
      {items.map((v, i) => (
        <g key={`${key}-${i}-${v}`}>
          <rect
            x={x0 + i * (boxW + gap)}
            y={y}
            width={boxW}
            height="40"
            rx="8"
            className={v === hotValue ? styles.boxHot : styles.box}
          />
          <text x={x0 + i * (boxW + gap) + boxW / 2} y={y + 25} className={styles.valueText}>
            {v}
          </text>
        </g>
      ))}
    </g>
  );

  const side = (y: number, text: string, tone: 'plain' | 'warn' | 'ok' = 'plain') => (
    <text
      x={x0 + width + 18}
      y={y + 26}
      className={tone === 'warn' ? styles.caseWarn : tone === 'ok' ? styles.caseOk : styles.caseNote}
    >
      {text}
    </text>
  );

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 420"
        role="img"
        aria-label="b = a 让两个名字指向同一个列表，改 b 会改到 a；b = a[:] 复制出一份新列表，各改各的"
      >
        <text x="20" y="22" className={styles.leadLabel}>
          = 只是给同一个列表再起一个名字；要一份独立的副本，得用 a[:] 或 a.copy()。
        </text>

        <text x="20" y="58" className={styles.panelTitle}>
          ① b = a —— 一个列表，两个名字
        </text>
        {strip(78, 'a', LIST_ALIAS.aliasBefore)}
        {strip(138, 'b', LIST_ALIAS.aliasAfter, 'Z')}
        {side(138, "b[0]='Z' 之后", 'warn')}
        <text x="20" y="212" className={styles.caseWarn}>
          a 也跟着变了：两行是同一个对象，改哪行都改到同一份数据。
        </text>

        <text x="20" y="252" className={styles.panelTitle}>
          ② b = a[:] —— 复制出一份新列表
        </text>
        {strip(272, 'b', LIST_ALIAS.copyBAfter, 'Z')}
        {side(272, '副本')}
        {strip(332, 'a', LIST_ALIAS.copyAAfter)}
        {side(332, '没变', 'ok')}
      </svg>
    </div>
  );
}
