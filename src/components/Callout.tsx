// @ts-ignore CSS Modules are resolved by the Docusaurus bundler, not by tsc.
import styles from './Callout.module.css';
import type { ReactNode } from 'react';

type CalloutVariant = 'insight' | 'define' | 'try' | 'pitfall' | 'story';

type CalloutProps = {
  variant?: CalloutVariant;
  title?: string;
  children: ReactNode;
};

const BADGES: Record<CalloutVariant, { mark: string; label: string }> = {
  insight: { mark: '✦', label: '直观' },
  define: { mark: '∂', label: '定义' },
  try: { mark: '↗', label: '动手' },
  pitfall: { mark: '!', label: '易错' },
  story: { mark: '“', label: '类比' },
};

export default function Callout({
  variant = 'insight',
  title,
  children,
}: CalloutProps) {
  const badge = BADGES[variant] ?? BADGES.insight;

  return (
    <aside
      className={`${styles.callout} ${styles[variant]}`}
      data-variant={variant}
      aria-label={`${badge.label}提示`}
    >
      <div className={styles.rail} aria-hidden="true">
        <span className={styles.mark}>{badge.mark}</span>
        <span className={styles.label}>{badge.label}</span>
      </div>
      <div className={styles.body}>
        {title ? <p className={styles.title}>{title}</p> : null}
        <div className={styles.content}>{children}</div>
      </div>
    </aside>
  );
}
