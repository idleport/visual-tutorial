import React, {useState} from 'react';
import shell from './lab/lab.module.css';
import styles from './PromiseLab.module.css';

type Status = 'pending' | 'fulfilled' | 'rejected';

const STATUS_TEXT: Record<Status, string> = {
  pending: '等待中',
  fulfilled: '已兑现',
  rejected: '已拒绝',
};

export default function PromiseLab() {
  const [status, setStatus] = useState<Status>('pending');
  const [value, setValue] = useState(42);
  const [reason, setReason] = useState('网络错误');
  const [calls, setCalls] = useState<string[]>([]);

  const settle = (next: Status) => {
    const record: string[] = [`Promise.${next === 'fulfilled' ? 'resolve' : 'reject'}()`];
    if (next === 'fulfilled') {
      record.push(`then(value = ${value}) 被调用`);
      record.push(`finally() 被调用`);
    } else {
      record.push(`catch(reason = "${reason}") 被调用`);
      record.push(`finally() 被调用`);
    }
    setStatus(next);
    setCalls(record);
  };

  const reset = () => {
    setStatus('pending');
    setCalls([]);
  };

  return (
    <section className={shell.lab} aria-label="Promise 状态机实验台">
      <header className={shell.head}>
        <p className={shell.kicker}>Interactive · Promise</p>
        <h3 className={shell.title}>Promise 状态机</h3>
        <p className={shell.subtitle}>
          Promise 只有三种状态。一旦从等待中变成已兑现或已拒绝，就再也不会变回去。
        </p>
      </header>

      <div className={shell.body}>
        <div className={styles.machine}>
          <div className={`${styles.node} ${styles.pending}`}>
            <b>pending</b>
            <span>等待中</span>
          </div>
          <div className={styles.arrows} aria-hidden="true">
            <span>resolve →</span>
            <span>reject →</span>
          </div>
          <div className={styles.terminals}>
            <div className={`${styles.node} ${styles.fulfilled}`}>
              <b>fulfilled</b>
              <span>已兑现</span>
            </div>
            <div className={`${styles.node} ${styles.rejected}`}>
              <b>rejected</b>
              <span>已拒绝</span>
            </div>
          </div>
        </div>

        <div className={shell.controls}>
          <label className={shell.control}>
            <span className={shell.controlTop}>
              <span>兑现的值</span>
            </span>
            <input
              className={styles.input}
              type="number"
              value={value}
              onChange={(event) => setValue(Number(event.target.value))}
              disabled={status !== 'pending'}
            />
          </label>
          <label className={shell.control}>
            <span className={shell.controlTop}>
              <span>拒绝的原因</span>
            </span>
            <input
              className={styles.input}
              type="text"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              disabled={status !== 'pending'}
            />
          </label>
        </div>

        <div className={shell.buttonRow}>
          <button
            type="button"
            className={`${shell.button} ${styles.resolveBtn}`}
            onClick={() => settle('fulfilled')}
            disabled={status !== 'pending'}>
            resolve
          </button>
          <button
            type="button"
            className={`${shell.button} ${styles.rejectBtn}`}
            onClick={() => settle('rejected')}
            disabled={status !== 'pending'}>
            reject
          </button>
          <button type="button" className={shell.ghost} onClick={reset}>
            重置
          </button>
        </div>

        <div className={styles.readouts}>
          <div className={shell.readout}>
            <div className={shell.readoutK}>当前状态</div>
            <div className={`${shell.readoutV} ${styles[status]}`}>{STATUS_TEXT[status]}</div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>then 回调</div>
            <div className={shell.readoutV}>{status === 'fulfilled' ? '已调用' : '未调用'}</div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>catch 回调</div>
            <div className={shell.readoutV}>{status === 'rejected' ? '已调用' : '未调用'}</div>
          </div>
        </div>

        <div className={styles.callList}>
          <p className={styles.callTitle}>回调执行记录</p>
          {calls.length === 0 ? (
            <p className={styles.empty}>点 resolve 或 reject，看看哪些回调会被触发。</p>
          ) : (
            <ol>
              {calls.map((call) => (
                <li key={call}>
                  <code>{call}</code>
                </li>
              ))}
            </ol>
          )}
        </div>

        <p className={shell.note}>
          <code>then</code> 只在兑现时执行，<code>catch</code> 只在拒绝时执行，
          <code>finally</code> 两种情况都会执行。状态一旦落定，再调用 resolve 或 reject 都不会生效。
        </p>
      </div>
    </section>
  );
}
