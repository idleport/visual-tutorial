import React, {useEffect, useRef, useState} from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import shell from './lab/lab.module.css';
import styles from './CodeRunner.module.css';

type OutputLine = {
  text: string;
  time: number;
  kind: 'log' | 'error';
  step: number;
};

type CodeRunnerProps = {
  code: string;
  title?: string;
  caption?: string;
  /** 期望的控制台输出（按顺序）。提供后会显示「检查答案」按钮并自动判对错。 */
  expected?: string[];
  checkLabel?: string;
};

type Verdict = {pass: boolean; detail?: string} | null;

const LIMIT_MS = 3000;

function normalize(lines: string[]): string[] {
  const out = lines.map((s) => s.replace(/\s+$/, ''));
  while (out.length > 0 && out[out.length - 1] === '') out.pop();
  return out;
}

function sameLines(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((v, i) => v === b[i]);
}

export default function CodeRunner({
  code,
  title = '点运行，看控制台',
  caption,
  expected,
  checkLabel = '检查答案',
}: CodeRunnerProps) {
  const [source, setSource] = useState(code);
  const [lines, setLines] = useState<OutputLine[]>([]);
  const [running, setRunning] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [verdict, setVerdict] = useState<Verdict>(null);
  const workerRef = useRef<Worker | null>(null);
  const timerRef = useRef<number | null>(null);
  const collectedRef = useRef<string[]>([]);
  const intentRef = useRef<'run' | 'check'>('run');
  const workerUrl = useBaseUrl('/js/code-runner-worker.js');

  const stop = () => {
    if (workerRef.current) {
      workerRef.current.terminate();
      workerRef.current = null;
    }
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => stop, []);

  const run = (intent: 'run' | 'check' = 'run') => {
    stop();
    setLines([]);
    setTimedOut(false);
    setRunning(true);
    setVerdict(null);
    collectedRef.current = [];
    intentRef.current = intent;

    const worker = new Worker(workerUrl);
    workerRef.current = worker;

    worker.onmessage = (event: MessageEvent<{type: string; text?: string; time?: number}>) => {
      const msg = event.data;
      if (msg.type === 'done') {
        setRunning(false);
        stop();
        if (intentRef.current === 'check' && expected) {
          const got = normalize(collectedRef.current);
          const want = normalize(expected);
          const pass = sameLines(got, want);
          let detail: string | undefined;
          if (!pass) {
            const n = Math.max(got.length, want.length);
            for (let i = 0; i < n; i++) {
              if ((got[i] ?? '') !== (want[i] ?? '')) {
                detail = `第 ${i + 1} 行：期望「${want[i] ?? '（无）'}」，你的输出「${got[i] ?? '（无）'}」`;
                break;
              }
            }
          }
          setVerdict({pass, detail});
        }
        return;
      }
      const text = msg.text ?? '';
      collectedRef.current.push(text);
      setLines((prev) => [
        ...prev,
        {
          text,
          time: msg.time ?? 0,
          kind: msg.type === 'error' ? 'error' : 'log',
          step: prev.length + 1,
        },
      ]);
    };

    worker.onerror = () => {
      setRunning(false);
      setTimedOut(true);
      stop();
    };

    worker.postMessage(source);

    timerRef.current = window.setTimeout(() => {
      setRunning(false);
      setTimedOut(true);
      if (intentRef.current === 'check' && expected) {
        setVerdict({pass: false, detail: '运行超过 3 秒仍未结束，检查是不是写了死循环或漏了 await。'});
      }
      stop();
    }, LIMIT_MS);
  };

  const clear = () => {
    stop();
    setLines([]);
    setTimedOut(false);
    setRunning(false);
    setVerdict(null);
    collectedRef.current = [];
  };

  return (
    <section className={shell.lab} aria-label={title}>
      <header className={shell.head}>
        <p className={shell.kicker}>Try it</p>
        <h3 className={shell.title}>{title}</h3>
        {caption ? <p className={shell.subtitle}>{caption}</p> : null}
      </header>

      <div className={shell.body}>
        <div className={styles.panels}>
          <div className={styles.codePanel}>
            <div className={styles.panelHead}>
              <span>代码 · 可以改</span>
              <span className={styles.hintSmall}>改完点运行</span>
            </div>
            <textarea
              className={styles.editor}
              value={source}
              onChange={(event) => setSource(event.target.value)}
              spellCheck={false}
              aria-label="可编辑的 JavaScript 代码"
            />
          </div>

          <div className={styles.consolePanel}>
            <div className={styles.panelHead}>
              <span>控制台</span>
              <span className={styles.dotGroup} aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
            </div>
            <div className={styles.console} aria-live="polite">
              {lines.length === 0 && !timedOut ? (
                <span className={styles.prompt}>
                  {running ? '运行中…' : '点「运行」看看会打印什么'}
                </span>
              ) : null}
              {lines.map((line) => (
                <div
                  key={line.step}
                  className={`${styles.outputLine} ${
                    line.kind === 'error' ? styles.errorLine : ''
                  }`}>
                  <span className={styles.caret}>›</span>
                  <span className={styles.outputText}>{line.text}</span>
                </div>
              ))}
              {timedOut ? (
                <div className={styles.errorLine}>
                  <span className={styles.caret}>›</span>
                  <span>运行超过 {LIMIT_MS / 1000} 秒，已停止。检查是不是写了死循环。</span>
                </div>
              ) : null}
            </div>
          </div>
        </div>

        <div className={shell.buttonRow}>
          <button type="button" className={shell.button} onClick={() => run('run')} disabled={running}>
            {running ? '运行中…' : lines.length > 0 ? '再运行一次' : '运行'}
          </button>
          {expected ? (
            <button
              type="button"
              className={`${shell.button} ${styles.checkBtn}`}
              onClick={() => run('check')}
              disabled={running}>
              {running ? '运行中…' : checkLabel}
            </button>
          ) : null}
          {lines.length > 0 && !running ? (
            <button type="button" className={shell.ghost} onClick={clear}>
              清空
            </button>
          ) : null}
          <span className={styles.sandboxNote}>代码在自己的浏览器里运行，不会上传</span>
        </div>

        {expected ? (
          <div
            className={`${styles.verdict} ${
              verdict ? (verdict.pass ? styles.pass : styles.fail) : ''
            }`}
            aria-live="polite">
            {!verdict
              ? `写完点「${checkLabel}」自动判对错。`
              : verdict.pass
                ? '✅ 通过！输出与预期一致。'
                : `❌ 还不完全对。${verdict.detail ?? '再核对一下输出的顺序和内容。'}`}
          </div>
        ) : null}

        {lines.length > 0 ? (
          <div className={styles.flowWrap}>
            <p className={styles.flowTitle}>执行过程 · 按出现顺序</p>
            <div className={styles.flow}>
              <div className={styles.flowTrack} />
              {lines.map((line, index) => {
                // 等距排布，保证顺序清晰；时间显示与上一步的间隔。
                const left = ((index + 0.5) / lines.length) * 100;
                const prev = index === 0 ? line.time : lines[index - 1].time;
                const gap = Math.max(0, line.time - prev);
                const timeLabel = index === 0 ? '起点' : `+${gap}ms`;
                return (
                  <div
                    key={line.step}
                    className={`${styles.flowNode} ${line.kind === 'error' ? styles.flowError : ''}`}
                    style={{left: `${left}%`}}>
                    <span className={styles.flowDot} />
                    <span className={styles.flowStep}>{line.step}</span>
                    <span className={styles.flowText} title={line.text}>
                      {line.text}
                    </span>
                    <span className={styles.flowTime}>{timeLabel}</span>
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
