import type {ReactNode} from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';
import HeroSurface from '@site/src/components/HeroSurface';
import {
  catalogCourses,
  courseGroups,
  labs,
  modules,
} from '@site/src/data/course';

import styles from './index.module.css';

const catalogByHref = new Map(catalogCourses.map((course) => [course.href, course]));
const availableCourses = modules.map((module) => ({
  module,
  catalog: catalogByHref.get(module.href),
}));
// 与教程卡片上的「N 讲」口径一致：导览页也计入站内讲数。
const totalLessons = modules.reduce((sum, module) => sum + module.count, 0);

// 已上线教程按用途分组（只保留有内容的组）
const availableGroups = courseGroups
  .map((group) => ({
    group,
    items: availableCourses.filter((item) => item.module.group === group.key),
  }))
  .filter((entry) => entry.items.length > 0);

// 规划中教程按用途分组（只保留有内容的组）
const plannedGroups = courseGroups
  .map((group) => ({
    group,
    courses: catalogCourses.filter(
      (course) => course.group === group.key && course.status === 'coming-soon',
    ),
  }))
  .filter((entry) => entry.courses.length > 0);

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
            {catalogCourses.length} 套教程按用途分组：{courseGroups.map((group) => group.title).join('、')}。
            每一讲都从直觉开始，再用可交互实验验证。
          </p>
          <div className={styles.heroActions}>
            <Link className={styles.primaryBtn} to="/docs/functions-limits">
              从第 1 章开始
            </Link>
            <a className={styles.ghostBtn} href="#available">
              查看已上线教程
            </a>
          </div>
          <ul className={styles.heroFacts} aria-label="站点内容统计">
            <li>
              <strong>{modules.length}</strong> 套教程已上线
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
          desc={`${availableCourses.length} 套教程已上线，按用途分成 ${availableGroups.length} 组。从第一讲顺序学习，或按兴趣直接进入；先修要求写在每张卡片底部。`}
        />
        {availableGroups.map(({group, items}) => (
          <div key={group.key} className={styles.groupBlock}>
            <div className={styles.groupHeader}>
              <h3 className={styles.groupTitle}>{group.title}</h3>
              <p className={styles.groupDesc}>{group.desc}</p>
            </div>
            <div className={styles.courseRow}>
              {items.map(({module, catalog}) => {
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
                    <h4 className={styles.courseTitle}>{module.title}</h4>
                    <p className={styles.courseSubtitle}>{module.subtitle}</p>
                    <p className={styles.courseDesc}>{catalog?.desc ?? module.desc}</p>
                    <div className={styles.courseFooter}>
                      <span className={styles.coursePrereq}>{prereq}</span>
                      <span className={styles.courseAction}>进入教程</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

// 实验按用途场景分组；首页每类挑第一个当精选，分组数量由数据决定。
const labGroups = courseGroups
  .map((group) => ({group, items: labs.filter((lab) => lab.group === group.key)}))
  .filter((entry) => entry.items.length > 0);

const featuredLabs = labGroups.map((entry) => entry.items[0]);

function LabShowcase() {
  return (
    <section className={styles.labBand} aria-labelledby="labs-title">
      <div className="container">
        <SectionHead
          id="labs-title"
          title="先动手，再看原理"
          desc={`${labs.length} 个实验分布在 ${labGroups.length} 个场景，从数学、编程到数据与系统都有能点的台子，不必先读完某一章才敢点。`}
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
          {labGroups.map(({group, items}) => (
            <div key={group.key} className={styles.labGroupBlock}>
              <h4 className={styles.labGroupTitle}>
                {group.title}
                <span className={styles.labGroupCount}>{items.length} 个</span>
              </h4>
              <ul className={styles.allLabGrid}>
                {items.map((lab) => (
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
            </div>
          ))}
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
          title="更多教程与学习顺序"
          desc="这些教程目前提供导览和大纲，同样按用途分组。先看先修要求，等正文上线后就能按顺序接着学。"
        />
        <div className={styles.plannedGrid}>
          {plannedGroups.map(({group, courses}) => (
            <section
              key={group.key}
              className={`${styles.plannedGroup} ${styles[group.accent]}`}
              aria-labelledby={`planned-${group.key}`}>
              <h3 id={`planned-${group.key}`} className={styles.plannedGroupTitle}>
                {group.title}
                <span>{courses.length} 套规划教程</span>
              </h3>
              <ul className={styles.plannedList}>
                {courses.map((course) => (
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
      title="可视化教程"
      description={`${catalogCourses.length} 套可视化教程，按用途分为${courseGroups.map((group) => group.title).join('、')}共 ${courseGroups.length} 组，每套标注先修要求。`}>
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
