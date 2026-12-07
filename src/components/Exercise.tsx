import type {ReactNode} from 'react';
// @ts-ignore CSS Modules are resolved by the Docusaurus bundler, not by tsc.
import styles from './Exercise.module.css';
import CodeRunner from './CodeRunner';
import Fold from './Fold';

type ExerciseProps = {
  title: string;
  level?: '基础' | '进阶' | '挑战';
  starter: string;
  hint?: string;
  solution?: string;
  caption?: string;
  expected?: string[];
  children: ReactNode;
};

export default function Exercise({
  title,
  level = '基础',
  starter,
  hint,
  solution,
  caption,
  expected,
  children,
}: ExerciseProps) {
  return (
    <section className={styles.exercise} aria-label={title}>
      <header className={styles.head}>
        <span className={styles.kicker}>Practice</span>
        <h3 className={styles.title}>{title}</h3>
        <span className={styles.level}>{level}</span>
      </header>
      <div className={styles.prompt}>{children}</div>
      <CodeRunner code={starter} title="动手写" caption={caption} expected={expected} />
      {hint ? (
        <Fold summary="卡住了？点开提示">{hint}</Fold>
      ) : null}
      {solution ? (
        <Fold summary="点开看参考答案（先自己写！）" tone="answer">
          <pre className={styles.code}>
            <code>{solution}</code>
          </pre>
        </Fold>
      ) : null}
    </section>
  );
}
