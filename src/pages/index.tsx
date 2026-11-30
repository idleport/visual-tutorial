import React, {type ReactNode} from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';
import HeroSurface from '@site/src/components/HeroSurface';
import {courseCatalog, labs} from '@site/src/data/course';
import type {CatalogCourse} from '@site/src/data/course';

import styles from './index.module.css';

function Hero() {
  return (
    <header className={styles.hero}>
      <div className={styles.heroGlow} aria-hidden="true" />
      <div className={clsx('container', styles.heroInner)}>
        <div className={styles.heroCopy}>
          <span className={styles.badge}>可视化教程 · 数学与计算机</span>
          <Heading as="h1" className={styles.heroTitle}>
            把抽象的规律
            <br />
            变成<strong>能动手</strong>的实验
          </Heading>
          <p className={styles.heroLead}>
            数学打牢底子，计算机拓展边界。十三门课程按「数学 / 计算机」两大类整理，
            每门都标注了先修要求，帮你按正确顺序学下去。
          </p>
          <div className={styles.heroActions}>
            <Link className={styles.primaryBtn} to="/docs/">
              进入高等数学
              <span aria-hidden="true">→</span>
            </Link>
            <Link className={styles.ghostBtn} to="/docs/csarch/intro">
              看看计算机
            </Link>
          </div>
          <dl className={styles.heroStats}>
            <div>
              <dt>13</dt>
              <dd>门课程</dd>
            </div>
            <div>
              <dt>4</dt>
              <dd>门已上线</dd>
            </div>
            <div>
              <dt>16</dt>
              <dd>个交互实验</dd>
            </div>
          </dl>
        </div>

        <div className={styles.heroStage} aria-hidden="true">
          <HeroSurface />
          <div className={styles.stageCaption}>
            <span>z = x² − y²</span>
            <span>按住一个变量，切开曲面</span>
          </div>
        </div>
      </div>
    </header>
  );
}

function SectionHead({
  kicker,
  title,
  desc,
}: {
  kicker: string;
  title: string;
  desc: string;
}) {
  return (
    <div className={styles.sectionHead}>
      <span className={styles.kicker}>{kicker}</span>
      <Heading as="h2" className={styles.sectionTitle}>
        {title}
      </Heading>
      <p className={styles.sectionDesc}>{desc}</p>
    </div>
  );
}

function CourseCard({course}: {course: CatalogCourse}) {
  const soon = course.status === 'coming-soon';
  return (
    <Link
      to={course.href}
      className={`${styles.courseCard} ${soon ? styles.courseCardSoon : ''}`}
    >
      <span className={`${styles.statusPill} ${soon ? styles.statusSoon : styles.statusLive}`}>
        {soon ? '敬请期待' : '可学习'}
      </span>
      <h3 className={styles.courseTitle}>{course.title}</h3>
      <p className={styles.courseSub}>{course.subtitle}</p>
      <p className={styles.courseDesc}>{course.desc}</p>
      <div className={styles.prereqRow}>
        <span className={styles.prereqLabel}>先修</span>
        {course.prereq.length ? (
          course.prereq.map((p) => (
            <span key={p} className={styles.prereqChip}>
              {p}
            </span>
          ))
        ) : (
          <span className={styles.prereqNone}>无需</span>
        )}
      </div>
    </Link>
  );
}

function CourseGroup({
  title,
  accent,
  list,
}: {
  title: string;
  accent: 'math' | 'cs';
  list: CatalogCourse[];
}) {
  return (
    <div className={styles.catBlock}>
      <div className={styles.catHead}>
        <span className={`${styles.catDot} ${styles[accent]}`} aria-hidden="true" />
        <h3 className={styles.catTitle}>{title}</h3>
        <span className={styles.catCount}>{list.length} 门课程</span>
      </div>
      <div className={styles.courseGrid}>
        {list.map((course) => (
          <CourseCard key={course.key} course={course} />
        ))}
      </div>
    </div>
  );
}

function CourseCatalog() {
  return (
    <section className={styles.catalogBand}>
      <div className="container">
        <SectionHead
          kicker="COURSE CATALOG"
          title="课程目录"
          desc="按数学、计算机两大类整理。每门课都标注了先修要求；标「敬请期待」的目前只有大纲，内容会陆续补上。"
        />
        <CourseGroup title="数学" accent="math" list={courseCatalog.math} />
        <CourseGroup title="计算机" accent="cs" list={courseCatalog.cs} />
      </div>
    </section>
  );
}

function LabBand() {
  return (
    <section className={styles.labBand}>
      <div className="container">
        <SectionHead
          kicker="PLAYGROUND"
          title="不用注册，打开就玩"
          desc="所有实验都在浏览器里运行；拖动滑块、点击画布、按一下按钮，数字和图形会立刻回应你。"
        />
        <div className={styles.labGrid}>
          {labs.slice(0, 8).map((lab) => (
            <Link key={lab.name} to={lab.href} className={styles.labCard}>
              <span className={`${styles.labSymbol} ${styles[lab.color]}`}>{lab.symbol}</span>
              <div>
                <h3>{lab.name}</h3>
                <p>{lab.desc}</p>
              </div>
            </Link>
          ))}
        </div>
        <div className={styles.labFootnote}>
          共 {labs.length} 个交互实验，分布在已上线的课程里。
        </div>
      </div>
    </section>
  );
}

function Principles() {
  return (
    <section className={clsx('container', styles.principles)}>
      <SectionHead
        kicker="HOW TO USE"
        title="三条使用说明"
        desc="这不是一份可以“看完就会”的讲义。下面三件事，至少做两件，再来判断自己会不会。"
      />
      <div className={styles.principleGrid}>
        <article>
          <span className={styles.principleNo}>01</span>
          <h3>先猜，再拖</h3>
          <p>
            看到滑块时，别急着动。先猜“往右拖，斜率会变大还是变小？”再动手验证。
            预测失败的那一下，才是记忆真正写入的时刻。
          </p>
        </article>
        <article>
          <span className={styles.principleNo}>02</span>
          <h3>把原理讲出来</h3>
          <p>
            合上屏幕，找一个同学，用“按住另一个旋钮”的比喻讲清楚偏导数；
            再用“沿最陡下坡走”讲清楚梯度下降。讲不出细节，就回对应那一讲。
          </p>
        </article>
        <article>
          <span className={styles.principleNo}>03</span>
          <h3>手算一题再看图</h3>
          <p>
            图形建立直觉，纸笔负责过关。每讲的例题先自己算，再展开解答。
            考试时没有滑块，但你可以用同样的“先冻结、后求导”流程。
          </p>
        </article>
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
        <CourseCatalog />
        <LabBand />
        <Principles />
        <section className={styles.closingBand}>
          <div className={clsx('container', styles.closingInner)}>
            <div>
              <span className={styles.kicker}>READY?</span>
              <h2>从一门你感兴趣的课开始。</h2>
              <p>
                先看「先修」一栏，按依赖顺序学最省力；
                已上线的课可以立刻动手，规划中的课可以先读大纲、等内容上线。
              </p>
            </div>
            <Link className={styles.primaryBtn} to="/docs/">
              开始学习
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </section>
      </main>
    </Layout>
  );
}
