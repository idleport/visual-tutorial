import React, { useMemo, useRef, useState } from 'react';
import shell from './lab/lab.module.css';
import styles from './PartialDrill.module.css';
import TeX from './TeX';

type Term = { a: number; m: number; n: number };
type Problem = { terms: Term[]; x0: number; y0: number };
type Result = { fxOk: boolean; fyOk: boolean };

const TOL = 1e-6;

const INITIAL_PROBLEM: Problem = {
  terms: [
    { a: 2, m: 2, n: 1 },
    { a: 3, m: 1, n: 2 },
  ],
  x0: 2,
  y0: 3,
};

const COEFFS = [-3, -2, -1, 1, 2, 3];

const SUP_DIGITS = ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹'];

function supNum(value: number): string {
  return String(value)
    .split('')
    .map((ch) => (ch === '-' ? '⁻' : SUP_DIGITS[Number(ch)] ?? ch))
    .join('');
}

function pow(base: number, exp: number): number {
  return exp === 0 ? 1 : base ** exp;
}

function fmt(value: number, digits = 6): string {
  if (!Number.isFinite(value)) return '—';
  const rounded = Number(value.toFixed(digits));
  if (Math.abs(rounded) < 1e-9) return '0';
  return String(rounded).replace('-', '−');
}

function evalF(problem: Problem, x: number, y: number): number {
  return problem.terms.reduce((sum, t) => sum + t.a * pow(x, t.m) * pow(y, t.n), 0);
}

function evalFx(problem: Problem, x: number, y: number): number {
  return problem.terms.reduce(
    (sum, t) => (t.m === 0 ? sum : sum + t.a * t.m * pow(x, t.m - 1) * pow(y, t.n)),
    0,
  );
}

function evalFy(problem: Problem, x: number, y: number): number {
  return problem.terms.reduce(
    (sum, t) => (t.n === 0 ? sum : sum + t.a * t.n * pow(x, t.m) * pow(y, t.n - 1)),
    0,
  );
}

function makeProblem(seed: number): Problem {
  let state = seed >>> 0;
  const rand = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };

  for (let attempt = 0; attempt < 400; attempt += 1) {
    const count = rand() < 0.4 ? 3 : 2;
    const terms: Term[] = [];
    const seen = new Set<string>();
    let guard = 0;

    while (terms.length < count && guard < 40) {
      guard += 1;
      const a = COEFFS[Math.floor(rand() * COEFFS.length)];
      const m = Math.floor(rand() * 4);
      const n = Math.floor(rand() * 4);
      if (m === 0 && n === 0) continue;
      const key = `${m}-${n}`;
      if (seen.has(key)) continue;
      seen.add(key);
      terms.push({ a, m, n });
    }

    if (terms.length < 2) continue;
    if (!terms.some((t) => t.m > 0) || !terms.some((t) => t.n > 0)) continue;

    const x0 = (rand() < 0.5 ? -1 : 1) * (rand() < 0.5 ? 1 : 2);
    const y0 = (rand() < 0.5 ? -1 : 1) * (rand() < 0.5 ? 1 : 2);
    const candidate: Problem = { terms, x0, y0 };

    if (Math.abs(evalFx(candidate, x0, y0)) < 1e-6) continue;
    if (Math.abs(evalFy(candidate, x0, y0)) < 1e-6) continue;
    return candidate;
  }

  return INITIAL_PROBLEM;
}

function Mono({ c, xp, yp }: { c: number; xp: number; yp: number }) {
  const abs = Math.abs(c);
  const showCoef = !(abs === 1 && (xp > 0 || yp > 0));
  return (
    <>
      {c < 0 ? '−' : ''}
      {showCoef ? abs : ''}
      {xp > 0 && (
        <>
          x
          {xp > 1 && <sup>{xp}</sup>}
        </>
      )}
      {yp > 0 && (
        <>
          y
          {yp > 1 && <sup>{yp}</sup>}
        </>
      )}
    </>
  );
}

function TermExpr({ term }: { term: Term }) {
  const abs = Math.abs(term.a);
  const showCoef = !(abs === 1 && (term.m > 0 || term.n > 0));
  return (
    <>
      {showCoef ? abs : ''}
      {term.m > 0 && (
        <>
          x
          {term.m > 1 && <sup>{term.m}</sup>}
        </>
      )}
      {term.n > 0 && (
        <>
          y
          {term.n > 1 && <sup>{term.n}</sup>}
        </>
      )}
    </>
  );
}

function Poly({ terms }: { terms: Term[] }) {
  return (
    <>
      {terms.map((t, i) => {
        const negative = t.a < 0;
        return (
          <React.Fragment key={`${t.m}-${t.n}-${i}`}>
            {i === 0 ? (negative ? '−' : '') : negative ? ' − ' : ' + '}
            <TermExpr term={t} />
          </React.Fragment>
        );
      })}
    </>
  );
}

function factorText(base: number, exp: number): string {
  const text = fmt(base);
  if (exp === 1) return text;
  return base < 0 ? `(${text})${supNum(exp)}` : `${text}${supNum(exp)}`;
}

function evalLine(c: number, xp: number, yp: number, x0: number, y0: number): string {
  const value = c * pow(x0, xp) * pow(y0, yp);
  if (xp === 0 && yp === 0) return fmt(value);
  const factors: string[] = [];
  if (Math.abs(c) !== 1) factors.push(String(Math.abs(c)));
  if (xp > 0) factors.push(factorText(x0, xp));
  if (yp > 0) factors.push(factorText(y0, yp));
  if (factors.length <= 1) return fmt(value);
  return `${c < 0 ? '−' : ''}${factors.join('·')} = ${fmt(value)}`;
}

export default function PartialDrill() {
  const [problem, setProblem] = useState<Problem>(INITIAL_PROBLEM);
  const [fxInput, setFxInput] = useState('');
  const [fyInput, setFyInput] = useState('');
  const [result, setResult] = useState<Result | null>(null);
  const [firstTry, setFirstTry] = useState<boolean | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const [inputError, setInputError] = useState('');
  const [solved, setSolved] = useState(false);
  const [streak, setStreak] = useState(0);
  const [done, setDone] = useState(0);
  const [firstRight, setFirstRight] = useState(0);

  const judgedRef = useRef(false);
  const seedRef = useRef(0);

  const answerFx = useMemo(() => evalFx(problem, problem.x0, problem.y0), [problem]);
  const answerFy = useMemo(() => evalFy(problem, problem.x0, problem.y0), [problem]);
  const accuracy = done === 0 ? '—' : `${Math.round((firstRight / done) * 100)}%`;

  const check = () => {
    if (solved) return;
    const fx = Number(fxInput);
    const fy = Number(fyInput);
    if (fxInput.trim() === '' || fyInput.trim() === '' || !Number.isFinite(fx) || !Number.isFinite(fy)) {
      setInputError('两个空都要填数字，例如 51 或 −6.5。');
      return;
    }

    setInputError('');
    const fxOk = Math.abs(fx - answerFx) <= TOL;
    const fyOk = Math.abs(fy - answerFy) <= TOL;
    const bothOk = fxOk && fyOk;
    setResult({ fxOk, fyOk });
    setAttempts((n) => n + 1);

    if (!judgedRef.current) {
      judgedRef.current = true;
      setDone((n) => n + 1);
      setFirstTry(bothOk);
      if (bothOk) {
        setFirstRight((n) => n + 1);
        setStreak((n) => n + 1);
      } else {
        setStreak(0);
      }
    }

    if (bothOk) setSolved(true);
  };

  const nextProblem = () => {
    seedRef.current = (Math.imul(seedRef.current + 1, 2654435761) + 1013904223) >>> 0;
    setProblem(makeProblem(seedRef.current));
    setFxInput('');
    setFyInput('');
    setResult(null);
    setFirstTry(null);
    setAttempts(0);
    setShowSolution(false);
    setInputError('');
    setSolved(false);
    judgedRef.current = false;
  };

  const wrongAnswer = result !== null && !solved;
  const solvedOnFirstTry = solved && firstTry === true;
  const solvedOnRetry = solved && firstTry === false;

  return (
    <div className={`${shell.lab} ${styles.drill}`}>
      <div className={shell.head}>
        <div className={shell.kicker}>PRACTICE · 计算</div>
        <h3 className={shell.title}>偏导靶场</h3>
        <p className={shell.subtitle}>
          把“另一个变量是常数”变成肌肉记忆。做错了不扣分，先看解析再下一题。
        </p>
      </div>

      <div className={shell.body}>
        <div className={styles.problemRow}>
          <div className={styles.formulaCard}>
            <div className={styles.formula}>
              <span className={styles.fLabel}>f(x, y) =</span>
              <span className={styles.poly}>
                <Poly terms={problem.terms} />
              </span>
            </div>
            <div className={styles.pointRow}>
              <span className={styles.pointTag}>P</span>
              <span className={styles.pointText}>
                = (x₀, y₀) = ({problem.x0}, {problem.y0})
              </span>
            </div>
          </div>

          <div className={styles.stats} aria-label="练习统计">
            <div className={styles.stat}>
              <span className={styles.statK}>连击</span>
              <span className={styles.statV}>{streak}</span>
            </div>
            <div className={styles.stat}>
              <span className={styles.statK}>已完成</span>
              <span className={styles.statV}>{done}</span>
            </div>
            <div className={styles.stat}>
              <span className={styles.statK}>正确率</span>
              <span className={styles.statV}>{accuracy}</span>
            </div>
          </div>
        </div>

        <div className={styles.fields}>
          <div className={styles.field}>
            <label className={styles.fieldLabel} htmlFor="drill-fx">
              <TeX tex={"\\frac{\\partial f}{\\partial x}"} /> |<sub>P</sub>
            </label>
            <span className={styles.fieldHint} id="drill-fx-hint">
              冻结 y，把 y 当常数
            </span>
            <input
              id="drill-fx"
              className={styles.input}
              type="number"
              step="any"
              inputMode="decimal"
              value={fxInput}
              onChange={(e) => setFxInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') check();
              }}
              placeholder="输入一个数"
              autoComplete="off"
              aria-describedby="drill-fx-hint"
              disabled={solved}
            />
          </div>

          <div className={styles.field}>
            <label className={styles.fieldLabel} htmlFor="drill-fy">
              <TeX tex={"\\frac{\\partial f}{\\partial y}"} /> |<sub>P</sub>
            </label>
            <span className={styles.fieldHint} id="drill-fy-hint">
              冻结 x，把 x 当常数
            </span>
            <input
              id="drill-fy"
              className={styles.input}
              type="number"
              step="any"
              inputMode="decimal"
              value={fyInput}
              onChange={(e) => setFyInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') check();
              }}
              placeholder="输入一个数"
              autoComplete="off"
              aria-describedby="drill-fy-hint"
              disabled={solved}
            />
          </div>
        </div>

        <div className={shell.buttonRow}>
          <button type="button" className={shell.button} onClick={check} disabled={solved}>
            检查
          </button>
          <button type="button" className={shell.button} onClick={nextProblem}>
            下一题
          </button>
          <button
            type="button"
            className={`${shell.button} ${shell.ghost}`}
            onClick={() => setShowSolution((v) => !v)}
            aria-expanded={showSolution}
          >
            {showSolution ? '收起解析' : '显示解析'}
          </button>
        </div>
        {inputError && (
          <p className={styles.inputError} role="alert">
            {inputError}
          </p>
        )}

        <div className={styles.verdict} role="status" aria-live="polite">
          {result && (
            <>
              <span className={result.fxOk ? styles.ok : styles.bad}>
                <span className={styles.icon}>{result.fxOk ? '✓' : '✗'}</span>
                <TeX tex={"\\frac{\\partial f}{\\partial x}"} />：{result.fxOk ? '正确' : '还不对'}
              </span>
              <span className={result.fyOk ? styles.ok : styles.bad}>
                <span className={styles.icon}>{result.fyOk ? '✓' : '✗'}</span>
                <TeX tex={"\\frac{\\partial f}{\\partial y}"} />：{result.fyOk ? '正确' : '还不对'}
              </span>
              {solvedOnFirstTry && <span className={styles.award}>连击 +1</span>}
              {solvedOnRetry && <span className={styles.retryTag}>已订正 · 连击不增加</span>}
            </>
          )}
        </div>

        {wrongAnswer && (
          <div className={styles.hints}>
            <p className={styles.hintLine}>
              <span className={styles.hintBadge}>提示 1</span>
              对 x 求导时，y 和 y 的任意次幂（y²、y³ ……）都是常数，照抄不动；对 y 求导时，x 与 xⁿ 同理。
            </p>
            {attempts >= 2 && (
              <p className={styles.hintLine}>
                <span className={styles.hintBadge}>提示 2</span>
                每一项形如 a·xᵐ·yⁿ。对 x 求导：系数乘 m，x 的指数减 1，yⁿ 原样保留；最后把 x₀、y₀ 代进去。
              </p>
            )}
          </div>
        )}

        {showSolution && (
          <div className={styles.solution}>
            <div className={styles.sectionTitle}>解析 · 先求偏导，再代点</div>

            <div className={styles.solBlock}>
              <div className={styles.solBlockTitle}>对 x 求偏导（y 冻结）</div>
              {problem.terms.map((t, i) => (
                <div className={styles.solRow} key={`sx-${i}`}>
                  <span className={styles.solLhs}>
                    <TeX tex={"\\frac{\\partial}{\\partial x}"} /> (<TermExpr term={t} />)
                  </span>
                  <span className={styles.solArrowDash}>→</span>
                  <span className={styles.solMid}>
                    {t.m === 0 ? '0' : <Mono c={t.a * t.m} xp={t.m - 1} yp={t.n} />}
                  </span>
                  <span className={styles.solEval}>
                    {t.m === 0
                      ? '对 x 是常数，导数为 0'
                      : `代入：${evalLine(t.a * t.m, t.m - 1, t.n, problem.x0, problem.y0)}`}
                  </span>
                </div>
              ))}
              <div className={styles.solTotal}>
                <TeX tex={"\\frac{\\partial f}{\\partial x}"} /> |<sub>P</sub> = {fmt(answerFx)}
              </div>
            </div>

            <div className={styles.solBlock}>
              <div className={styles.solBlockTitle}>对 y 求偏导（x 冻结）</div>
              {problem.terms.map((t, i) => (
                <div className={styles.solRow} key={`sy-${i}`}>
                  <span className={styles.solLhs}>
                    <TeX tex={"\\frac{\\partial}{\\partial y}"} /> (<TermExpr term={t} />)
                  </span>
                  <span className={styles.solArrowDash}>→</span>
                  <span className={styles.solMid}>
                    {t.n === 0 ? '0' : <Mono c={t.a * t.n} xp={t.m} yp={t.n - 1} />}
                  </span>
                  <span className={styles.solEval}>
                    {t.n === 0
                      ? '对 y 是常数，导数为 0'
                      : `代入：${evalLine(t.a * t.n, t.m, t.n - 1, problem.x0, problem.y0)}`}
                  </span>
                </div>
              ))}
              <div className={styles.solTotal}>
                <TeX tex={"\\frac{\\partial f}{\\partial y}"} /> |<sub>P</sub> = {fmt(answerFy)}
              </div>
            </div>
          </div>
        )}

        <div className={shell.note}>
          <b>口诀：</b>对谁求导，谁在动；其余字母，全冰冻。冻住的因子照抄，冻住的指数不动。
          <br />
          <span className={styles.noteMono}><TeX tex={"\\frac{\\partial f}{\\partial x}"} /></span> 只让 x 变，y 在整条式子里当常数。
        </div>
      </div>
    </div>
  );
}
