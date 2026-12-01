import type {ReactNode} from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';
import HeroSurface from '@site/src/components/HeroSurface';
import {
  courseCatalog,
  labs,
  modules,
} from '@site/src/data/course';

import styles from './index.module.css';

const allCatalogCourses = [...courseCatalog.math, ...courseCatalog.cs];
const catalogByHref = new Map(allCatalogCourses.map((course) => [course.href, course]));
const availableCourses = modules.map((module) => ({
  module,
  catalog: catalogByHref.get(module.href),
}));
// 与课程卡片上的「N 讲」口径一致：导览页也计入站内讲数。
const totalLessons = modules.reduce((sum, module) => sum + module.count, 0);

const featuredLabNames = [
  '切片实验台',
  '梯度下降实验台',
  '数组切片实验台',
  '缓存命中实验台',
];
const featuredLabs = featuredLabNames.flatMap((name) => {
  const lab = labs.find((item) => item.name === name);
  return lab ? [lab] : [];
});

const plannedGroups = [
  {
    title: '数学',
    accent: 'math',
    courses: courseCatalog.math.filter((course) => course.status === 'coming-soon'),
  },
  {
    title: '计算机',
    accent: 'cs',
    courses: courseCatalog.cs.filter((course) => course.status === 'coming-soon'),
  },
] as const;

function Hero() {
  return (
    <header className={styles.hero}>
      <div className={styles.heroGlow} aria-hidden="true" />
      <div className={clsx('container', styles.heroInner)}>
        <div className={styles.heroCopy}>
          <Heading as="h1" className={styles.heroTitle}>
            抽象的原理，
            <br />
            动手做一次就明白
          </Heading>
          <p className={styles.heroLead}>
            高等数学、机器学习、Python 数据科学工具和计算机组成原理已上线。
            每一讲都从直觉开始，再用可交互实验验证。
          </p>
          <div className={styles.heroActions}>
            <Link className={styles.primaryBtn} to="/docs/slice">
              从偏导数第一课开始
            </Link>
            <a className={styles.ghostBtn} href="#available">
              查看已上线课程
            </a>
          </div>
          <ul className={styles.heroFacts} aria-label="站点内容统计">
            <li>
              <strong>{modules.length}</strong> 门课程已上线
            </li>
            <li>
              <strong>{totalLessons}</strong> 讲
            </li>
            <li>
              <strong>{labs.length}</strong> 个交互实验
            </li>
          </ul>
        </div>

        <figure className={styles.heroStage}>
          <HeroSurface />
          <figcaption className={styles.stageCaption}>
            <span>z = x² − y²</span>
            <span>拖动旋转曲面，观察两条切片</span>
          </figcaption>
        </figure>
      </div>
    </header>
  );
}

function SectionHead({
  id,
  title,
  desc,
}: {
  id: string;
  title: string;
  desc: string;
}) {
  return (
    <div className={styles.sectionHead}>
      <Heading as="h2" id={id} className={styles.sectionTitle}>
        {title}
      </Heading>
      <p className={styles.sectionDesc}>{desc}</p>
    </div>
  );
}

function AvailableCourses() {
  return (
    <section id="available" className={styles.availableBand} aria-labelledby="available-title">
      <div className="container">
        <SectionHead
          id="available-title"
          title="现在开始"
          desc="四门课程已上线。从第一讲顺序学习，或按兴趣直接进入；先修要求写在每张卡片底部。"
        />
        <div className={styles.courseGrid}>
          {availableCourses.map(({module, catalog}) => {
            const prereq = catalog?.prereq.length
              ? `先修：${catalog.prereq.join('、')}`
              : '无需先修';
            return (
              <Link
                key={module.key}
                to={module.href}
                className={`${styles.courseCard} ${styles[module.accent]}`}>
                <div className={styles.courseTop}>
                  <span className={styles.courseSymbol} aria-hidden="true">
                    {module.symbol}
                  </span>
                  <span className={styles.courseCount}>
                    {module.count} {module.unit}
                  </span>
                </div>
                <h3 className={styles.courseTitle}>{module.title}</h3>
                <p className={styles.courseSubtitle}>{module.subtitle}</p>
                <p className={styles.courseDesc}>{catalog?.desc ?? module.desc}</p>
                <div className={styles.courseFooter}>
                  <span className={styles.coursePrereq}>{prereq}</span>
                  <span className={styles.courseAction}>进入课程</span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function LabShowcase() {
  return (
    <section className={styles.labBand} aria-labelledby="labs-title">
      <div className="container">
        <SectionHead
          id="labs-title"
          title="先动手，再回头看公式"
          desc="实验直接在浏览器里运行。下面四个入口分别来自一门已上线课程，点开就能操作。"
        />
        <div className={styles.labGrid}>
          {featuredLabs.map((lab) => (
            <Link key={lab.name} to={lab.href} className={styles.labCard}>
              <span
                className={`${styles.labSymbol} ${styles[lab.color]}`}
                aria-hidden="true">
                {lab.symbol}
              </span>
              <div>
                <h3>{lab.name}</h3>
                <p>{lab.desc}</p>
              </div>
            </Link>
          ))}
        </div>
        <details className={styles.allLabs}>
          <summary>全部 {labs.length} 个实验</summary>
          <ul className={styles.allLabGrid}>
            {labs.map((lab) => (
              <li key={lab.name}>
                <Link to={lab.href} className={styles.allLabLink}>
                  <span className={styles.allLabSymbol} aria-hidden="true">
                    {lab.symbol}
                  </span>
                  <span>{lab.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </details>
      </div>
    </section>
  );
}

function PlannedCourses() {
  return (
    <section className={styles.plannedBand} aria-labelledby="planned-title">
      <div className="container">
        <SectionHead
          id="planned-title"
          title="更多课程与学习顺序"
          desc="这些课程目前提供导览和大纲。先看先修要求，等正文上线后就能按顺序接着学。"
        />
        <div className={styles.plannedColumns}>
          {plannedGroups.map((group) => (
            <section
              key={group.title}
              className={`${styles.plannedGroup} ${styles[group.accent]}`}
              aria-labelledby={`planned-${group.accent}`}>
              <h3 id={`planned-${group.accent}`} className={styles.plannedGroupTitle}>
                {group.title}
                <span>{group.courses.length} 门规划课程</span>
              </h3>
              <ul className={styles.plannedList}>
                {group.courses.map((course) => (
                  <li key={course.key}>
                    <Link to={course.href} className={styles.plannedRow}>
                      <span className={styles.plannedMain}>
                        <span className={styles.plannedTitle}>{course.title}</span>
                        <span className={styles.plannedSubtitle}>{course.subtitle}</span>
                      </span>
                      <span className={styles.plannedPrereq}>
                        {course.prereq.length
                          ? `先修：${course.prereq.join('、')}`
                          : '无需先修'}
                      </span>
                      <span className={styles.outlineLink}>查看大纲</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </section>
  );
}

function LearningNotes() {
  return (
    <section className={styles.learningBand} aria-labelledby="learning-title">
      <div className="container">
        <SectionHead
          id="learning-title"
          title="怎样学得更牢"
          desc="图形负责建立直觉，纸笔负责确认自己真的会了。"
        />
        <ul className={styles.learningList}>
          <li>
            <h3>先猜，再拖</h3>
            <p>看到滑块先预测图形会怎样变化，再动手验证。猜错的地方最值得停下来。</p>
          </li>
          <li>
            <h3>手算一题</h3>
            <p>每讲至少独立算一道例题，再展开解答。考试时没有滑块，但方法仍然适用。</p>
          </li>
          <li>
            <h3>讲给别人听</h3>
            <p>合上页面，用自己的话解释一个概念。讲不清楚的细节，就是下一处要复习的内容。</p>
          </li>
        </ul>
      </div>
    </section>
  );
}

export default function Home(): ReactNode {
  return (
    <Layout
      title="可视化教程 · 数学与计算机"
      description="数学（高等数学、线性代数、离散数学、概率论）与计算机（组成原理、数据库、网络、React、JavaScript、Node.js、C 语言等）课程目录，每门课标注先修要求。">
      <Hero />
      <main>
        <AvailableCourses />
        <LabShowcase />
        <PlannedCourses />
        <LearningNotes />
      </main>
    </Layout>
  );
}
