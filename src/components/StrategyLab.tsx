import React, { useState } from 'react';
import shell from './lab/lab.module.css';
import styles from './StrategyLab.module.css';
import { STRATEGIES, STRATEGY_CASES } from './figuresData';

/**
 * 1.8 证明策略选择台。
 *
 * 给一个命题，选一种证明策略；选错只提示「再想想」，连错两次才揭晓。
 * 练的是「先看命题形状再挑工具」这个动作——它比会写某一种证明更通用。
 */
export default function StrategyLab() {
  const [idx, setIdx] = useState(0);
  const [wrong, setWrong] = useState<string[]>([]);
  const [solved, setSolved] = useState(false);
  const [stats, setStats] = useState({ first: 0, done: 0 });

  const item = STRATEGY_CASES[idx];
  const revealed = solved || wrong.length >= 2;

  const pick = (key: string) => {
    if (solved) return;
    if (key === item.answer) {
      setSolved(true);
      setStats((s) => ({ first: s.first + (wrong.length === 0 ? 1 : 0), done: s.done + 1 }));
      return;
    }
    setWrong((w) => (w.includes(key) ? w : [...w, key]));
  };

  const go = (next: number) => {
    setIdx((next + STRATEGY_CASES.length) % STRATEGY_CASES.length);
    setWrong([]);
    setSolved(false);
  };

  return (
    <div className={`${shell.lab} ${styles.lab}`}>
      <div className={shell.head}>
        <div className={shell.kicker}>LAB · 证明策略</div>
        <h3 className={shell.title}>策略选择台</h3>
        <p className={shell.subtitle}>
          拿到命题先别急着写——先判断它「长什么样」，再挑机器。选对一次算过关，连错两次会揭晓答案。
        </p>
      </div>

      <div className={shell.body}>
        <div className={styles.meta}>
          <span className={styles.counter}>
            第 {idx + 1} / {STRATEGY_CASES.length} 题
          </span>
          <span className={styles.score}>
            一次答对 {stats.first} / 已做 {stats.done}
          </span>
        </div>

        <div className={styles.claimBox}>
          <div className={styles.claimTag}>命题</div>
          <p className={styles.claim}>{item.claim}</p>
        </div>

        <div className={styles.grid} role="group" aria-label="选择证明策略">
          {STRATEGIES.map((s) => {
            const isWrong = wrong.includes(s.key);
            const isAnswer = revealed && s.key === item.answer;
            return (
              <button
                key={s.key}
                type="button"
                disabled={isWrong}
                className={`${styles.opt} ${isWrong ? styles.optWrong : ''} ${
                  isAnswer ? styles.optRight : ''
                }`}
                onClick={() => pick(s.key)}
              >
                <span className={styles.optName}>{s.name}</span>
                <span className={styles.optWhen}>{s.when}</span>
              </button>
            );
          })}
        </div>

        {solved ? (
          <div className={styles.feedbackOk}>
            <strong>对了 —— 用{solvedName(item.answer)}。</strong>
            {item.why}
          </div>
        ) : revealed ? (
          <div className={styles.feedbackReveal}>
            <strong>正确答案是「{solvedName(item.answer)}」。</strong>
            {item.why}
          </div>
        ) : wrong.length > 0 ? (
          <div className={styles.feedbackBad}>
            不对。再看一眼命题的形状：结论是肯定的还是否定的？论域有限吗？有没有现成的代数形式？
            <span className={styles.tries}>（还可以再试 {2 - wrong.length} 次）</span>
          </div>
        ) : null}

        <div className={styles.actions}>
          <button type="button" className={styles.ghost} onClick={() => go(idx - 1)}>
            上一题
          </button>
          <button type="button" className={styles.ghost} onClick={() => go(idx + 1)}>
            下一题
          </button>
        </div>

        <p className={shell.hint}>
          提示：否定性结论（「不是」「无理」「无限」）几乎都走归谬；结论是「存在」就看能不能把对象造出来；
          定义本身分正负、奇偶的，直接分情形。
        </p>
      </div>
    </div>
  );
}

function solvedName(key: string): string {
  return STRATEGIES.find((s) => s.key === key)?.name ?? key;
}
