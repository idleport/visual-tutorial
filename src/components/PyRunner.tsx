import React, {useCallback, useEffect, useRef, useState} from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import {PY_PRESETS, type PyPreset} from './pyPresets';
import shell from './lab/lab.module.css';
import styles from './PyRunner.module.css';

/**
 * Python 实验台：在浏览器里真跑 Python。
 *
 * 解释器是 MicroPython 的 WebAssembly 构建（`static/vendor/micropython/`，
 * 约 560 KB，MIT），装在 module worker 里跑，所以死循环不会冻住页面。
 *
 * 三个设计约束：
 *   ① 懒加载 —— 读者不点「运行」就一个字节都不下载，页面首屏不受影响；
 *   ② 超时即杀 —— 主线程掐表，到点 `terminate()`，连 C 层循环都停得掉；
 *   ③ 状态保留 —— 同一个 worker 里连续执行，先定义列表再操作它是可行的；
 *      点「重置解释器」才换一个干净的。
 *
 * MicroPython 不是 CPython：它是子集（`sys.version` 自报 3.4.0），
 * 讲义的示例都验证过；组件右上角把真实版本号显示出来，不假装是 CPython。
 */

const LIMIT_MS = 6000;

type Line = {
  id: number;
  kind: 'out' | 'err' | 'note' | 'raised';
  text: string;
};

type Props = {
  title?: string;
  caption?: string;
  /** 覆盖内置示例（换一讲复用时传自己的片段）。 */
  presets?: PyPreset[];
};

export default function PyRunner({
  title = '在浏览器里跑 Python',
  caption = '解释器就在这个页面里，改完点运行；报错会原样显示 Python 的 traceback。',
  presets = PY_PRESETS,
}: Props) {
  const [presetIndex, setPresetIndex] = useState(0);
  const [source, setSource] = useState(presets[0]?.code ?? '');
  const [lines, setLines] = useState<Line[]>([]);
  const [phase, setPhase] = useState<'idle' | 'loading' | 'ready'>('idle');
  const [running, setRunning] = useState(false);
  const [version, setVersion] = useState('');
  const [elapsed, setElapsed] = useState<number | null>(null);

  const workerRef = useRef<Worker | null>(null);
  const timerRef = useRef<number | null>(null);
  const lineIdRef = useRef(0);
  const pendingRef = useRef<string | null>(null);

  const workerUrl = useBaseUrl('/js/py-runner-worker.mjs');
  const moduleUrl = useBaseUrl('/vendor/micropython/micropython.mjs');
  const wasmUrl = useBaseUrl('/vendor/micropython/micropython.wasm');

  const pushLine = useCallback((kind: Line['kind'], text: string) => {
    lineIdRef.current += 1;
    const id = lineIdRef.current;
    setLines((prev) => [...prev, {id, kind, text}]);
  }, []);

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const killWorker = useCallback(() => {
    clearTimer();
    if (workerRef.current) {
      workerRef.current.terminate();
      workerRef.current = null;
    }
    setPhase('idle');
    setRunning(false);
  }, []);

  useEffect(() => killWorker, [killWorker]);

  /** 建一个 worker 并把示例送进去；ready 之后再执行。 */
  const runWith = useCallback(
    (code: string) => {
      clearTimer();
      setElapsed(null);
      setRunning(true);
      pendingRef.current = code;

      const dispatch = (worker: Worker) => {
        worker.postMessage({type: 'run', code});
        timerRef.current = window.setTimeout(() => {
          pushLine('note', `运行超过 ${LIMIT_MS / 1000} 秒，已强制停止（多半是死循环）。解释器已重置。`);
          killWorker();
          pendingRef.current = null;
        }, LIMIT_MS);
      };

      if (workerRef.current) {
        dispatch(workerRef.current);
        return;
      }

      setPhase('loading');
      pushLine('note', '正在下载并启动解释器（约 560 KB，之后走浏览器缓存）…');

      const worker = new Worker(workerUrl, {type: 'module'});
      workerRef.current = worker;

      worker.onmessage = (event: MessageEvent) => {
        const msg = event.data || {};
        switch (msg.type) {
          case 'ready': {
            setPhase('ready');
            setVersion(String(msg.version ?? ''));
            setLines((prev) => prev.filter((line) => !line.text.startsWith('正在下载')));
            const code2 = pendingRef.current;
            if (code2 !== null) {
              pendingRef.current = null;
              dispatch(worker);
            }
            break;
          }
          case 'out':
            pushLine('out', String(msg.text ?? ''));
            break;
          case 'err':
            pushLine('err', String(msg.text ?? ''));
            break;
          case 'done':
            setRunning(false);
            setElapsed(typeof msg.ms === 'number' ? msg.ms : null);
            clearTimer();
            break;
          case 'raised': {
            setRunning(false);
            setElapsed(typeof msg.ms === 'number' ? msg.ms : null);
            // MicroPython 抛出的 message 本身就是完整 traceback（末行已写异常类型），
            // 再加前缀会重复；只有 message 不是 traceback 时才补类型名。
            const body = String(msg.text ?? '');
            const kind = String(msg.kind ?? 'Error');
            pushLine('raised', body.includes('Traceback') ? body.trimEnd() : `${kind}: ${body}`);
            clearTimer();
            break;
          }
          case 'fatal':
            setRunning(false);
            clearTimer();
            pushLine('raised', `解释器没能启动：${String(msg.text ?? '')}`);
            killWorker();
            break;
          default:
            break;
        }
      };

      worker.onerror = () => {
        pushLine('raised', 'worker 加载失败。若你用的是旧版 Firefox，可能是浏览器不支持 module worker。');
        killWorker();
      };

      worker.postMessage({type: 'init', moduleUrl, wasmUrl});
    },
    [killWorker, moduleUrl, pushLine, wasmUrl, workerUrl],
  );

  const run = () => {
    if (running) return;
    runWith(source);
  };

  const stop = () => {
    pushLine('note', '已手动停止，解释器已重置（之前定义的变量都没了）。');
    killWorker();
    pendingRef.current = null;
  };

  const resetInterpreter = () => {
    killWorker();
    pendingRef.current = null;
    setLines([]);
    setElapsed(null);
    setVersion('');
    lineIdRef.current = 0;
  };

  const pickPreset = (index: number) => {
    setPresetIndex(index);
    setSource(presets[index]?.code ?? '');
  };

  const restore = () => {
    setSource(presets[presetIndex]?.code ?? '');
  };

  return (
    <section className={shell.lab} aria-label={title}>
      <header className={shell.head}>
        <p className={shell.kicker}>Python · 实测可运行</p>
        <h3 className={shell.title}>{title}</h3>
        <p className={shell.subtitle}>{caption}</p>
      </header>

      <div className={shell.body}>
        <div className={styles.presetRow} role="group" aria-label="示例代码">
          {presets.map((preset, index) => (
            <button
              key={preset.label}
              type="button"
              className={`${styles.chip} ${index === presetIndex ? styles.chipActive : ''}`}
              onClick={() => pickPreset(index)}
              aria-pressed={index === presetIndex}>
              {preset.label}
            </button>
          ))}
        </div>

        <div className={styles.panels}>
          <div className={styles.codePanel}>
            <div className={styles.panelHead}>
              <span>Python · 可以改</span>
              <span className={styles.hintSmall}>
                {phase === 'idle' ? '首次运行才加载解释器' : 'MicroPython'}
              </span>
            </div>
            <textarea
              className={styles.editor}
              value={source}
              onChange={(event) => setSource(event.target.value)}
              spellCheck={false}
              aria-label="可编辑的 Python 代码"
            />
          </div>

          <div className={styles.consolePanel}>
            <div className={styles.panelHead}>
              <span>输出</span>
              <span className={styles.dotGroup} aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
            </div>
            <div className={styles.console} aria-live="polite">
              {lines.length === 0 ? (
                <span className={styles.prompt}>
                  {running ? '启动解释器…' : '点「运行 Python」看看会打印什么'}
                </span>
              ) : null}
              {lines.map((line) => (
                <div
                  key={line.id}
                  className={`${styles.outputLine} ${
                    line.kind === 'raised'
                      ? styles.raisedLine
                      : line.kind === 'err'
                        ? styles.errLine
                        : line.kind === 'note'
                          ? styles.noteLine
                          : ''
                  }`}>
                  <span className={styles.caret}>
                    {line.kind === 'raised' || line.kind === 'err' ? '!' : line.kind === 'note' ? '·' : '›'}
                  </span>
                  <span className={styles.outputText}>{line.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className={shell.buttonRow}>
          <button
            type="button"
            className={shell.button}
            onClick={run}
            disabled={running}>
            {running ? (phase === 'loading' ? '启动中…' : '运行中…') : '运行 Python'}
          </button>
          {running ? (
            <button type="button" className={`${shell.button} ${shell.ghost}`} onClick={stop}>
              停止
            </button>
          ) : null}
          {!running && lines.length > 0 ? (
            <button type="button" className={`${shell.button} ${shell.ghost}`} onClick={() => setLines([])}>
              清空输出
            </button>
          ) : null}
          {source !== (presets[presetIndex]?.code ?? '') ? (
            <button type="button" className={`${shell.button} ${shell.ghost}`} onClick={restore}>
              恢复示例
            </button>
          ) : null}
          {phase === 'ready' || lines.length > 0 ? (
            <button type="button" className={`${shell.button} ${shell.ghost}`} onClick={resetInterpreter}>
              重置解释器
            </button>
          ) : null}
          <span className={styles.sandboxNote}>代码在你的浏览器里跑，不会上传</span>
        </div>

        <dl className={styles.facts}>
          <div className={styles.fact}>
            <dt>运行时</dt>
            <dd>{version || '尚未启动'}</dd>
          </div>
          <div className={styles.fact}>
            <dt>耗时</dt>
            <dd>{elapsed === null ? '—' : `${elapsed} ms`}</dd>
          </div>
          <div className={styles.fact}>
            <dt>体积</dt>
            <dd>约 560 KB（.wasm + 胶水代码）</dd>
          </div>
        </dl>

        <p className={styles.caveat}>
          MicroPython 是 CPython 的<strong>子集</strong>：内置的列表、字典、切片、
          推导式、异常、f-string 都在，但<strong>第三方库装不了</strong>
          （<code>numpy</code>、<code>pandas</code> 这类跑不了），部分 3.10+ 语法也不支持。
          讲到这里用到的写法都实测过；超出范围的代码请在本机 <code>python3</code> 里跑。
        </p>
      </div>
    </section>
  );
}
