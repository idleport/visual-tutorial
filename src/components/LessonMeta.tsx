// @ts-ignore CSS Modules are resolved by the Docusaurus bundler, not by tsc.
import styles from './LessonMeta.module.css';

type LessonMetaProps = {
  time?: string;
  level?: string;
  prereq?: string;
  tools?: string;
};

export default function LessonMeta({
  time = '12 分钟',
  level = '直观 + 计算',
  prereq = '一元求导',
  tools = '鼠标 / 触屏',
}: LessonMetaProps) {
  const rows: Array<[string, string]> = [
    ['预计', time],
    ['难度', level],
    ['先修', prereq],
    ['动手', tools],
  ];

  return (
    <dl className={styles.meta}>
      {rows.map(([label, value]) => (
        <div className={styles.item} key={label}>
          <dt className={styles.label}>{label}</dt>
          <dd className={styles.value}>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
