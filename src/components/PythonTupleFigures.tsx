import React from 'react';
// @ts-ignore
import styles from './PythonListFigures.module.css';

/**
 * Python 编程第 2 章 2.4「元组与容器怎么选」的两张静态图。
 * 复用 PythonListFigures.module.css 的样式类。
 */

export function TupleUnpackFigure() {
  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 270"
        role="img"
        aria-label="a, b = b, a 的右边先打包成元组 (2, 1)，再解包给 a、b，于是 a 和 b 互换"
      >
        <text x="20" y="22" className={styles.leadLabel}>
          a, b = b, a：右边两个值先打包成一个元组，再按位置解开，交换只要一行。
        </text>

        <rect x="20" y="44" width="200" height="76" rx="12" className={styles.box} />
        <text x="120" y="76" className={styles.valueText}>
          a = 1
        </text>
        <text x="120" y="104" className={styles.caseNote}>
          b = 2
        </text>

        <text x="250" y="92" className={styles.resultLine}>
          a, b = b, a
        </text>
        <text x="400" y="92" className={styles.caseNote}>
          → 右边先成为 (2, 1)
        </text>

        <rect x="20" y="160" width="200" height="76" rx="12" className={styles.boxHot} />
        <text x="120" y="192" className={styles.valueText}>
          a = 2
        </text>
        <text x="120" y="220" className={styles.caseNote}>
          b = 1
        </text>

        <rect x="250" y="160" width="250" height="76" rx="12" className={styles.box} />
        <text x="375" y="192" className={styles.valueText}>
          (2, 1) → a, b
        </text>
        <text x="375" y="220" className={styles.caseNote}>
          按位置解包：第 0 个给 a，第 1 个给 b
        </text>

        <text x="20" y="258" className={styles.footNote}>
          不写括号也行，逗号才是元组的标志：t = 1, 2 和 t = (1, 2) 是同一个元组。
        </text>
      </svg>
    </div>
  );
}

export function TupleVsListFigure() {
  const row = (i: number, label: string, listVal: string, tupleVal: string) => {
    const y = 96 + i * 50;
    return (
      <g key={label}>
        <text x="20" y={y + 20} className={styles.rowLabel}>
          {label}
        </text>
        <rect x="150" y={y} width="250" height="38" rx="8" className={styles.box} />
        <text x="275" y={y + 26} className={styles.valueText}>
          {listVal}
        </text>
        <rect x="420" y={y} width="250" height="38" rx="8" className={styles.box} />
        <text x="545" y={y + 26} className={styles.valueText}>
          {tupleVal}
        </text>
      </g>
    );
  };

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 320"
        role="img"
        aria-label="列表和元组的对比：列表能改、不能当字典键；元组不能改、能当字典键，适合固定记录"
      >
        <text x="20" y="22" className={styles.leadLabel}>
          列表和元组只差一对括号，差在「能不能改」「能不能当字典的键」「拿来做什么」。
        </text>

        <text x="275" y="70" className={styles.valueText}>
          list　[1, 2, 3]
        </text>
        <text x="545" y="70" className={styles.valueText}>
          tuple　(1, 2, 3)
        </text>

        {row(0, '能不能改', '能：a[0] = 9', '不能：a[0] = 9 报 TypeError')}
        {row(1, '当字典键', '不能', '能（元素也可哈希时）')}
        {row(2, '常见用途', '一排要增删的数据', '固定记录、函数多返回值')}
        {row(3, '单元素写法', '[9]', '(9,)  ← 逗号不能省')}

        <text x="20" y="310" className={styles.footNote}>
          选容器的口诀：要改选 list，要固定、要当键选 tuple，按名字找用 dict，只关心「在不在」用 set。
        </text>
      </svg>
    </div>
  );
}
