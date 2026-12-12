import React from 'react';
// @ts-ignore
import styles from './PythonDictFigures.module.css';
import {
  DICT_MAP_ROWS,
  DICT_OVERWRITE,
  DICT_MISSING,
  DICT_SAMPLE,
  dictLiteral,
} from './figuresData';

/**
 * Python 编程第 2 章 2.2「字典」的静态图。
 *
 * 约定：
 *   - 键值对、覆盖前后的字典、缺键的两种取法全部来自 figuresData 的计算，图上不手打；
 *   - 文字用 Unicode（→、·），不塞 KaTeX；
 *   - 条件类名的 else 分支一律给真实类，避免 <rect> 退回默认黑填充；
 *   - JSX 文本里不出现裸 `{`，字典字面量统一走 dictLiteral()。
 */

/* ==================================================================
 * 图 1：键值对——键是门牌号，值是门牌里的东西
 * ================================================================== */

export function DictMapFigure() {
  const keyW = 178;
  const valW = 118;
  const keyX = 116;
  const arrowX0 = keyX + keyW + 10;
  const arrowX1 = arrowX0 + 48;
  const valX = arrowX1 + 10;
  const rowH = 58;
  const top = 72;

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 330"
        role="img"
        aria-label="字典是一张键到值的查表单：每个键指向它对应的值，查的时候只给键就能一步拿到值"
      >
        <text x="20" y="24" className={styles.leadLabel}>
          字典是一张「键 → 值」的查表单：键是门牌号，值是门牌里的东西。
        </text>

        {DICT_MAP_ROWS.map((row, i) => {
          const y = top + i * rowH;
          return (
            <g key={row.key}>
              <rect x={keyX} y={y} width={keyW} height="44" rx="10" className={styles.box} />
              <text x={keyX + keyW / 2} y={y + 28} className={styles.keyText}>
                {row.key}
              </text>
              <line x1={arrowX0} y1={y + 22} x2={arrowX1} y2={y + 22} className={styles.flow} />
              <text x={(arrowX0 + arrowX1) / 2} y={y + 15} className={styles.arrowLabel}>
                →
              </text>
              <rect x={valX} y={y} width={valW} height="44" rx="10" className={styles.boxVal} />
              <text x={valX + valW / 2} y={y + 28} className={styles.valText}>
                {row.value}
              </text>
            </g>
          );
        })}

        <text x="20" y="312" className={styles.footNote}>
          查的时候只给键：<code>d['apple']</code> 一步拿到 3。键不在表里，取法不对就是 KeyError。
        </text>
      </svg>
    </div>
  );
}

/* ==================================================================
 * 图 2：同一把键写两次——列表变长，字典不变
 * ================================================================== */

export function DictOverwriteFigure() {
  const listBoxW = 78;
  const listGap = 12;
  const listX0 = 96;

  const listStrip = (items: readonly string[], y: number, hotLast: boolean) =>
    items.map((value, i) => {
      const x = listX0 + i * (listBoxW + listGap);
      const hot = hotLast && i === items.length - 1;
      return (
        <g key={`${value}-${i}`}>
          <rect
            x={x}
            y={y}
            width={listBoxW}
            height="40"
            rx="8"
            className={hot ? styles.boxHot : styles.box}
          />
          <text x={x + listBoxW / 2} y={y + 25} className={styles.chipText}>
            {value}
          </text>
        </g>
      );
    });

  const dictRow = (y: number, pairs: readonly (readonly [string, number])[], hotKey: string | null) =>
    pairs.map(([key, value], i) => {
      const bx = 96 + i * 168;
      return (
        <g key={key}>
          <rect x={bx} y={y} width="76" height="40" rx="8" className={styles.box} />
          <text x={bx + 38} y={y + 25} className={styles.keyText}>
            {key}
          </text>
          <text x={bx + 76 + 14} y={y + 25} className={styles.arrowLabel}>
            →
          </text>
          <rect
            x={bx + 76 + 28}
            y={y}
            width="56"
            height="40"
            rx="8"
            className={key === hotKey ? styles.boxHot : styles.boxVal}
          />
          <text x={bx + 76 + 28 + 28} y={y + 25} className={styles.valText}>
            {value}
          </text>
        </g>
      );
    });

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 430"
        role="img"
        aria-label="同一个键（张三）登记两次：列表会多占一格，字典只把旧值覆盖，键的个数不变"
      >
        <text x="20" y="24" className={styles.leadLabel}>
          同一个「张三」登记两次：列表会多占一格，字典只把旧值覆盖，键的个数不变。
        </text>

        <text x="20" y="58" className={styles.panelTitle}>
          ① 列表 {DICT_OVERWRITE.listOp}
        </text>
        <text x="360" y="58" className={styles.caseNote}>
          长度 {DICT_OVERWRITE.listBefore.length} → {DICT_OVERWRITE.listAfter.length}，张三占了两格
        </text>
        {listStrip(DICT_OVERWRITE.listBefore, 76, false)}
        <text x="20" y="140" className={styles.caseNote}>
          执行后
        </text>
        {listStrip(DICT_OVERWRITE.listAfter, 152, true)}

        <text x="20" y="232" className={styles.panelTitle}>
          ② 字典 {DICT_OVERWRITE.dictOp}
        </text>
        <text x="360" y="232" className={styles.caseNote}>
          键的个数 {DICT_OVERWRITE.dictBefore.length} → {DICT_OVERWRITE.dictAfter.length}，值被覆盖
        </text>
        <text x="20" y="268" className={styles.caseNote}>
          登记前
        </text>
        {dictRow(284, DICT_OVERWRITE.dictBefore, null)}
        <text x="20" y="344" className={styles.caseNote}>
          执行后（键没多，张三的值变了）
        </text>
        {dictRow(360, DICT_OVERWRITE.dictAfter, DICT_OVERWRITE.overwriteKey)}
      </svg>
    </div>
  );
}

/* ==================================================================
 * 图 3：缺键时，d[k] 抛错，d.get 给默认值
 * ================================================================== */

export function DictMissingFigure() {
  const sample = DICT_SAMPLE.slice(0, 2);
  const keyW = 96;
  const valW = 74;
  const keyX = 150;
  const valX = keyX + keyW + 44;

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 330"
        role="img"
        aria-label="字典里没有这个键时，d[k] 会抛 KeyError，d.get(k, 默认) 返回默认值"
      >
        <text x="20" y="24" className={styles.leadLabel}>
          字典里没有这个键时，两种取法给出两种结果：一个抛错，一个给默认值。
        </text>

        <text x="20" y="60" className={styles.panelTitle}>
          d = {dictLiteral(sample)}
        </text>

        {sample.map(([key, value], i) => {
          const y = 76 + i * 42;
          return (
            <g key={key}>
              <rect x={keyX} y={y} width={keyW} height="36" rx="9" className={styles.box} />
              <text x={keyX + keyW / 2} y={y + 23} className={styles.keyText}>
                {key}
              </text>
              <line x1={keyX + keyW + 6} y1={y + 18} x2={keyX + keyW + 38} y2={y + 18} className={styles.flow} />
              <rect x={valX} y={y} width={valW} height="36" rx="9" className={styles.boxVal} />
              <text x={valX + valW / 2} y={y + 23} className={styles.valText}>
                {value}
              </text>
            </g>
          );
        })}

        <text x="20" y="196" className={styles.caseNote}>
          键 {`'${DICT_MISSING.key}'`} 不在表里 ——
        </text>

        <rect x="40" y="212" width="216" height="44" rx="10" className={styles.box} />
        <text x="148" y="240" className={styles.codeText}>
          d[{`'${DICT_MISSING.key}'`}]
        </text>
        <line x1="262" y1="234" x2="326" y2="234" className={styles.flow} />
        <rect x="334" y="212" width="210" height="44" rx="10" className={styles.boxErr} />
        <text x="439" y="240" className={styles.errText}>
          {DICT_MISSING.viaIndex.error}: {`'${DICT_MISSING.key}'`}
        </text>

        <rect x="40" y="272" width="252" height="44" rx="10" className={styles.box} />
        <text x="166" y="300" className={styles.codeText}>
          d.get({`'${DICT_MISSING.key}'`}, {DICT_MISSING.defaultValue})
        </text>
        <line x1="300" y1="294" x2="364" y2="294" className={styles.flow} />
        <rect x="372" y="272" width="210" height="44" rx="10" className={styles.boxOk} />
        <text x="477" y="300" className={styles.okText}>
          返回 {DICT_MISSING.viaGet.value}
        </text>
      </svg>
    </div>
  );
}
