import React from 'react';
// @ts-ignore
import styles from './ChainRuleFigures.module.css';
import {CHAIN_STRUCTURES, CHAIN_STRUCTURE_PATHS, CHAIN_TWO_PATHS, countChainInputs} from './figuresData';

/**
 * 高等数学 第 8 章 08「多元复合函数的求导法则」的两张静态图。
 *
 * 约定：
 *   - 纯手绘 SVG，文字用 Unicode（∂ → ·），不塞 KaTeX；
 *   - 「通到目标变量有几条路」的数字从 figuresData 的 countChainPaths 算出来，
 *     不在这里手写（图注写的就是它）；
 *   - 条件类名的 else 分支给真实类，避免 <rect> 退回 fill:black。
 */

const CARD_X = [20, 250, 480];
const CARD_W = 220;

/** 三列骨架的节点坐标（按结构 key 分）。 */
const LAYOUT: Record<string, Record<string, {x: number; y: number}>> = {
  single: {
    z: {x: 130, y: 120},
    u: {x: 130, y: 182},
    x: {x: 98, y: 245},
    y: {x: 162, y: 245},
  },
  double: {
    z: {x: 360, y: 120},
    u: {x: 318, y: 182},
    v: {x: 402, y: 182},
    x: {x: 318, y: 245},
    y: {x: 402, y: 245},
  },
  total: {
    z: {x: 590, y: 120},
    x: {x: 548, y: 182},
    y: {x: 632, y: 182},
    t: {x: 590, y: 245},
  },
};

const SUBTITLE: Record<string, string> = {
  single: 'z = f(u)，u = u(x, y)',
  double: 'z = f(u, v)，u、v 都是 x、y 的函数',
  total: 'z = f(x, y)，x = x(t)，y = y(t)',
};

/* ==================================================================
 * 图 1：三种骨架，数的是同一件事——从 z 到目标变量有几条路
 * ================================================================== */

export function ChainStructureFigure() {
  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 330"
        role="img"
        aria-label="三种常见骨架：一个中间变量有 1 条路，两个中间变量有 2 条路，全导数有 2 条路"
      >
        <text x="20" y="22" className={styles.leadLabel}>
          三种常见骨架：长相不同，数的都是同一件事——从 z 走到目标变量，有几条路。
        </text>

        {CHAIN_STRUCTURES.map((s, i) => {
          const x0 = CARD_X[i];
          const nodes = LAYOUT[s.key];
          const count = CHAIN_STRUCTURE_PATHS[i];
          return (
            <g key={s.key}>
              <rect x={x0} y="40" width={CARD_W} height="256" rx="14" className={styles.card} />
              <text x={x0 + 14} y="66" className={styles.panelTitle}>
                {['①', '②', '③'][i]} {s.name}
              </text>
              <text x={x0 + 14} y="84" className={styles.subTitle}>
                {SUBTITLE[s.key]}
              </text>

              {s.edges.map(([a, b]) => {
                const A = nodes[a];
                const B = nodes[b];
                return (
                  <line
                    key={`${s.key}-${a}-${b}`}
                    x1={A.x}
                    y1={A.y}
                    x2={B.x}
                    y2={B.y}
                    className={styles.edge}
                  />
                );
              })}

              {Object.entries(nodes).map(([key, n]) => {
                const isTarget = key === s.target;
                return (
                  <g key={`${s.key}-node-${key}`}>
                    <circle
                      cx={n.x}
                      cy={n.y}
                      r="17"
                      className={isTarget ? styles.nodeTarget : styles.node}
                    />
                    <text x={n.x} y={n.y + 5} className={styles.nodeText}>
                      {key}
                    </text>
                  </g>
                );
              })}

              <text x={x0 + CARD_W / 2} y="288" className={styles.countText}>
                通到 {s.target}：{count} 条路
              </text>
            </g>
          );
        })}

        <text x="20" y="322" className={styles.footNote}>
          每条路把沿途的偏导连乘起来；有几条路，就把几项加起来。
        </text>
      </svg>
    </div>
  );
}

/* ==================================================================
 * 图 2：同一条 z → x，走 u 是一条路，走 v 是另一条 —— 一条路写一项
 * ================================================================== */

export function ChainPathFigure() {
  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 300"
        role="img"
        aria-label="从 z 到 x 有两条路：经 u 的写成 ∂f/∂u·∂u/∂x，经 v 的写成 ∂f/∂v·∂v/∂x，两者相加就是 ∂z/∂x"
      >
        <text x="20" y="22" className={styles.leadLabel}>
          同一个 z 到 x，经 u 是一条路，经 v 是另一条：一条路写一项，再把两项相加。
        </text>

        {CHAIN_TWO_PATHS.map((p, i) => {
          const y = 62 + i * 78;
          return (
            <g key={p.via}>
              <rect x="20" y={y} width="680" height="58" rx="12" className={styles.rowCard} />
              <text x="32" y={y + 35} className={styles.rowNo}>
                路 {i + 1}
              </text>
              <rect x="80" y={y + 12} width="46" height="34" rx="8" className={styles.node} />
              <text x="103" y={y + 35} className={styles.nodeText}>
                z
              </text>
              <text x="134" y={y + 35} className={styles.arrowLabel}>
                →
              </text>
              <rect x="158" y={y + 12} width="46" height="34" rx="8" className={styles.nodeTarget} />
              <text x="181" y={y + 35} className={styles.nodeText}>
                {p.via}
              </text>
              <text x="212" y={y + 35} className={styles.arrowLabel}>
                →
              </text>
              <rect x="236" y={y + 12} width="46" height="34" rx="8" className={styles.node} />
              <text x="259" y={y + 35} className={styles.nodeText}>
                x
              </text>
              <text x="300" y={y + 35} className={styles.arrowLabel}>
                ⇒
              </text>
              <rect x="326" y={y + 10} width="250" height="38" rx="9" className={styles.termBox} />
              <text x="451" y={y + 35} className={styles.termText}>
                {p.term}
              </text>
            </g>
          );
        })}

        <text x="20" y="238" className={styles.footNote}>
          把两条路的两项加起来，就是：
        </text>
        <text x="360" y="278" className={styles.formulaText}>
          ∂z/∂x = ∂f/∂u · ∂u/∂x + ∂f/∂v · ∂v/∂x
        </text>
      </svg>
    </div>
  );
}

/* ==================================================================
 * 图 3：d 还是 ∂ —— 逐层看「这一层有几个输入」
 * ================================================================== */

export function ChainNotationFigure() {
  const single = CHAIN_STRUCTURES[0];
  const total = CHAIN_STRUCTURES[2];
  const singlePaths = CHAIN_STRUCTURE_PATHS[0];
  const totalPaths = CHAIN_STRUCTURE_PATHS[2];
  const zInputs = countChainInputs(single.edges, 'z');
  const uInputs = countChainInputs(single.edges, 'u');
  const topInputs = countChainInputs(total.edges, 'z');
  const xInputs = countChainInputs(total.edges, 'x');

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 500"
        role="img"
        aria-label="d 还是 ∂：逐层看这一层有几个输入——z=u³ 只有 1 个输入，写 dz/du；u=x²+y 有 2 个输入，写 ∂u/∂x；两条路的全导数情形仍写 dz/dt"
      >
        <text x="20" y="22" className={styles.leadLabel}>
          逐层看「这一层有几个输入」→ 决定这一层的导数写 d 还是 ∂；从 z 到目标有几条路 → 决定写几项。
        </text>

        {/* 左：一条路，仍写 ∂ */}
        <rect x="20" y="40" width="330" height="326" rx="14" className={styles.card} />
        <text x="34" y="64" className={styles.panelTitle}>
          ① 一条路：z = u³，u = x² + y
        </text>
        <text x="34" y="82" className={styles.subTitle}>
          从 z 到 x：{singlePaths} 条路
        </text>

        <line x1="185" y1="88" x2="185" y2="170" className={styles.edge} />
        <line x1="185" y1="170" x2="110" y2="240" className={styles.edge} />
        <line x1="185" y1="170" x2="260" y2="240" className={styles.edge} />
        <circle cx="185" cy="88" r="17" className={styles.node} />
        <text x="185" y="93" className={styles.nodeText}>
          z
        </text>
        <circle cx="185" cy="170" r="17" className={styles.node} />
        <text x="185" y="175" className={styles.nodeText}>
          u
        </text>
        <circle cx="110" cy="240" r="17" className={styles.nodeTarget} />
        <text x="110" y="245" className={styles.nodeText}>
          x
        </text>
        <circle cx="260" cy="240" r="17" className={styles.node} />
        <text x="260" y="245" className={styles.nodeText}>
          y
        </text>

        <text x="34" y="282" className={styles.noteLine}>
          z 这一层：{zInputs} 个输入 → dz/du = 3u² 用 <tspan className={styles.dMark}>d</tspan>
        </text>
        <text x="34" y="302" className={styles.noteLine}>
          u 这一层：{uInputs} 个输入 → ∂u/∂x = 2x 用 <tspan className={styles.pMark}>∂</tspan>
        </text>
        <text x="185" y="332" className={styles.formulaText}>
          ∂z/∂x = dz/du · ∂u/∂x
        </text>
        <text x="34" y="355" className={styles.footNote}>
          {singlePaths} 条路 → {singlePaths} 项；左端还是 ∂（最后剩 x、y 两个自变量）
        </text>

        {/* 右：两条路，反而写 d */}
        <rect x="370" y="40" width="330" height="326" rx="14" className={styles.card} />
        <text x="384" y="64" className={styles.panelTitle}>
          ② 两条路：z=f(x,y)，x=x(t)，y=y(t)
        </text>
        <text x="384" y="82" className={styles.subTitle}>
          从 z 到 t：{totalPaths} 条路
        </text>

        <line x1="535" y1="88" x2="455" y2="170" className={styles.edge} />
        <line x1="535" y1="88" x2="615" y2="170" className={styles.edge} />
        <line x1="455" y1="170" x2="535" y2="240" className={styles.edge} />
        <line x1="615" y1="170" x2="535" y2="240" className={styles.edge} />
        <circle cx="535" cy="88" r="17" className={styles.node} />
        <text x="535" y="93" className={styles.nodeText}>
          z
        </text>
        <circle cx="455" cy="170" r="17" className={styles.node} />
        <text x="455" y="175" className={styles.nodeText}>
          x
        </text>
        <circle cx="615" cy="170" r="17" className={styles.node} />
        <text x="615" y="175" className={styles.nodeText}>
          y
        </text>
        <circle cx="535" cy="240" r="17" className={styles.nodeTarget} />
        <text x="535" y="245" className={styles.nodeText}>
          t
        </text>

        <text x="384" y="282" className={styles.noteLine}>
          z 这一层：{topInputs} 个输入 → ∂z/∂x、∂z/∂y 用 <tspan className={styles.pMark}>∂</tspan>
        </text>
        <text x="384" y="302" className={styles.noteLine}>
          x(t)、y(t)：各 {xInputs} 个输入 → dx/dt、dy/dt 用 <tspan className={styles.dMark}>d</tspan>
        </text>
        <text x="535" y="332" className={styles.formulaNarrow}>
          dz/dt = ∂z/∂x · dx/dt + ∂z/∂y · dy/dt
        </text>
        <text x="384" y="355" className={styles.footNote}>
          {totalPaths} 条路 → {totalPaths} 项；复合完只剩 t → 左端写 d（全导数）
        </text>

        {/* 底部：三句话的判据 */}
        <rect x="20" y="382" width="680" height="108" rx="12" className={styles.ruleBand} />
        <text x="34" y="405" className={styles.bannerTitle}>
          三个数，各管一件事
        </text>
        <text x="34" y="428" className={styles.bannerText}>
          路数 → 项数　　·　　这一层有几个输入 → 这一层的 d / ∂　　·　　最后剩几个自变量 → 左端的 d / ∂
        </text>
        <text x="34" y="452" className={styles.bannerText}>
          别按「路分不分叉」挑记号：1 条路的 z=u³、u=x²+y，左端仍是 ∂z/∂x；
        </text>
        <text x="34" y="473" className={styles.bannerText}>
          2 条路的 z=f(x,y)、x=x(t)、y=y(t)，左端却写 dz/dt。
        </text>
      </svg>
    </div>
  );
}
