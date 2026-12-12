import React, {useState} from 'react';
import shell from './lab/lab.module.css';
import styles from './FloatBitsLab.module.css';
import {KIND_LABEL, encodeFloat32, partsOf, toBinary, toHex} from './lab/floatMath';

/**
 * 计算机组成原理 2.2 浮点表示台。
 *
 * 32 个位可以一个个点：改一位，阶码/尾数/数值/ulp 立刻跟着变。
 * 预设立在那里，是为了让读者先看到「0.1 的真实位模式」长什么样，
 * 再去动它——比先背 1/8/23 有效。
 */
const PRESETS: {label: string; value: number; hint: string}[] = [
  {label: '1.0', value: 1, hint: '最干净的规格化数'},
  {label: '0.1', value: 0.1, hint: '二进制无限循环，只能存近似'},
  {label: '0.5', value: 0.5, hint: '2 的负幂，存得准'},
  {label: '-2.0', value: -2, hint: '符号位单独占一位'},
  {label: '2²⁴', value: 2 ** 24, hint: '间距已经变成 2'},
  {label: '+∞', value: Number.POSITIVE_INFINITY, hint: '阶码全 1、尾数全 0'},
  {label: 'NaN', value: Number.NaN, hint: '阶码全 1、尾数非 0'},
  {label: '0', value: 0, hint: '阶码与尾数全 0'},
];

export default function FloatBitsLab() {
  const [bits, setBits] = useState(() => encodeFloat32(0.1));
  const [draft, setDraft] = useState(() => toHex(bits).slice(2));

  const parts = partsOf(bits);
  const bin = toBinary(bits);

  const set = (next: number) => {
    const clean = next >>> 0;
    setBits(clean);
    setDraft(toHex(clean).slice(2));
  };

  const toggle = (i: number) => set(bits ^ (1 << (31 - i)));

  const onDraft = (raw: string) => {
    setDraft(raw);
    const clean = raw.replace(/^0x/i, '').replace(/[^0-9a-fA-F]/g, '');
    if (clean.length <= 8) {
      setBits(parseInt(clean.padEnd(8, '0'), 16) >>> 0);
    }
  };

  const fieldOf = (i: number) => (i === 0 ? 'sign' : i < 9 ? 'exp' : 'frac');

  return (
    <div className={`${shell.lab} ${styles.lab}`}>
      <div className={shell.head}>
        <div className={shell.kicker}>LAB · 浮点表示</div>
        <h3 className={shell.title}>浮点表示台</h3>
        <p className={shell.subtitle}>
          32 个位逐个点：<strong>符号、阶码、尾数</strong>各管一段。
          上面一行是位，下面三行是它们算出来的东西。
        </p>
      </div>

      <div className={shell.body}>
        <div className={styles.presets} role="group" aria-label="选择预设的浮点数">
          {PRESETS.map((preset) => {
            const active = encodeFloat32(preset.value) === bits;
            return (
              <button
                key={preset.label}
                type="button"
                className={active ? styles.presetOn : styles.preset}
                aria-pressed={active}
                title={preset.hint}
                onClick={() => set(encodeFloat32(preset.value))}>
                {preset.label}
              </button>
            );
          })}
        </div>

        <div className={styles.bitHead}>
          <span className={styles.legend}>
            S 符号 · 1 位
            <i className={styles.legendSign} />
          </span>
          <span className={styles.legend}>
            E 阶码 · 8 位
            <i className={styles.legendExp} />
          </span>
          <span className={styles.legend}>
            M 尾数 · 23 位
            <i className={styles.legendFrac} />
          </span>
          <span className={styles.hexBox}>
            0x
            <input
              className={styles.hexInput}
              value={draft}
              spellCheck={false}
              aria-label="十六进制位模式"
              onChange={(event) => onDraft(event.target.value)}
            />
          </span>
        </div>

        <div className={styles.bits} role="group" aria-label="32 位模式，点击翻转某一位">
          {Array.from({length: 32}, (_, i) => {
            const f = fieldOf(i);
            return (
              <button
                key={i}
                type="button"
                aria-label={`第 ${i + 1} 位，当前 ${bin[i]}`}
                className={`${styles.bit} ${f === 'sign' ? styles.bitSign : f === 'exp' ? styles.bitExp : styles.bitFrac} ${
                  i === 1 || i === 9 ? styles.bitSep : ''
                }`}
                onClick={() => toggle(i)}>
                {bin[i]}
              </button>
            );
          })}
        </div>

        <div className={styles.readout}>
          <div className={styles.row}>
            <span className={styles.rowLabel}>分类</span>
            <span className={styles.kind}>{KIND_LABEL[parts.kind]}</span>
          </div>
          <div className={styles.row}>
            <span className={styles.rowLabel}>符号位 s</span>
            <span className={styles.value}>{parts.sign === 1 ? '1（负数）' : '0（正数）'}</span>
          </div>
          <div className={styles.row}>
            <span className={styles.rowLabel}>阶码字段 e</span>
            <span className={styles.value}>
              {parts.expField}（二进制 {bin.slice(1, 9)}）
            </span>
          </div>
          <div className={styles.row}>
            <span className={styles.rowLabel}>实际指数 E</span>
            <span className={styles.value}>
              {parts.kind === 'normal' ? `${parts.expField} − 127 = ${parts.exponent}` : '—'}
            </span>
          </div>
          <div className={styles.row}>
            <span className={styles.rowLabel}>有效数字</span>
            <span className={styles.value}>
              {parts.kind === 'normal' ? '1.' : '0.'}
              {bin.slice(9, 32)}
            </span>
          </div>
          <div className={styles.row}>
            <span className={styles.rowLabel}>精确十进制</span>
            <span className={styles.exact}>{parts.exact}</span>
          </div>
          <div className={styles.row}>
            <span className={styles.rowLabel}>间距 ulp</span>
            <span className={styles.value}>
              {parts.kind === 'normal' || parts.kind === 'subnormal'
                ? parts.ulp.toExponential(3)
                : '—'}
            </span>
          </div>
        </div>

        <p className={shell.hint}>
          提示：先把 e 的 8 位全点成 1，看点「尾数」时分类怎么变成无穷或 NaN；
          再把 e 全点成 0、尾数非 0，看它落进非规格化数。
        </p>
      </div>
    </div>
  );
}
