import React, {useState} from 'react';
import shell from './lab/lab.module.css';
import styles from './CacheLab.module.css';

const SLOTS = 4; // 4 个缓存行
const SEQUENCE = [0, 4, 8, 0, 12, 4, 16, 8, 0, 4]; // 访问的地址序列

type Result = {addr: number; slot: number; hit: boolean};

function runTrace(): Result[] {
  const lines: Array<number | null> = Array(SLOTS).fill(null);
  return SEQUENCE.map((addr) => {
    const slot = addr % SLOTS;
    const hit = lines[slot] === addr;
    lines[slot] = addr;
    return {addr, slot, hit};
  });
}

const TRACE = runTrace();

export default function CacheLab() {
  const [step, setStep] = useState(0);
  const [lines, setLines] = useState<Array<number | null>>(Array(SLOTS).fill(null));
  const [hits, setHits] = useState(0);

  const reset = () => {
    setStep(0);
    setLines(Array(SLOTS).fill(null));
    setHits(0);
  };

  const advance = () => {
    if (step >= TRACE.length) {
      reset();
      return;
    }
    const r = TRACE[step];
    setLines((prev) => {
      const next = [...prev];
      next[r.slot] = r.addr;
      return next;
    });
    if (r.hit) setHits((h) => h + 1);
    setStep((s) => s + 1);
  };

  const auto = () => {
    // 一次性跑完剩余部分
    let h = hits;
    const nextLines = [...lines];
    for (let i = step; i < TRACE.length; i += 1) {
      const r = TRACE[i];
      nextLines[r.slot] = r.addr;
      if (r.hit) h += 1;
    }
    setLines(nextLines);
    setHits(h);
    setStep(TRACE.length);
  };

  const current = step > 0 ? TRACE[step - 1] : null;
  const rate = step > 0 ? (hits / step) * 100 : 0;

  return (
    <section className={shell.lab} aria-label="缓存命中可视化实验台">
      <header className={shell.head}>
        <div className={shell.kicker}>INTERACTIVE · 计算机组成原理</div>
        <h2 className={shell.title}>缓存命中实验台</h2>
        <p className={shell.subtitle}>
          4 个缓存槽，地址按"地址 ÷ 4 的余数"放进去。走一遍访问序列，看哪些访问命中、哪些被迫替换。
        </p>
      </header>

      <div className={shell.body}>
        <div className={shell.controls}>
          <div className={`${shell.control} ${styles.spanAll}`}>
            <span className={shell.controlTop}>
              访问序列<b>{TRACE.length} 次访问</b>
            </span>
            <div className={styles.sequence}>
              {TRACE.map((r, i) => (
                <button
                  key={i}
                  type="button"
                  className={`${styles.seqItem} ${i < step ? (r.hit ? styles.seqHit : styles.seqMiss) : ''} ${i === step - 1 ? styles.seqCurrent : ''}`}
                  aria-label={`第 ${i + 1} 次访问地址 ${r.addr}`}
                  onClick={() => {
                    // 点击可跳转到该步：从头重算
                    setStep(0);
                    setLines(Array(SLOTS).fill(null));
                    setHits(0);
                    for (let j = 0; j <= i; j += 1) {
                      const rr = TRACE[j];
                      setLines((prev) => {
                        const next = [...prev];
                        next[rr.slot] = rr.addr;
                        return next;
                      });
                      if (rr.hit) setHits((h) => h + 1);
                    }
                    setStep(i + 1);
                  }}
                >
                  {r.addr}
                </button>
              ))}
            </div>
            <div className={styles.legend}>
              <span><i className={styles.dotMiss} /> 未命中（要加载）</span>
              <span><i className={styles.dotHit} /> 命中（直接用）</span>
            </div>
          </div>
        </div>

        <div className={styles.cacheBlock}>
          <h3 className={styles.blockTitle}>缓存的 4 个槽</h3>
          <div className={styles.slots}>
            {lines.map((addr, slot) => (
              <div
                key={slot}
                className={`${styles.slot} ${current && current.slot === slot ? (current.hit ? styles.slotHit : styles.slotMiss) : ''}`}
              >
                <div className={styles.slotNo}>槽 {slot}</div>
                <div className={styles.slotAddr}>{addr === null ? '空' : addr}</div>
              </div>
            ))}
          </div>
          <p className={styles.rule}>
            规则：地址 <code>a</code> 一定放在第 <code>a % 4</code> 个槽。比如地址 8 → 槽 0，地址 5 → 槽 1。
          </p>
        </div>

        <div className={shell.readouts}>
          <div className={shell.readout}>
            <div className={shell.readoutK}>已访问</div>
            <div className={`${shell.readoutV} ${styles.valueInk}`}>{step} / {TRACE.length}</div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>命中次数</div>
            <div className={`${shell.readoutV} ${styles.valueTeal}`}>{hits}</div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>未命中次数</div>
            <div className={`${shell.readoutV} ${styles.valueX}`}>{step - hits}</div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>命中率</div>
            <div className={`${shell.readoutV} ${styles.valueBrand}`}>{rate.toFixed(0)}%</div>
          </div>
        </div>

        <div className={`${shell.buttonRow} ${styles.actionRow}`}>
          <button type="button" className={shell.button} onClick={advance}>
            {step >= TRACE.length ? '从头再来' : '访问下一个地址'}
          </button>
          <button type="button" className={shell.ghost} onClick={auto} disabled={step >= TRACE.length}>
            一次跑完
          </button>
          <button type="button" className={shell.ghost} onClick={reset}>
            重置
          </button>
        </div>

        {current ? (
          <p className={styles.verdict}>
            第 {step} 次访问地址 <b>{current.addr}</b>，它属于槽 <b>{current.slot}</b>：
            {current.hit ? (
              <span className={styles.hitText}>命中了！数据已经在缓存里，直接取用。</span>
            ) : (
              <span className={styles.missText}>未命中！得从内存把数据搬进这个槽（覆盖了原来的内容）。</span>
            )}
          </p>
        ) : null}

        <p className={shell.note}>
          缓存比内存快得多，但容量小。程序反复访问同一批数据时，大部分访问能在缓存里"命中"，速度就快。
          这里用最简单的"直接映射"：每个地址固定放一个槽，冲突时直接替换——真实 CPU 的缓存策略更复杂，但道理相同。
        </p>
      </div>
    </section>
  );
}
