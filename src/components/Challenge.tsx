import { useRef, useState } from 'react';
import type { ReactNode } from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
// @ts-ignore CSS Modules are resolved by the Docusaurus bundler, not by tsc.
import styles from './Challenge.module.css';

export type ChallengeTest = {
  label?: string;
  /** 在该测试里追加执行的代码（可调用读者定义的函数）。 */
  setup?: string;
  /** 期望的控制台输出（按顺序，逐行比对）。 */
  expected: string[];
};

type ChallengeProps = {
  title: string;
  level?: '入门' | '基础' | '进阶' | '挑战';
  starter: string;
  tests: ChallengeTest[];
  hints?: string[];
  solution?: string;
  caption?: string;
  children: ReactNode;
};

type Line = { text: string; kind: 'log' | 'error' };
type Status = 'idle' | 'pending' | 'pass' | 'fail';
type Result = { status: Status; actual: string[] };

const LIMIT_MS = 3000;

function normalize(lines: string[]): string[] {
  const out = lines.map((s) => s.replace(/\s+$/, ''));
  while (out.length > 0 && out[out.length - 1] === '') out.pop();
  return out;
}
function sameLines(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((v, i) => v === b[i]);
}

function Details({
  summary,
  children,
  answer,
}: {
  summary: string;
  children: ReactNode;
  answer?: boolean;
}) {
  return (
    <details className={`${styles.details} ${answer ? styles.detailsAnswer : ''}`}>
      <summary className={styles.summary}>{summary}</summary>
      <div className={styles.detailsBody}>{children}</div>
    </details>
  );
}

export default function Challenge({
  title,
  level = '入门',
  starter,
  tests,
  hints = [],
  solution,
  caption,
  children,
}: ChallengeProps) {
  const workerUrl = useBaseUrl('/js/code-runner-worker.js');
  const [source, setSource] = useState(starter);
  const [busy, setBusy] = useState(false);
  const [lines, setLines] = useState<Line[]>([]);
  const [timedOut, setTimedOut] = useState(false);
  const [checked, setChecked] = useState(false);
  const [results, setResults] = useState<Result[]>(() =>
    tests.map(() => ({ status: 'idle', actual: [] })),
  );
  const runIdRef = useRef(0);

  const runOnce = (code: string): Promise<{ lines: Line[]; timedOut: boolean }> =>
    new Promise((resolve) => {
      const worker = new Worker(workerUrl);
      const acc: Line[] = [];
      let settled = false;
      const timer = window.setTimeout(() => finish(true), LIMIT_MS + 600);
      function finish(timedOut: boolean) {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        try {
          worker.terminate();
        } catch {
          /* ignore */
        }
        resolve({ lines: acc, timedOut });
      }
      worker.onmessage = (event: MessageEvent<{type: string; text?: string}>) => {
        const msg = event.data;
        if (msg.type === 'done') {
          finish(false);
          return;
        }
        acc.push({ text: msg.text ?? '', kind: msg.type === 'error' ? 'error' : 'log' });
      };
      worker.onerror = () => finish(true);
      worker.postMessage(code);
    });

  const run = async (mode: 'run' | 'check') => {
    if (busy) return;
    const myRun = ++runIdRef.current;
    setBusy(true);
    setTimedOut(false);
    setChecked(false);
    try {
      if (mode === 'run') {
        setResults(tests.map(() => ({ status: 'idle', actual: [] })));
        setLines([]);
        const setup = tests[0]?.setup;
        const r = await runOnce(setup ? `${source}\n${setup}` : source);
        if (myRun !== runIdRef.current) return;
        setLines(r.lines);
        setTimedOut(r.timedOut);
      } else {
        const res: Result[] = tests.map(() => ({ status: 'pending', actual: [] }));
        setResults(res.slice());
        setLines([]);
        for (let i = 0; i < tests.length; i++) {
          const setup = tests[i].setup;
          const r = await runOnce(setup ? `${source}\n${setup}` : source);
          if (myRun !== runIdRef.current) return;
          const got = normalize(r.lines.filter((l) => l.kind !== 'error').map((l) => l.text));
          const hasError = r.lines.some((l) => l.kind === 'error');
          const pass = !hasError && !r.timedOut && sameLines(got, normalize(tests[i].expected));
          res[i] = { status: pass ? 'pass' : 'fail', actual: r.lines.map((l) => l.text) };
          setResults(res.slice());
          setLines(r.lines);
          setTimedOut(r.timedOut);
        }
        setChecked(true);
      }
    } finally {
      if (myRun === runIdRef.current) setBusy(false);
    }
  };

  const reset = () => {
    runIdRef.current++;
    setBusy(false);
    setSource(starter);
    setLines([]);
    setTimedOut(false);
    setChecked(false);
    setResults(tests.map(() => ({ status: 'idle', actual: [] })));
  };

  const passCount = results.filter((r) => r.status === 'pass').length;

  return (
    <section className={styles.challenge} aria-label={title}>
      <div className={styles.grid}>
        <div className={styles.left}>
          <div className={styles.badgeRow}>
            <span className={styles.badge}>挑战</span>
            <span className={styles.level}>{level}</span>
          </div>
          <h2 className={styles.title}>{title}</h2>
          {caption ? <p className={styles.caption}>{caption}</p> : null}
          <div className={styles.prompt}>{children}</div>
          {hints.length > 0 ? (
            <div className={styles.hints}>
              {hints.map((h, i) => (
                <Details key={i} summary={`提示 ${i + 1}`}>
                  {h}
                </Details>
              ))}
            </div>
          ) : null}
          {solution ? (
            <Details summary="参考答案（先自己写！）" answer>
              <pre className={styles.solution}>
                <code>{solution}</code>
              </pre>
            </Details>
          ) : null}
        </div>

        <div className={styles.right}>
          <div className={styles.editorHead}>
            <span className={styles.dot} />
            <span>代码 · 可以改</span>
          </div>
          <textarea
            className={styles.editor}
            value={source}
            onChange={(e) => setSource(e.target.value)}
            spellCheck={false}
            aria-label="可编辑的代码"
          />
          <div className={styles.toolbar}>
            <button type="button" className={styles.runBtn} onClick={() => run('run')} disabled={busy}>
              {busy ? '运行中…' : '▶ 运行代码'}
            </button>
            <button type="button" className={styles.checkBtn} onClick={() => run('check')} disabled={busy}>
              {busy ? '检查中…' : '检查'}
            </button>
            <button type="button" className={styles.ghostBtn} onClick={reset} disabled={busy}>
              重置
            </button>
          </div>

          <div className={styles.consoleHead}>控制台</div>
          <div className={styles.console} aria-live="polite">
            {lines.length === 0 ? (
              <span className={styles.consoleHint}>
                {busy ? '运行中…' : '点「运行代码」看输出，或点「检查」自动判对错'}
              </span>
            ) : (
              lines.map((l, i) => (
                <div key={i} className={l.kind === 'error' ? styles.errorLine : styles.logLine}>
                  <span className={styles.caret}>›</span>
                  <span>{l.text}</span>
                </div>
              ))
            )}
            {timedOut ? (
              <div className={styles.errorLine}>
                <span className={styles.caret}>›</span>
                <span>运行超过 3 秒，已停止。检查是不是写了死循环或漏了 await。</span>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <div className={styles.testsSection}>
        <div className={styles.testsBar}>
          <span className={styles.testsHead}>测试用例</span>
          {checked ? (
            <span className={styles.score}>
              通过 {passCount} / {tests.length}
            </span>
          ) : null}
        </div>
        <div className={styles.testsWrap}>
          <table className={styles.tests}>
            <thead>
              <tr>
                <th>测试</th>
                <th>输入 / 调用</th>
                <th>预期输出</th>
                <th>实际输出</th>
                <th>状态</th>
              </tr>
            </thead>
            <tbody>
              {tests.map((t, i) => {
                const r = results[i] ?? { status: 'idle' as Status, actual: [] as string[] };
                const mark =
                  r.status === 'pass'
                    ? '✅'
                    : r.status === 'fail'
                      ? '❌'
                      : r.status === 'pending'
                        ? '…'
                        : '—';
                return (
                  <tr key={i}>
                    <td className={styles.tcName}>
                      测试 #{i + 1}
                      {t.label ? <small>（{t.label}）</small> : null}
                    </td>
                    <td>
                      <span className={styles.codeText}>{t.setup ?? '—'}</span>
                    </td>
                    <td className={styles.expect}>{t.expected.join(' / ')}</td>
                    <td className={styles.actual}>
                      {r.actual.length > 0 ? r.actual.join(' / ') : '—'}
                    </td>
                    <td className={styles.status}>{mark}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
