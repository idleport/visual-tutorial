import { useState } from 'react';
import type { ReactNode, SyntheticEvent } from 'react';
// @ts-ignore CSS Modules are resolved by the Docusaurus bundler, not by tsc.
import styles from './Fold.module.css';
import MathText from './MathText';

type FoldProps = {
  summary?: string;
  children: ReactNode;
  defaultOpen?: boolean;
  tone?: 'default' | 'answer';
};

export default function Fold({
  summary = '点开看解答',
  children,
  defaultOpen = false,
  tone = 'default',
}: FoldProps) {
  const [open, setOpen] = useState(defaultOpen);
  const className = `${styles.fold} ${tone === 'answer' ? styles.answer : ''}`.trim();

  return (
    <details
      className={className}
      open={open}
      onToggle={(event: SyntheticEvent<HTMLDetailsElement>) =>
        setOpen(event.currentTarget.open)
      }
    >
      <summary className={styles.summary}><MathText text={summary} /></summary>
      <div className={styles.body}>{children}</div>
    </details>
  );
}
