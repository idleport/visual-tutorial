import {useState} from 'react';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';
import Link from '@docusaurus/Link';
import styles from './labs.module.css';
import {catalogCourses, courseGroups, labs, modules} from '@site/src/data/course';

/**
 * 实验台总览（/labs）。
 *
 * 之前导航里的「实验台」直接指向 /docs/slice——那是多元函数的一讲，
 * 于是整站 35 个实验看起来像「数学专区」。这一页把它们按用途场景铺开：
 * 每类一张卡，可筛选，并标出实验来自哪门教程。
 */
/**
 * 把教程 href 折算成「它占的目录根」。结尾带 / 的视为目录，否则最后一段是页面名要去掉：
 *   /docs/                   → /docs（高等数学挂在 docs 根下）
 *   /docs/js/                → /docs/js
 *   /docs/csarch/intro       → /docs/csarch
 *   /docs/courses/python     → /docs/courses/python（多留一层，避免所有 courses/* 撞车）
 */
function rootOf(href: string): string {
  const parts = href.split('/').filter(Boolean);
  // /docs/courses/<key> 要留三段，否则所有 courses/* 会挤在同一个根上
  if (parts.length >= 3 && parts[1] === 'courses') return `/${parts.slice(0, 3).join('/')}`;
  const keep = href.endsWith('/') ? parts.length : Math.max(1, parts.length - 1);
  const kept = parts.slice(0, keep);
  return kept.length <= 1 ? '/docs' : `/${kept.slice(0, 2).join('/')}`;
}

const sources = [...modules, ...catalogCourses].map((course) => ({
  title: course.title,
  prefix: rootOf(course.href),
}));

/** 最长前缀匹配：越具体的目录根越优先，所以 /docs/csarch 胜过 /docs。 */
function sourceOf(href: string): string {
  let best = '';
  let title = '';
  for (const source of sources) {
    if (href.startsWith(source.prefix) && source.prefix.length > best.length) {
      best = source.prefix;
      title = source.title;
    }
  }
  return title;
}

const labGroups = courseGroups
  .map((group) => ({group, items: labs.filter((lab) => lab.group === group.key)}))
  .filter((entry) => entry.items.length > 0);

export default function LabsPage() {
  const [active, setActive] = useState<string>('all');

  const visible =
    active === 'all' ? labGroups : labGroups.filter((entry) => entry.group.key === active);

  return (
    <Layout
      title="实验台"
      description={`${labs.length} 个交互实验，按用途分成 ${labGroups.length} 个场景：数学、编程、数据与系统都能动手。`}>
      <main className={styles.page}>
        <div className="container">
          <header className={styles.head}>
            <p className={styles.kicker}>INTERACTIVE LABS</p>
            <Heading as="h1" className={styles.title}>
              实验台
            </Heading>
            <p className={styles.lead}>
              实验不是数学的专利。这里 {labs.length} 个能点的台子按用途分成 {labGroups.length} 类：
              数学看极限与证明，编程看列表与事件循环，数据看表格与图，系统看补码、浮点与缓存。
              每个实验都挂在一讲的正文里，也可以从这里直接进。下面还另有一类例外：
              <b>Logisim 动手项目</b>——不点开关，直接连线，但要你先装 Logisim，判分在你自己电脑上跑。
            </p>
            <div className={styles.stats}>
              <span>
                <strong>{labs.length}</strong> 个实验
              </span>
              <span>
                <strong>{labGroups.length}</strong> 个场景
              </span>
              <span>
                <strong>{modules.length}</strong> 套教程
              </span>
            </div>
          </header>

          <div className={styles.filters} role="group" aria-label="按用途场景筛选实验">
            <button
              type="button"
              className={active === 'all' ? styles.chipOn : styles.chip}
              aria-pressed={active === 'all'}
              onClick={() => setActive('all')}>
              全部
              <span className={styles.chipCount}>{labs.length}</span>
            </button>
            {labGroups.map(({group, items}) => (
              <button
                key={group.key}
                type="button"
                className={active === group.key ? styles.chipOn : styles.chip}
                aria-pressed={active === group.key}
                onClick={() => setActive(group.key)}>
                {group.title}
                <span className={styles.chipCount}>{items.length}</span>
              </button>
            ))}
          </div>

          {visible.map(({group, items}) => (
            <section key={group.key} className={styles.groupBlock} aria-labelledby={`g-${group.key}`}>
              <div className={styles.groupHead}>
                <Heading as="h2" id={`g-${group.key}`} className={styles.groupTitle}>
                  {group.title}
                </Heading>
                <p className={styles.groupDesc}>{group.desc}</p>
              </div>
              <ul className={styles.grid}>
                {items.map((lab) => (
                  <li key={lab.name}>
                    <Link to={lab.href} className={styles.card}>
                      <span className={`${styles.symbol} ${styles[lab.color]}`} aria-hidden="true">
                        {lab.symbol}
                      </span>
                      <div className={styles.body}>
                        <h3 className={styles.name}>{lab.name}</h3>
                        <p className={styles.desc}>{lab.desc}</p>
                        <span className={styles.from}>{sourceOf(lab.href)}</span>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}

          {/* Logisim 动手项目：不归任何用途场景，单独成区。它是唯一一个
              需要读者先装软件、判分在读者本机的项目，所以和上面的浏览器内实验台分开。 */}
          <section className={styles.logisimBlock} aria-labelledby="lg-header">
            <div className={styles.logisimHead}>
              <Heading as="h2" id="lg-header" className={styles.groupTitle}>
                Logisim 动手项目
              </Heading>
              <p className={styles.groupDesc}>
                不点开关，直接去电路里连线。适合想真正动手搭加法器、ALU、CPU 的人——
                要先装 Logisim（免费开源、自带 Java），判分在你自己电脑上跑命令，不在浏览器里。
              </p>
            </div>
            <ul className={styles.grid}>
              <li>
                <Link to="/logisim" className={styles.card}>
                  <span className={`${styles.symbol} ${styles.amber}`} aria-hidden="true">⚙</span>
                  <div className={styles.body}>
                    <h3 className={styles.name}>Logisim 动手项目</h3>
                    <p className={styles.desc}>
                      从全加器开始，逐阶做到 ALU 与单周期 CPU。每步用测试向量一条命令自动判对错。
                    </p>
                    <span className={styles.from}>需要安装 Logisim</span>
                  </div>
                </Link>
              </li>
            </ul>
          </section>

          <p className={styles.back}>
            回到 <Link to="/">教程首页</Link>，或从<Link to="/docs/">第一讲</Link>开始顺序学。
          </p>
        </div>
      </main>
    </Layout>
  );
}
