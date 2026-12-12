import React from 'react';
// @ts-ignore
import styles from './FloatFigures.module.css';
import {
  encodeFloat32,
  partsOf,
  toHex,
  toBinary,
  exactDecimal,
  multiplyByTwoBits,
} from './lab/floatMath';

/**
 * 计算机组成原理 2.2「小数表示」的静态图。
 *
 * 位模式、分隔位置、ulp、精确十进制全部由 floatMath 算出，
 * 图上不写死 0x3DCCCCCD 这类常量；check-figure-facts.mjs 读同一份函数做断言。
 */

/** 紧凑显示：大数原样，小数取 4 位有效数字，避免把 17 位数字直接甩给读者。 */
const show = (v: number): string => {
  if (!Number.isFinite(v)) return String(v);
  if (Number.isInteger(v) && Math.abs(v) < 1e15) return String(v);
  const abs = Math.abs(v);
  if (abs >= 1e-3 && abs < 1e15) return v.toPrecision(9).replace(/\.?0+$/, '');
  return v.toExponential(3);
};

const groupOf = (bits: number) => {
  const bin = toBinary(bits);
  return [bin.slice(0, 1), bin.slice(1, 9), bin.slice(9)];
};

/* ==================================================================
 * 图 1：定点小数——格点以外的数只能近似
 * ================================================================== */

export function FixedPointFigure() {
  const steps = 16;
  const x0 = 60;
  const x1 = 660;
  const y = 132;
  // 只把 0 到 1/2 这一小段铺满横轴（9 个格点），标签才拉得开
  const SPAN = 0.5;
  const at = (v: number) => x0 + (v / SPAN) * (x1 - x0);
  const tenth = 0.1;
  const lo = Math.floor(tenth * steps) / steps;
  const hi = Math.ceil(tenth * steps) / steps;

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 250"
        role="img"
        aria-label="4 位整数加 4 位小数的定点数：每格 1/16，0.1 落在两格之间，只能用相邻格近似"
      >
        <text x="20" y="24" className={styles.leadLabel}>
          4 位整数 + 4 位小数：一格就是 1/16 = 0.0625。下面把 0 到 1/2 这一段放大，每个格点都标了数。
        </text>

        <line x1={x0} y1={y} x2={x1} y2={y} className={styles.axis} />
        <rect x={at(lo)} y={y - 16} width={at(hi) - at(lo)} height="32" rx="4" className={styles.hotBand} />

        {/* 每格都标，且统一保留 4 位小数——隔一标一会让人误以为格宽是 1/8 */}
        {Array.from({length: steps / 2 + 1}, (_, i) => i).map((i) => {
          const x = at(i / steps);
          return (
            <g key={`t-${i}`}>
              <line x1={x} y1={y - 10} x2={x} y2={y + 12} className={styles.tick} />
              <text x={x} y={y + 34} className={styles.tickLabel}>
                {(i / steps).toFixed(4)}
              </text>
            </g>
          );
        })}

        <line x1={at(tenth)} y1={y - 52} x2={at(tenth)} y2={y - 22} className={styles.dashedSoft} />
        <text x={at(tenth)} y={y - 62} className={styles.markerLabel}>
          1/10 在这里
        </text>

        <text x="20" y="206" className={styles.fact}>
          1/10 不在格点上：只能取 {lo.toFixed(4)} 或 {hi.toFixed(4)}，误差分别是 {(tenth - lo).toFixed(4)} 与 {(hi - tenth).toFixed(4)}。
        </text>
        <text x="20" y="230" className={styles.caseNote}>
          定点数的格子是均匀的，小数位数一旦定死，范围和精度就同时定死了——这正是浮点要解决的问题。
        </text>
      </svg>
    </div>
  );
}

/* ==================================================================
 * 图 2：0.1 的二进制是无限循环
 * ================================================================== */

export function BinaryExpansionFigure() {
  const bits = multiplyByTwoBits(0.1, 16);
  const boxW = 32;
  const gap = 6;
  const x0 = 60;
  const y = 78;
  const cycleStart = 1;
  const cycleLen = 4;

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 300"
        role="img"
        aria-label="0.1 的二进制展开是无限循环的小数，循环节是 0011，float32 只能截取前 24 位"
      >
        <text x="20" y="24" className={styles.leadLabel}>
          乘 2 取整，一遍一遍做下去：0.1 的二进制是 0.0001100110011…，循环节 0011 永远除不尽。
        </text>

        <text x={x0 - 10} y={y + 24} className={styles.rowLabel} textAnchor="end">
          0.
        </text>
        {bits.map((bit, i) => {
          const x = x0 + i * (boxW + gap);
          const inCycle = i >= cycleStart && i < cycleStart + cycleLen;
          return (
            <g key={`b-${i}`}>
              <rect
                x={x}
                y={y}
                width={boxW}
                height="38"
                rx="7"
                className={inCycle ? styles.bitHot : styles.bit}
              />
              <text x={x + boxW / 2} y={y + 25} className={styles.bitText}>
                {bit}
              </text>
              <text x={x + boxW / 2} y={y + 56} className={styles.stepLabel}>
                {i + 1}
              </text>
            </g>
          );
        })}
        <text x={x0 + 16 * (boxW + gap) + 4} y={y + 25} className={styles.ellipsis}>
          …
        </text>

        <text x="20" y="176" className={styles.fact}>
          高亮的就是循环节“0011”：从第 2 位起每 4 位重复一次，所以 0.1 在二进制里没有有限写法。
        </text>
        <text x="20" y="204" className={styles.caseNote}>
          float32 只保留 24 位有效数字，只好从第 24 位后面截断（并做舍入）。
        </text>
        <text x="20" y="248" className={styles.monoNote}>
          存进去的 0.1 = {exactDecimal(encodeFloat32(0.1))}
        </text>
        <text x="20" y="272" className={styles.caseNote}>
          这个数与 1/10 的差约 1.49e-9——就是后面所有“算不准”的源头。
        </text>
      </svg>
    </div>
  );
}

/* ==================================================================
 * 图 3：IEEE 754 单精度位域
 * ================================================================== */

export function Ieee754LayoutFigure() {
  const one = encodeFloat32(1.0);
  const tenth = encodeFloat32(0.1);
  const groupsOne = groupOf(one);
  const groupsTenth = groupOf(tenth);
  const tenthParts = partsOf(tenth);

  const example = (y: number, label: string, bits: number, groups: string[], note: string) => (
    <g key={label}>
      <text x="20" y={y} className={styles.panelTitle}>
        {label} = {toHex(bits)}
      </text>
      <text x="20" y={y + 22} className={styles.bitsLine}>
        {groups[0]}
        <tspan className={styles.sep}> | </tspan>
        {groups[1]}
        <tspan className={styles.sep}> | </tspan>
        {groups[2]}
      </text>
      <text x="430" y={y + 22} className={styles.caseNote}>
        {note}
      </text>
    </g>
  );

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 340"
        role="img"
        aria-label="IEEE 754 单精度：1 位符号、8 位阶码（偏置 127）、23 位尾数，后面是两个例子"
      >
        <text x="20" y="24" className={styles.leadLabel}>
          32 位分成三段：1 位符号、8 位阶码（存的是 实际指数 + 127）、23 位尾数。
        </text>

        {/* 三段宽度按 1 : 8 : 23 比例画：尾数确实占了大半条 */}
        <rect x="40" y="46" width="20" height="44" rx="5" className={styles.fieldSign} />
        <rect x="60" y="46" width="160" height="44" rx="8" className={styles.fieldExp} />
        <rect x="220" y="46" width="460" height="44" rx="8" className={styles.fieldFrac} />
        <text x="50" y="74" className={styles.fieldLabel}>
          S
        </text>
        <text x="140" y="74" className={styles.fieldLabel}>
          E · 8 位阶码
        </text>
        <text x="450" y="74" className={styles.fieldLabel}>
          M · 23 位尾数
        </text>
        <text x="50" y="110" className={styles.microCaption}>
          1
        </text>
        <text x="140" y="110" className={styles.microCaption}>
          8
        </text>
        <text x="450" y="110" className={styles.microCaption}>
          23
        </text>

        {example(146, '1.0', one, groupsOne, '阶码 01111111 = 127，实际指数 0')}
        {example(
          212,
          '0.1',
          tenth,
          groupsTenth,
          `阶码 ${groupsTenth[1]} = ${tenthParts.expField}，实际指数 ${tenthParts.exponent}`,
        )}

        <text x="20" y="286" className={styles.fact}>
          实际指数 = 阶码字段 − 127。所以 0.1 的阶码不是 −4，而是 123。
        </text>
        <text x="20" y="312" className={styles.caseNote}>
          尾数存的是小数点后面的部分，规格化数的整数位 1 被省略（隐含位），白赚一位精度。
        </text>
      </svg>
    </div>
  );
}

/* ==================================================================
 * 图 4：ulp 不是常数
 * ================================================================== */

export function UlpFigure() {
  const rows = [1.0, 8388608, 16777216].map((value) => {
    const bits = encodeFloat32(value);
    const nextBits = (bits + 1) >>> 0;
    const current = partsOf(bits);
    // decodeFloat32 返回的 double 精确等于该 float32 值，直接打印即可
    const nextValue = Number(partsOf(nextBits).exact);
    return {value, bits, nextValue, ulp: current.ulp};
  });

  const y0 = 74;
  const rowH = 58;

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 320"
        role="img"
        aria-label="浮点数的间距 ulp 随数值变大而变大：1 附近约 1.19e-7，八百多万时是 1，一千六百万时是 2"
      >
        <text x="20" y="24" className={styles.leadLabel}>
          浮点数是「疏密不均的刻度尺」：数值越大，相邻两格的距离越大。
        </text>

        <text x="40" y="50" className={styles.thCell}>
          数值
        </text>
        <text x="300" y="50" className={styles.thCell}>
          下一个能表示的数
        </text>
        <text x="566" y="50" className={styles.thCell}>
          间距 ulp
        </text>

        {rows.map((row, i) => {
          const y = y0 + i * rowH;
          const isRoomy = i === 0;
          return (
            <g key={row.value}>
              <rect
                x="30"
                y={y - 20}
                width="660"
                height={rowH - 8}
                rx="8"
                className={i % 2 === 0 ? styles.rowBg : styles.rowBgAlt}
              />
              <text x="42" y={y + 4} className={styles.cellValue}>
                {row.value}
              </text>
              <text x="300" y={y + 4} className={styles.cellValue}>
                {show(row.nextValue)}
              </text>
              <text
                x="566"
                y={y + 4}
                className={isRoomy ? styles.cellOk : styles.cellWarn}
              >
                {show(row.ulp)}
              </text>
            </g>
          );
        })}

        <text x="20" y="268" className={styles.fact}>
          2²³ + 1 还能表示，2²⁴ + 1 就不行了：间距已经是 2，加 1 直接被抹平。
        </text>
        <text x="20" y="294" className={styles.caseNote}>
          这就是「大数吃小数」。做数值计算时，先看数量级，再决定用什么类型与容差。
        </text>
      </svg>
    </div>
  );
}
