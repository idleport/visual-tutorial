import React, {useState} from 'react';
import shell from './lab/lab.module.css';
import styles from './BinaryLab.module.css';

const BITS = 8;

// 8 位补码表示：负数 = 2^8 + 值
function toBinary8(n: number): string {
  const v = n < 0 ? n + 256 : n;
  return v.toString(2).padStart(BITS, '0');
}

function fromBinary8(bits: string): number {
  const v = Number.parseInt(bits, 2);
  return v >= 128 ? v - 256 : v;
}

// 取负 = 按位取反 + 1
function negate(bits: string): string {
  const flipped = bits.split('').map((c) => (c === '0' ? '1' : '0')).join('');
  let carry = 1;
  const out = flipped.split('').reverse().map((c) => {
    if (carry === 0) return c;
    if (c === '0') {
      carry = 0;
      return '1';
    }
    return '0';
  }).reverse().join('');
  return out;
}

export default function BinaryLab() {
  const [decimal, setDecimal] = useState(-5);
  const [showSteps, setShowSteps] = useState(true);

  const bits = toBinary8(decimal);
  const negBits = negate(bits);
  const negValue = fromBinary8(negBits);
  const flipped = bits.split('').map((c) => (c === '0' ? '1' : '0')).join('');

  const setBit = (idx: number) => {
    const arr = bits.split('');
    arr[idx] = arr[idx] === '0' ? '1' : '0';
    const next = fromBinary8(arr.join(''));
    setDecimal(next);
  };

  return (
    <section className={shell.lab} aria-label="二进制与补码实验台">
      <header className={shell.head}>
        <div className={shell.kicker}>INTERACTIVE · 计算机组成原理</div>
        <h2 className={shell.title}>二进制与补码实验台</h2>
        <p className={shell.subtitle}>
          点滑块或直接点每一位，看十进制怎样变成 8 位补码，负数又怎样用"取反加一"表示。
        </p>
      </header>

      <div className={shell.body}>
        <div className={shell.controls}>
          <label className={`${shell.control} ${styles.spanAll}`}>
            <span className={shell.controlTop}>
              十进制数<b>{decimal}</b>
            </span>
            <input
              className={shell.range}
              type="range"
              min={-128}
              max={127}
              step={1}
              value={decimal}
              aria-label="十进制输入"
              onChange={(e) => setDecimal(Number(e.target.value))}
            />
            <span className={styles.scale}>
              <span>-128</span>
              <span>0</span>
              <span>127</span>
            </span>
          </label>
        </div>

        <p className={styles.hint}>点击下面的每一位，可以直接翻转它：</p>
        <div className={styles.bits} role="group" aria-label="8 个二进制位">
          {bits.split('').map((bit, i) => (
            <button
              key={i}
              type="button"
              className={`${styles.bit} ${bit === '1' ? styles.bitOn : ''}`}
              aria-label={`第 ${i} 位，当前 ${bit}`}
              onClick={() => setBit(i)}
            >
              <span className={styles.bitIndex}>{7 - i}</span>
              <span className={styles.bitValue}>{bit}</span>
              <span className={styles.bitWeight}>{i === 0 ? '符号' : `2^${7 - i}`}</span>
            </button>
          ))}
        </div>

        <div className={shell.readouts}>
          <div className={shell.readout}>
            <div className={shell.readoutK}>十进制</div>
            <div className={`${shell.readoutV} ${styles.valueInk}`}>{decimal}</div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>8 位补码</div>
            <div className={`${shell.readoutV} ${styles.valueBrand}`}>{bits}</div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>最高位（符号位）</div>
            <div className={`${shell.readoutV} ${decimal < 0 ? styles.valueX : styles.valueTeal}`}>
              {bits[0] === '1' ? '1（负数）' : '0（非负）'}
            </div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>取反加一后</div>
            <div className={`${shell.readoutV} ${styles.valueAmber}`}>{negBits} = {negValue}</div>
          </div>
        </div>

        {showSteps ? (
          <div className={styles.steps}>
            <div className={styles.stepHead}>
              <strong>负数的补码怎么来的？</strong>
              <button type="button" className={styles.toggle} onClick={() => setShowSteps(false)}>
                收起
              </button>
            </div>
            {decimal < 0 ? (
              <ol>
                <li>
                  先写出正数 <b>{Math.abs(decimal)}</b> 的 8 位二进制：
                  <code>{toBinary8(Math.abs(decimal))}</code>
                </li>
                <li>
                  按位取反（0↔1）：<code>{flipped}</code>
                </li>
                <li>
                  末位加 1：<code>{negBits}</code> —— 这就是 <b>{decimal}</b> 的补码
                </li>
              </ol>
            ) : (
              <p className={styles.positiveNote}>
                正数 {decimal} 的补码就是它普通的二进制表示 <code>{bits}</code>，符号位是 0。
                试着把滑块拖到负数，看看"取反加一"的过程。
              </p>
            )}
          </div>
        ) : (
          <button type="button" className={styles.toggle} onClick={() => setShowSteps(true)}>
            展开"取反加一"步骤
          </button>
        )}

        <p className={shell.note}>
          8 位补码能表示 −128 到 127，一共 256 个数。最高位是符号位（1 表示负数）。
          用补码的好处是：<strong>加法和减法可以用同一套电路</strong>——计算 <code>a − b</code> 只要算 <code>a + (b 的补码)</code>。
        </p>
      </div>
    </section>
  );
}
