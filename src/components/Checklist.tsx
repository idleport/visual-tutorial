import { useEffect, useState } from 'react';
// @ts-ignore CSS Modules are resolved by the Docusaurus bundler, not by tsc.
import styles from './Checklist.module.css';
import MathText from './MathText';

type ChecklistProps = {
  items: string[];
  storageKey?: string;
  title?: string;
};

const DEFAULT_TITLE = '学习清单 · 打勾才算真的会';

export default function Checklist({
  items,
  storageKey,
  title = DEFAULT_TITLE,
}: ChecklistProps) {
  const key = `pd:${storageKey ?? `partial-derivatives-checklist-${items.length}`}`;
  const [checked, setChecked] = useState<boolean[]>(() => items.map(() => false));
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let next = items.map(() => false);
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length === items.length) {
          next = parsed.map((value) => value === true);
        }
      }
    } catch {
      /* 本地存储不可用（隐私模式/配额）时，保持未勾选 */
    }
    setChecked(next);
    setReady(true);
  }, [key, items.length]);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(key, JSON.stringify(checked));
    } catch {
      /* 写入失败不影响本次阅读 */
    }
  }, [checked, ready, key]);

  if (items.length === 0) {
    return null;
  }

  const flags = checked.length === items.length ? checked : items.map(() => false);
  const done = flags.reduce((count, flag) => count + (flag ? 1 : 0), 0);
  const total = items.length;
  const percent = Math.round((done / total) * 100);

  const toggle = (index: number) => {
    setChecked((prev) => {
      const base = prev.length === items.length ? prev : items.map(() => false);
      return base.map((flag, i) => (i === index ? !flag : flag));
    });
  };

  const clear = () => {
    setChecked(items.map(() => false));
  };

  return (
    <div className={styles.card}>
      <div className={styles.head}>
        <p className={styles.title}>{title}</p>
        <div className={styles.progressRow}>
          <div
            className={styles.track}
            role="progressbar"
            aria-valuenow={done}
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuetext={`${done} / ${total} 已完成`}
            aria-label="学习清单完成进度"
          >
            <span className={styles.bar} style={{ width: `${percent}%` }} />
          </div>
          <span className={styles.count}>
            {done} / {total} 已完成
          </span>
        </div>
      </div>

      <ul className={styles.list}>
        {items.map((item, index) => (
          <li className={styles.item} key={`${index}-${item}`}>
            <label className={styles.row}>
              <input
                className={styles.checkbox}
                type="checkbox"
                checked={flags[index] ?? false}
                onChange={() => toggle(index)}
              />
              <span className={flags[index] ? styles.doneText : styles.text}>
                <MathText text={item} />
              </span>
            </label>
          </li>
        ))}
      </ul>

      <div className={styles.footer}>
        <button
          type="button"
          className={styles.reset}
          onClick={clear}
          disabled={done === 0}
        >
          全部清除
        </button>
        <span className={styles.hint}>进度只保存在本机浏览器</span>
      </div>
    </div>
  );
}
