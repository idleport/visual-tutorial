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
};

const LIMIT_MS = 3000;

export default function CodeRunner({
  code,
  title = '点运行，看控制台',
  caption,
}: CodeRunnerProps) {
  const [source, setSource] = useState(code);
  const [lines, setLines] = useState<OutputLine[]>([]);
  const [running, setRunning] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const workerRef = useRef<Worker | null>(null);
  const timerRef = useRef<number | null>(null);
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

  const run = () => {
    stop();
    setLines([]);
    setTimedOut(false);
    setRunning(true);

    const worker = new Worker(workerUrl);
    workerRef.current = worker;

    worker.onmessage = (event: MessageEvent<{type: string; text?: string; time?: number}>) => {
      const msg = event.data;
      if (msg.type === 'done') {
        setRunning(false);
        stop();
        return;
      }
      setLines((prev) => [
        ...prev,
        {
          text: msg.text ?? '',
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
      stop();
    }, LIMIT_MS);
  };

  const clear = () => {
    stop();
    setLines([]);
    setTimedOut(false);
    setRunning(false);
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
          <button type="button" className={shell.button} onClick={run} disabled={running}>
            {running ? '运行中…' : lines.length > 0 ? '再运行一次' : '运行'}
          </button>
          {lines.length > 0 && !running ? (
            <button type="button" className={shell.ghost} onClick={clear}>
              清空
            </button>
          ) : null}
          <span className={styles.sandboxNote}>代码在自己的浏览器里运行，不会上传</span>
        </div>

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
