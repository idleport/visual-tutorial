import React, {useState} from 'react';
import shell from './lab/lab.module.css';
import styles from './AdderLab.module.css';
import {addSub4, bitAt, bitsToSigned4, signedToBits4} from './lab/adderMath';

const WEIGHTS = ['−8', '4', '2', '1'];
// 位序与进位号一律用下标：FA₀…FA₃、c₀…c₄
const SUB = ['₀', '₁', '₂', '₃', '₄'] as const;
const START_A = '0101'; // 5
const START_B = '0011'; // 3

function OperandRow({
  label,
  bits,
  onToggle,
  ghost,
  onRandom,
}: {
  label: string;
  bits: string;
  onToggle?: (index: number) => void;
  ghost?: boolean;
  onRandom?: () => void;
}) {
  return (
    <div className={styles.operand}>
      <div className={styles.operandHead}>
        <span className={styles.operandLabel}>{label}</span>
        <span className={styles.operandValue}>{bitsToSigned4(bits)}</span>
        {onRandom ? (
          <button type="button" className={styles.dice} onClick={onRandom}>
            换一组
          </button>
        ) : null}
      </div>
      <div className={styles.bits} role="group" aria-label={`${label} 的四个二进制位`}>
        {[3, 2, 1, 0].map((index) => {
          const bit = bitAt(bits, index);
          return (
            <button
              key={index}
              type="button"
              disabled={!onToggle}
              aria-label={`${label} 第 ${index} 位，当前 ${bit}`}
              className={`${styles.bit} ${bit === 1 ? styles.bitOn : ''} ${
                ghost ? styles.bitGhost : ''
              }`}
              onClick={() => onToggle?.(index)}
            >
              <span className={styles.bitIndex}>{index === 3 ? '符号位' : `第 ${index} 位`}</span>
              <span className={styles.bitValue}>{bit}</span>
              <span className={styles.bitWeight}>{WEIGHTS[3 - index]}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function AdderLab() {
  const [aBits, setABits] = useState(START_A);
  const [bBits, setBBits] = useState(START_B);
  const [subtract, setSubtract] = useState(false);

  const result = addSub4(aBits, bBits, subtract);
  const inverted = bBits
    .split('')
    .map((c) => (c === '0' ? '1' : '0'))
    .join('');
  const carries = [result.stages[0].carryIn, ...result.stages.map((s) => s.carryOut)];

  const toggle = (which: 'a' | 'b') => (index: number) => {
    const src = which === 'a' ? aBits : bBits;
    const pos = src.length - 1 - index;
    const next = src.slice(0, pos) + (src[pos] === '0' ? '1' : '0') + src.slice(pos + 1);
    if (which === 'a') setABits(next);
    else setBBits(next);
  };

  const randomize = () => {
    const a = Math.floor(Math.random() * 16) - 8;
    const b = Math.floor(Math.random() * 16) - 8;
    setABits(signedToBits4(a));
    setBBits(signedToBits4(b));
  };

  return (
    <section className={shell.lab} aria-label="加法器实验台">
      <header className={shell.head}>
        <div className={shell.kicker}>INTERACTIVE · 计算机组成原理</div>
        <h2 className={shell.title}>4 位加法器实验台</h2>
        <p className={shell.subtitle}>
          点任意一位翻转它。下面四级“全加器”串成一条进位链——看清楚，机器只有加法，没有减法。
        </p>
      </header>

      <div className={shell.body}>
        <div className={shell.pillRow} role="group" aria-label="运算类型">
          {[
            {key: false, text: '加法 A + B'},
            {key: true, text: '减法 A − B'},
          ].map((item) => (
            <button
              key={String(item.key)}
              type="button"
              className={`${shell.pill} ${subtract === item.key ? shell.pillActive : ''}`}
              aria-pressed={subtract === item.key}
              onClick={() => setSubtract(item.key)}
            >
              {item.text}
            </button>
          ))}
        </div>

        <div className={styles.operands}>
          <OperandRow label="A" bits={aBits} onToggle={toggle('a')} onRandom={randomize} />
          <OperandRow label="B" bits={bBits} onToggle={toggle('b')} />
          {subtract ? (
            <OperandRow
              label="B 取反（再 +1）"
              bits={inverted}
              ghost
              onToggle={undefined}
            />
          ) : null}
        </div>

        <p className={styles.chainLabel}>
          进位链（自右向左走，c₀ 是初始进位{subtract ? '，减法时固定为 1，对应“加一”' : ''}）：
        </p>
        <div className={styles.chain} role="img" aria-label="进位链示意">
          {result.stages
            .slice()
            .reverse()
            .map((stage) => (
              <div key={stage.index} className={styles.chainCell}>
                <div className={styles.cellHead}>FA{SUB[stage.index]}</div>
                <div className={styles.cellRow}>
                  <span>a</span>
                  <b>{stage.a}</b>
                </div>
                <div className={styles.cellRow}>
                  <span>b</span>
                  <b className={subtract ? styles.inverted : undefined}>{stage.b}</b>
                </div>
                <div className={styles.cellRow}>
                  <span>c</span>
                  <b>{stage.carryIn}</b>
                </div>
                <div className={`${styles.cellRow} ${styles.cellSum}`}>
                  <span>s</span>
                  <b>{stage.sum}</b>
                </div>
                <div className={styles.cellOut}>→ c{SUB[stage.index + 1]} = {stage.carryOut}</div>
              </div>
            ))}
        </div>

        <div className={styles.readouts}>
          <div className={styles.readout}>
            <div className={styles.readoutK}>运算</div>
            <div className={styles.readoutV}>
              {result.operandA} {subtract ? '−' : '+'}{' '}
              {bitsToSigned4(bBits) < 0 ? `(${bitsToSigned4(bBits)})` : bitsToSigned4(bBits)}
            </div>
          </div>
          <div className={styles.readout}>
            <div className={styles.readoutK}>结果位（4 位补码）</div>
            <div className={`${styles.readoutV} ${styles.mono}`}>{result.bits}</div>
          </div>
          <div className={styles.readout}>
            <div className={styles.readoutK}>按补码读出来是</div>
            <div className={`${styles.readoutV} ${result.overflow ? styles.bad : styles.good}`}>
              {result.value}
            </div>
          </div>
          <div className={styles.readout}>
            <div className={styles.readoutK}>c₄ ⊕ c₃（溢出）</div>
            <div className={`${styles.readoutV} ${result.overflow ? styles.bad : styles.good}`}>
              {result.carryOut} ⊕ {result.stages[3].carryIn} = {result.overflow ? 1 : 0}
              <span className={styles.flag}>{result.overflow ? '溢出' : '正常'}</span>
            </div>
          </div>
        </div>

        <p className={styles.carryLine}>
          进位依次是 <b>c₀ = {carries[0]}</b> → c₁ = {carries[1]} → c₂ = {carries[2]} → c₃ ={' '}
          {carries[3]} → <b>c₄ = {carries[4]}</b>
          {result.overflow ? (
            <span className={styles.warn}>　c₃ 与 c₄ 不一样，所以溢出</span>
          ) : (
            <span className={styles.ok}>　c₃ 与 c₄ 一样，结果可信</span>
          )}
        </p>

        <p className={shell.note}>
          四位补码只能表示 −8 到 7。默认这组 5 + 3 = 8，已经超界，所以读出来是 −8 并标了溢出——
          这正是本讲要分清的两件事：<strong>进到第 5 位的 c₄</strong> 只是“往外冒了一个 1”，
          而<strong>溢出</strong>说的是“这个结果已经不是原来的那个数了”。
        </p>
      </div>
    </section>
  );
}
