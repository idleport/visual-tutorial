import React, { useMemo, useState } from 'react';
import shell from './lab/lab.module.css';
import styles from './LimitDrill.module.css';
import MathText from './MathText';

type Problem = {
  id: string;
  q: string;
  answer: number;
  answerText: string;
  hint: string;
  steps: string[];
};

const PROBLEMS: Problem[] = [
  {
    id: 'p1',
    q: '$\\lim\\limits_{x\\to 1}\\frac{x^{2}-1}{x-1}$ 等于？',
    answer: 2,
    answerText: '2',
    hint: '分子是平方差，先因式分解，再看能不能约掉 x−1。',
    steps: ['$x^{2}-1=(x-1)(x+1)$，约去 $x-1$（$x\\ne 1$）', '$\\lim\\limits_{x\\to 1}(x+1)=2$'],
  },
  {
    id: 'p2',
    q: '$\\lim\\limits_{x\\to 2}\\frac{x^{2}-4}{x-2}$ 等于？',
    answer: 4,
    answerText: '4',
    hint: '和上一题同一个套路：平方差因式分解。',
    steps: ['$x^{2}-4=(x-2)(x+2)$，约去 $x-2$', '$\\lim\\limits_{x\\to 2}(x+2)=4$'],
  },
  {
    id: 'p3',
    q: '$\\lim\\limits_{x\\to 0}\\frac{\\sin 3x}{x}$ 等于？',
    answer: 3,
    answerText: '3',
    hint: '把分子凑成 $\\sin 3x\\sim 3x$。',
    steps: ['$\\sin 3x\\sim 3x$（$x\\to 0$）', '$\\dfrac{\\sin 3x}{x}\\sim\\dfrac{3x}{x}=3$'],
  },
  {
    id: 'p4',
    q: '$\\lim\\limits_{x\\to 0}\\frac{\\tan 2x}{5x}$ 等于？',
    answer: 0.4,
    answerText: '2/5',
    hint: 'tan 2x 与 2x 等价。',
    steps: ['$\\tan 2x\\sim 2x$', '$\\dfrac{\\tan 2x}{5x}\\sim\\dfrac{2x}{5x}=\\dfrac{2}{5}$'],
  },
  {
    id: 'p5',
    q: '$\\lim\\limits_{x\\to 0}\\frac{1-\\cos x}{x^{2}}$ 等于？',
    answer: 0.5,
    answerText: '1/2',
    hint: '$1-\\cos x\\sim \\dfrac{x^{2}}{2}$。',
    steps: ['$1-\\cos x\\sim\\dfrac{x^{2}}{2}$', '$\\dfrac{1-\\cos x}{x^{2}}\\to\\dfrac{1}{2}$'],
  },
  {
    id: 'p6',
    q: '$\\lim\\limits_{x\\to 0}\\frac{\\sqrt{1+x}-1}{x}$ 等于？',
    answer: 0.5,
    answerText: '1/2',
    hint: '分子有理化：同乘 $\\sqrt{1+x}+1$。',
    steps: [
      '$\\dfrac{\\sqrt{1+x}-1}{x}=\\dfrac{(1+x)-1}{x(\\sqrt{1+x}+1)}=\\dfrac{1}{\\sqrt{1+x}+1}$',
      '$x\\to 0$ 时等于 $\\dfrac{1}{2}$',
    ],
  },
  {
    id: 'p7',
    q: '$\\lim\\limits_{x\\to\\infty}\\frac{3x^{2}+2x+1}{x^{2}-x}$ 等于？',
    answer: 3,
    answerText: '3',
    hint: '分子分母同除 $x^{2}$，看最高次项。',
    steps: [
      '$\\dfrac{3x^{2}+2x+1}{x^{2}-x}=\\dfrac{3+\\frac{2}{x}+\\frac{1}{x^{2}}}{1-\\frac{1}{x}}$',
      '$x\\to\\infty$ 时低次项都趋于 0，极限是 $\\dfrac{3}{1}=3$',
    ],
  },
  {
    id: 'p8',
    q: '$\\lim\\limits_{x\\to\\infty}\\frac{2x+1}{x^{2}+3x}$ 等于？',
    answer: 0,
    answerText: '0',
    hint: '分母次数比分子高，极限是 0。',
    steps: [
      '分子是一次，分母是二次：同除 $x^{2}$ 后分子趋于 0，分母趋于 1',
      '所以极限为 $0$',
    ],
  },
  {
    id: 'p9',
    q: '$\\lim\\limits_{x\\to 0}\\frac{e^{2x}-1}{x}$ 等于？',
    answer: 2,
    answerText: '2',
    hint: '$e^{u}-1\\sim u$，这里 $u=2x$。',
    steps: ['$e^{2x}-1\\sim 2x$', '$\\dfrac{e^{2x}-1}{x}\\sim\\dfrac{2x}{x}=2$'],
  },
  {
    id: 'p10',
    q: '$\\lim\\limits_{x\\to 0}\\frac{\\ln(1+x)}{x}$ 等于？',
    answer: 1,
    answerText: '1',
    hint: '$\\ln(1+x)\\sim x$。',
    steps: ['$\\ln(1+x)\\sim x$', '$\\dfrac{\\ln(1+x)}{x}\\to 1$'],
  },
  {
    id: 'p11',
    q: '$\\lim\\limits_{x\\to 1}\\frac{x^{3}-1}{x-1}$ 等于？',
    answer: 3,
    answerText: '3',
    hint: '立方差：$x^{3}-1=(x-1)(x^{2}+x+1)$。',
    steps: ['$x^{3}-1=(x-1)(x^{2}+x+1)$，约去 $x-1$', '$\\lim\\limits_{x\\to 1}(x^{2}+x+1)=3$'],
  },
  {
    id: 'p12',
    q: '$\\lim\\limits_{x\\to 0}x\\sin\\frac{1}{x}$ 等于？',
    answer: 0,
    answerText: '0',
    hint: '有界函数（$\\sin\\frac1x$）乘无穷小（$x$）。',
    steps: ['$\\left\\vert\\sin\\frac{1}{x}\\right\\vert\\le 1$ 有界，$x\\to 0$ 是无穷小', '有界 × 无穷小 = 无穷小，极限为 $0$'],
  },
];

function parseAnswer(raw: string): number | null {
  const s = raw.trim().replace(/[−–]/g, '-');
  if (!s) return null;
  const frac = /^(-?\d+(?:\.\d+)?)\s*\/\s*(-?\d+(?:\.\d+)?)$/.exec(s);
  if (frac) {
    const den = Number(frac[2]);
    if (!Number.isFinite(den) || den === 0) return null;
    return Number(frac[1]) / den;
  }
  const value = Number(s);
  return Number.isFinite(value) ? value : null;
}

export default function LimitDrill() {
  const [order, setOrder] = useState<number[]>(() => PROBLEMS.map((_, i) => i));
  const [cursor, setCursor] = useState(0);
  const [input, setInput] = useState('');
  const [status, setStatus] = useState<'idle' | 'right' | 'wrong'>('idle');
  const [attempts, setAttempts] = useState(0);
  const [judged, setJudged] = useState(false);
  const [showSteps, setShowSteps] = useState(false);
  const [inputError, setInputError] = useState('');
  const [stats, setStats] = useState({done: 0, firstRight: 0, streak: 0});
  const [finished, setFinished] = useState(false);

  const problem = PROBLEMS[order[cursor] ?? 0];
  const progress = `${cursor + 1} / ${PROBLEMS.length}`;
  const accuracy = stats.done === 0 ? '—' : `${Math.round((stats.firstRight / stats.done) * 100)}%`;

  const check = () => {
    if (status === 'right') return;
    const value = parseAnswer(input);
    if (value === null) {
      setInputError('请输入一个数字或分数，例如 2、0.5、2/5。');
      return;
    }
    setInputError('');
    const ok = Math.abs(value - problem.answer) <= Math.max(1e-3, Math.abs(problem.answer) * 1e-3);

    setAttempts((n) => n + 1);
    if (!judged) {
      setJudged(true);
      setStats((s) => ({
        done: s.done + 1,
        firstRight: s.firstRight + (ok ? 1 : 0),
        streak: ok ? s.streak + 1 : 0,
      }));
    } else if (ok) {
      setStats((s) => ({...s, streak: s.streak + 1}));
    }

    if (ok) {
      setStatus('right');
      setShowSteps(true);
    } else {
      setStatus('wrong');
      setStats((s) => ({...s, streak: 0}));
    }
  };

  const next = () => {
    if (cursor === PROBLEMS.length - 1) {
      setFinished(true);
      return;
    }
    setCursor((c) => c + 1);
    setInput('');
    setStatus('idle');
    setAttempts(0);
    setJudged(false);
    setShowSteps(false);
    setInputError('');
  };

  const restart = () => {
    const shuffled = PROBLEMS.map((_, i) => i);
    for (let i = shuffled.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    setOrder(shuffled);
    setCursor(0);
    setInput('');
    setStatus('idle');
    setAttempts(0);
    setJudged(false);
    setShowSteps(false);
    setInputError('');
    setStats({done: 0, firstRight: 0, streak: 0});
    setFinished(false);
  };

  const card = useMemo(() => {
    if (finished) {
      return (
        <div className={styles.done}>
          <p className={styles.doneTitle}>12 题做完了</p>
          <p className={styles.doneText}>
            首答正确率 {accuracy}。错过的题不用怕，点「重新洗牌」再来一轮，重点看当时卡住的是哪一类。
          </p>
          <button type="button" className={shell.button} onClick={restart}>
            重新洗牌
          </button>
        </div>
      );
    }
    return null;
  }, [finished, accuracy]);

  return (
    <div className={`${shell.lab} ${styles.drill}`}>
      <div className={shell.head}>
        <div className={shell.kicker}>PRACTICE · 极限</div>
        <h3 className={shell.title}>极限靶场</h3>
        <p className={shell.subtitle}>
          12 道常见极限，输入数字或分数判分；做错不扣分，先看提示再试一次。
        </p>
      </div>

      <div className={shell.body}>
        {finished ? (
          card
        ) : (
          <>
            <div className={styles.topRow}>
              <span className={styles.progress}>第 {progress} 题</span>
              <span className={styles.streak}>连对 {stats.streak}</span>
            </div>

            <p className={styles.question}>
              <MathText text={problem.q} />
            </p>

            <div className={styles.inputRow}>
              <label className={styles.inputLabel} htmlFor="limit-answer">
                你的答案
              </label>
              <input
                id="limit-answer"
                className={styles.input}
                value={input}
                onChange={(event) => {
                  setInput(event.target.value);
                  setInputError('');
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') check();
                }}
                placeholder="例如 2、0.5、2/5"
                autoComplete="off"
              />
              <button type="button" className={shell.button} onClick={check} disabled={status === 'right'}>
                判分
              </button>
              <button type="button" className={shell.ghost} onClick={() => setShowSteps((v) => !v)}>
                {showSteps ? '收起步骤' : '看步骤'}
              </button>
            </div>

            {inputError ? <p className={styles.inputError}>{inputError}</p> : null}

            {status === 'wrong' ? (
              <div className={`${styles.feedback} ${styles.bad}`}>
                <strong>还不对。</strong> 提示：{problem.hint}（已试 {attempts} 次）
              </div>
            ) : null}

            {status === 'right' ? (
              <div className={`${styles.feedback} ${styles.good}`}>
                <strong>对了！</strong> 答案是 {problem.answerText}。{judged && attempts === 1 ? '一次就对，漂亮。' : ''}
              </div>
            ) : null}

            {showSteps ? (
              <ol className={styles.steps}>
                {problem.steps.map((step, index) => (
                  <li key={`${problem.id}-s${index}`}>
                    <MathText text={step} />
                  </li>
                ))}
              </ol>
            ) : null}

            <div className={styles.actions}>
              <button type="button" className={shell.button} onClick={next} disabled={status !== 'right'}>
                {cursor === PROBLEMS.length - 1 ? '完成本轮' : '下一题'}
              </button>
              <button type="button" className={shell.ghost} onClick={restart}>
                重新洗牌
              </button>
            </div>

            <div className={shell.readouts}>
              <div className={shell.readout}>
                <div className={shell.readoutK}>已做</div>
                <div className={shell.readoutV}>{stats.done}</div>
              </div>
              <div className={shell.readout}>
                <div className={shell.readoutK}>首答正确率</div>
                <div className={`${shell.readoutV} ${shell.teal}`}>{accuracy}</div>
              </div>
              <div className={shell.readout}>
                <div className={shell.readoutK}>本题尝试</div>
                <div className={shell.readoutV}>{attempts}</div>
              </div>
              <div className={shell.readout}>
                <div className={shell.readoutK}>连对</div>
                <div className={shell.readoutV}>{stats.streak}</div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}