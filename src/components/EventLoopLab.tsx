import React, {useEffect, useState} from 'react';
import shell from './lab/lab.module.css';
import styles from './EventLoopLab.module.css';

type TaskKind = 'sync' | 'micro' | 'macro';

type Task = {
  id: number;
  kind: TaskKind;
  label: string;
};

type LoopState = {
  stack: Task[];
  micro: Task[];
  macro: Task[];
  log: Task[];
  seq: number;
};

const emptyState: LoopState = {stack: [], micro: [], macro: [], log: [], seq: 0};

const KIND_NAME: Record<TaskKind, string> = {
  sync: '同步',
  micro: '微任务',
  macro: '宏任务',
};

const SAMPLE: Array<{kind: TaskKind; label: string}> = [
  {kind: 'sync', label: "console.log('1')"},
  {kind: 'macro', label: "setTimeout(() => log('2'))"},
  {kind: 'micro', label: "Promise.then(() => log('3'))"},
  {kind: 'sync', label: "console.log('4')"},
];

function Queue({
  title,
  hint,
  kind,
  tasks,
}: {
  title: string;
  hint: string;
  kind: TaskKind;
  tasks: Task[];
}) {
  return (
    <div className={`${styles.queue} ${styles[kind]}`}>
      <div className={styles.queueHead}>
        <span className={styles.queueTitle}>{title}</span>
        <span className={styles.queueCount}>{tasks.length}</span>
      </div>
      <p className={styles.queueHint}>{hint}</p>
      <div className={styles.queueBody}>
        {tasks.length === 0 ? (
          <span className={styles.empty}>空</span>
        ) : (
          tasks.map((task) => (
            <span key={task.id} className={styles.task}>
              <b>{task.id}</b> {task.label}
            </span>
          ))
        )}
      </div>
    </div>
  );
}

export default function EventLoopLab() {
  const [state, setState] = useState<LoopState>(emptyState);
  const [playing, setPlaying] = useState(false);

  const allDone =
    state.stack.length === 0 && state.micro.length === 0 && state.macro.length === 0;

  const add = (kind: TaskKind) => {
    setState((prev) => {
      const seq = prev.seq + 1;
      const label =
        kind === 'sync'
          ? `console.log(${seq})`
          : kind === 'micro'
            ? `Promise.then(${seq})`
            : `setTimeout(${seq})`;
      const task: Task = {id: seq, kind, label};
      return {
        seq,
        log: prev.log,
        stack: kind === 'sync' ? [...prev.stack, task] : prev.stack,
        micro: kind === 'micro' ? [...prev.micro, task] : prev.micro,
        macro: kind === 'macro' ? [...prev.macro, task] : prev.macro,
      };
    });
  };

  const step = () => {
    setState((prev) => {
      if (prev.stack.length > 0) {
        const [task, ...rest] = prev.stack;
        return {...prev, stack: rest, log: [...prev.log, task]};
      }
      if (prev.micro.length > 0) {
        const [task, ...rest] = prev.micro;
        return {...prev, micro: rest, log: [...prev.log, task]};
      }
      if (prev.macro.length > 0) {
        const [task, ...rest] = prev.macro;
        return {...prev, macro: rest, log: [...prev.log, task]};
      }
      return prev;
    });
  };

  const loadSample = () => {
    let seq = 0;
    const tasks = SAMPLE.map((item) => ({...item, id: ++seq}));
    setState({
      seq,
      stack: tasks.filter((t) => t.kind === 'sync'),
      micro: tasks.filter((t) => t.kind === 'micro'),
      macro: tasks.filter((t) => t.kind === 'macro'),
      log: [],
    });
    setPlaying(false);
  };

  const reset = () => {
    setPlaying(false);
    setState(emptyState);
  };

  useEffect(() => {
    if (!playing) return;
    if (allDone) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(step, 650);
    return () => window.clearTimeout(timer);
  }, [playing, state, allDone]);

  return (
    <section className={shell.lab} aria-label="事件循环模拟器">
      <header className={shell.head}>
        <p className={shell.kicker}>Interactive · Event Loop</p>
        <h3 className={shell.title}>事件循环模拟器</h3>
        <p className={shell.subtitle}>
          把任务放进不同队列，再单步执行。观察同步任务、微任务、宏任务谁先谁后。
        </p>
      </header>

      <div className={shell.body}>
        <div className={shell.buttonRow}>
          <button type="button" className={`${shell.button} ${styles.syncBtn}`} onClick={() => add('sync')}>
            加同步任务
          </button>
          <button type="button" className={`${shell.button} ${styles.microBtn}`} onClick={() => add('micro')}>
            加微任务
          </button>
          <button type="button" className={`${shell.button} ${styles.macroBtn}`} onClick={() => add('macro')}>
            加宏任务
          </button>
          <button type="button" className={shell.ghost} onClick={step} disabled={allDone}>
            单步执行
          </button>
          <button
            type="button"
            className={shell.ghost}
            onClick={() => setPlaying((v) => !v)}
            disabled={allDone}>
            {playing ? '暂停' : '自动播放'}
          </button>
          <button type="button" className={shell.ghost} onClick={loadSample}>
            加载示例
          </button>
          <button type="button" className={shell.ghost} onClick={reset}>
            重置
          </button>
        </div>

        <div className={styles.queues}>
          <Queue title="调用栈" hint="同步任务，立即执行" kind="sync" tasks={state.stack} />
          <Queue
            title="微任务队列"
            hint="Promise.then，栈空后清空"
            kind="micro"
            tasks={state.micro}
          />
          <Queue
            title="宏任务队列"
            hint="setTimeout，每次取一个"
            kind="macro"
            tasks={state.macro}
          />
        </div>

        <div className={styles.logWrap}>
          <p className={styles.logTitle}>执行顺序</p>
          {state.log.length === 0 ? (
            <p className={styles.empty}>还没有任务被执行。点「单步执行」或「加载示例」试试。</p>
          ) : (
            <ol className={styles.log}>
              {state.log.map((task, index) => (
                <li key={task.id} className={styles.logItem}>
                  <span className={styles.logNo}>{index + 1}</span>
                  <code>{task.label}</code>
                  <span className={`${styles.logBadge} ${styles[task.kind]}`}>
                    {KIND_NAME[task.kind]}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </div>

        <p className={shell.note}>
          规则：同步代码先跑完；然后清空全部微任务；再取一个宏任务执行，接着又清空微任务。
          因此示例的顺序是 <code>1 → 4 → 3 → 2</code>，而不是代码书写的顺序。
        </p>
      </div>
    </section>
  );
}
