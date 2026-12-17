import React from 'react';
// @ts-ignore
import styles from './FunctionMapFigures.module.css';
import {
  MAP_DOMAIN,
  MAP_CODOMAIN,
  MAP_GOOD,
  MAP_MULTI,
  MAP_MISSING,
  MAP_COMPOSE,
  analyzeMapping,
} from './lab/functionMap';

/**
 * 离散数学 2.3「函数与映射」的四张静态图。
 *
 * 约定：
 *   - 箭头、值域、像与原像、复合的结果全部来自 lab/functionMap.ts，check-figure-facts 读同一份做断言；
 *   - 纯手绘 SVG，文字用 Unicode（→、·、⊆、∘）与 ASCII 字母，不塞 KaTeX；
 *   - 条件类名的 else 分支一律给真实类，避免 <rect> 退回默认黑填充。
 */

type Point = {x: number; y: number};

function shorten(from: Point, to: Point, startPad: number, endPad: number): Point[] {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  return [
    {x: from.x + (dx / len) * startPad, y: from.y + (dy / len) * startPad},
    {x: to.x - (dx / len) * endPad, y: to.y - (dy / len) * endPad},
  ];
}

function Arrow(props: {
  from: Point;
  to: Point;
  marker: string;
  line: string;
  startPad?: number;
  endPad?: number;
}) {
  const [a, b] = shorten(props.from, props.to, props.startPad ?? 15, props.endPad ?? 18);
  return (
    <line
      x1={a.x}
      y1={a.y}
      x2={b.x}
      y2={b.y}
      className={props.line}
      markerEnd={`url(#${props.marker})`}
    />
  );
}

function Markers({prefix}: {prefix: string}) {
  return (
    <>
      <marker id={`${prefix}-ok`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
        <path d="M 0 1 L 9 5 L 0 9 Z" className={styles.headOk} />
      </marker>
      <marker id={`${prefix}-bad`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
        <path d="M 0 1 L 9 5 L 0 9 Z" className={styles.headBad} />
      </marker>
      <marker id={`${prefix}-f`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
        <path d="M 0 1 L 9 5 L 0 9 Z" className={styles.headF} />
      </marker>
      <marker id={`${prefix}-g`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
        <path d="M 0 1 L 9 5 L 0 9 Z" className={styles.headG} />
      </marker>
    </>
  );
}

/* ==================================================================
 * 图 1：合法函数 / 一对多 / 漏定义
 * ================================================================== */

export function FunctionRuleFigure() {
  const panels = [
    {
      key: 'good',
      title: '① 是函数（多对一允许）',
      pairs: MAP_GOOD,
      caption: '✓ 每个输入恰有一个像',
    },
    {
      key: 'multi',
      title: '② 不是：1 有两个像',
      pairs: MAP_MULTI,
      caption: '✗ 1 → a 和 1 → b',
    },
    {
      key: 'missing',
      title: '③ 不是：4 没有像',
      pairs: MAP_MISSING,
      caption: '✗ 4 没有箭头',
    },
  ] as const;

  const X0S = [20, 250, 480];
  const PANEL_W = 220;
  const rowY = [108, 148, 188, 228];
  const A_X = 64;
  const B_X = 156;

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 356"
        role="img"
        aria-label="函数的定义：合法函数里每个输入恰好一个像；一对多与漏定义都不是函数"
      >
        <defs>
          <Markers prefix="fm-rule" />
        </defs>
        <text x="20" y="24" className={styles.leadLabel}>
          要当函数，A 里每个输入必须恰好有一个像：不能一对多，也不能漏掉谁。
        </text>

        {panels.map((p, i) => {
          const x0 = X0S[i];
          const isGood = i === 0;
          const check = analyzeMapping(p.pairs, MAP_DOMAIN, MAP_CODOMAIN);
          return (
            <g key={p.key}>
              <rect x={x0} y="44" width={PANEL_W} height="260" rx="14" className={styles.panel} />
              <text x={x0 + 14} y="68" className={styles.panelTitle}>
                {p.title}
              </text>

              {MAP_DOMAIN.map((d, r) => (
                <g key={`${p.key}-a-${d}`}>
                  <circle
                    cx={x0 + A_X}
                    cy={rowY[r]}
                    r="14"
                    className={
                      check.multi.includes(d) || check.missing.includes(d)
                        ? styles.nodeBad
                        : styles.nodeA
                    }
                  />
                  <text x={x0 + A_X} y={rowY[r] + 4.5} className={styles.nodeLabel}>
                    {d}
                  </text>
                </g>
              ))}
              {MAP_CODOMAIN.map((d, r) => (
                <g key={`${p.key}-b-${d}`}>
                  <circle
                    cx={x0 + B_X}
                    cy={rowY[r]}
                    r="14"
                    className={isGood ? styles.nodeB : styles.nodeB}
                  />
                  <text x={x0 + B_X} y={rowY[r] + 4.5} className={styles.nodeLabel}>
                    {d}
                  </text>
                </g>
              ))}

              {p.pairs.map(([x, y]) => {
                const ai = MAP_DOMAIN.indexOf(x);
                const bi = MAP_CODOMAIN.indexOf(y);
                return (
                  <Arrow
                    key={`${p.key}-e-${x}-${y}`}
                    from={{x: x0 + A_X, y: rowY[ai]}}
                    to={{x: x0 + B_X, y: rowY[bi]}}
                    marker={isGood ? 'fm-rule-ok' : 'fm-rule-bad'}
                    line={isGood ? styles.edgeOk : styles.edgeBad}
                  />
                );
              })}

              <text x={x0 + 14} y="274" className={isGood ? styles.verdictOk : styles.verdictBad}>
                {p.caption}
              </text>
              {i === 1 ? (
                <text x={x0 + 14} y="292" className={styles.smallNote}>
                  同一行两条箭头就不算函数
                </text>
              ) : null}
              {i === 2 ? (
                <text x={x0 + 14} y="292" className={styles.smallNote}>
                  定义域里每个元素都得有像
                </text>
              ) : null}
              {i === 0 ? (
                <text x={x0 + 14} y="292" className={styles.smallNote}>
                  1、3 都到 a：多对一允许
                </text>
              ) : null}
            </g>
          );
        })}

        <text x="20" y="336" className={styles.footNote}>
          三种情形放在一起：多对一 ✓，一对多 ✗，漏定义 ✗。
        </text>
      </svg>
    </div>
  );
}

/* ==================================================================
 * 图 2：定义域、陪域、值域
 * ================================================================== */

export function DomainRangeFigure() {
  const check = analyzeMapping(MAP_GOOD, MAP_DOMAIN, MAP_CODOMAIN);
  const range = check.range;
  const rowY = [120, 160, 200, 240];
  const A_X = 118;
  const B_X = 582;

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 356"
        role="img"
        aria-label="f: A → B 里，A 是定义域、B 是陪域、f(A)={a,b,c} 是值域，d 没有原像"
      >
        <defs>
          <Markers prefix="fm-dom" />
        </defs>
        <text x="20" y="24" className={styles.leadLabel}>
          同一个箭头图里，A、B、f(A) 是三个不同的集合。
        </text>

        <rect x="24" y="54" width="190" height="220" rx="14" className={styles.lane} />
        <rect x="506" y="54" width="190" height="220" rx="14" className={styles.lane} />
        <text x="34" y="80" className={styles.laneTitle}>
          A · 定义域 dom f
        </text>
        <text x="516" y="80" className={styles.laneTitle}>
          B · 陪域 codomain
        </text>

        {MAP_DOMAIN.map((d, r) => (
          <g key={`dom-a-${d}`}>
            <circle cx={A_X} cy={rowY[r]} r="14" className={styles.nodeA} />
            <text x={A_X} y={rowY[r] + 4.5} className={styles.nodeLabel}>
              {d}
            </text>
          </g>
        ))}
        {MAP_CODOMAIN.map((d, r) => {
          const inRange = range.includes(d);
          return (
            <g key={`dom-b-${d}`}>
              <circle
                cx={B_X}
                cy={rowY[r]}
                r="14"
                className={inRange ? styles.nodeHit : styles.nodeMiss}
              />
              <text x={B_X} y={rowY[r] + 4.5} className={styles.nodeLabel}>
                {d}
              </text>
            </g>
          );
        })}

        {MAP_GOOD.map(([x, y]) => {
          const ai = MAP_DOMAIN.indexOf(x);
          const bi = MAP_CODOMAIN.indexOf(y);
          return (
            <Arrow
              key={`dom-e-${x}-${y}`}
              from={{x: A_X, y: rowY[ai]}}
              to={{x: B_X, y: rowY[bi]}}
              marker="fm-dom-ok"
              line={styles.edgeOk}
            />
          );
        })}

        <text x="24" y="304" className={styles.fact}>
          值域 f(A) = {'{'}a, b, c{'}'} ⊆ B：d ∈ 陪域，但 d 没有原像。
        </text>
        <text x="24" y="332" className={styles.footNote}>
          陪域是「可能落到」的集合；值域是「真的落到」的集合。遇到 f: A → B，B 指的是陪域。
        </text>
      </svg>
    </div>
  );
}

/* ==================================================================
 * 图 3：像 f(S) 与原像 f⁻¹(T)
 * ================================================================== */

export function ImagePreimageFigure() {
  const S = ['1', '3'];
  const T = ['a', 'b'];
  const rowY = [108, 148, 188, 228];
  const A_OFF = 70;
  const B_OFF = 260;
  const panelW = 330;

  const subPanel = (x0: number, title: string, keys: {a: string[]; b: string[]}) => (
    <g>
      <rect x={x0} y="44" width={panelW} height="278" rx="14" className={styles.panel} />
      <text x={x0 + 14} y="68" className={styles.panelTitle}>
        {title}
      </text>
      {MAP_DOMAIN.map((d, r) => {
        const on = keys.a.includes(d);
        return (
          <g key={`ip-${x0}-a-${d}`}>
            <circle cx={x0 + A_OFF} cy={rowY[r]} r="14" className={on ? styles.nodeHot : styles.nodePlain} />
            <text x={x0 + A_OFF} y={rowY[r] + 4.5} className={styles.nodeLabel}>
              {d}
            </text>
          </g>
        );
      })}
      {MAP_CODOMAIN.map((d, r) => {
        const on = keys.b.includes(d);
        return (
          <g key={`ip-${x0}-b-${d}`}>
            <circle cx={x0 + B_OFF} cy={rowY[r]} r="14" className={on ? styles.nodeHotB : styles.nodePlain} />
            <text x={x0 + B_OFF} y={rowY[r] + 4.5} className={styles.nodeLabel}>
              {d}
            </text>
          </g>
        );
      })}
      {MAP_GOOD.map(([x, y]) => {
        const ai = MAP_DOMAIN.indexOf(x);
        const bi = MAP_CODOMAIN.indexOf(y);
        const hot = keys.a.includes(x) || keys.b.includes(y);
        return (
          <Arrow
            key={`ip-${x0}-e-${x}-${y}`}
            from={{x: x0 + A_OFF, y: rowY[ai]}}
            to={{x: x0 + B_OFF, y: rowY[bi]}}
            marker={hot ? 'fm-ip-hot' : 'fm-ip-plain'}
            line={hot ? styles.edgeHot : styles.edgePlain}
          />
        );
      })}
    </g>
  );

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 380"
        role="img"
        aria-label="像 f({1,3}) 是 {a}；原像 f⁻¹({a,b}) 是 {1,2,3}"
      >
        <defs>
          <marker id="fm-ip-hot" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
            <path d="M 0 1 L 9 5 L 0 9 Z" className={styles.headHot} />
          </marker>
          <marker id="fm-ip-plain" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
            <path d="M 0 1 L 9 5 L 0 9 Z" className={styles.headPlain} />
          </marker>
        </defs>
        <text x="20" y="24" className={styles.leadLabel}>
          像跟着箭头从 A 走到 B；原像逆着箭头从 B 找回 A。两者都作用于「子集」。
        </text>

        {subPanel(20, '① 像 f(S)：S = {1, 3}', {a: S, b: ['a']})}
        {subPanel(370, '② 原像 f⁻¹(T)：T = {a, b}', {a: ['1', '2', '3'], b: T})}

        <text x="20" y="346" className={styles.fact}>
          f(S) = {'{'}a{'}'}　·　f⁻¹(T) = {'{'}1, 2, 3{'}'}
        </text>
        <text x="20" y="370" className={styles.footNote}>
          原像可以是空集：f⁻¹({'{'}d{'}'}) = ∅，因为没有任何输入的样子落到 d。原像不是反函数。
        </text>
      </svg>
    </div>
  );
}

/* ==================================================================
 * 图 4：复合 g∘f —— 先走 f，再走 g
 * ================================================================== */

export function CompositionFigure() {
  const {A, B, C, f, g, composed} = MAP_COMPOSE;
  const aY = [120, 180, 240];
  const bY = [150, 210];
  const cY = [120, 180, 240];
  const xA = 108;
  const xB = 320;
  const xC = 520;
  const idx = (arr: readonly string[], v: string) => arr.indexOf(v);

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 330"
        role="img"
        aria-label="复合 g∘f：f 把 1、2 送到 x、把 3 送到 y，g 再把 x 送到 p、y 送到 q，所以 g∘f 把 1、2 送到 p、3 送到 q"
      >
        <defs>
          <Markers prefix="fm-comp" />
        </defs>
        <text x="20" y="24" className={styles.leadLabel}>
          复合 g∘f：先走 f，再走 g；读的时候从右往左。
        </text>

        <rect x="620" y="54" width="84" height="196" rx="12" className={styles.lane} />
        <text x="662" y="76" className={styles.laneTitle}>
          g∘f
        </text>
        {composed.map(([x, y], i) => (
          <text key={`comp-out-${x}`} x="662" y={112 + i * 30} className={styles.outText}>
            {x} ↦ {y}
          </text>
        ))}

        <text x={xA} y="76" className={styles.colTitle}>A</text>
        <text x={xB} y="76" className={styles.colTitle}>B</text>
        <text x={xC} y="76" className={styles.colTitle}>C</text>

        {A.map((x, i) => (
          <g key={`comp-a-${x}`}>
            <circle cx={xA} cy={aY[i]} r="14" className={styles.nodeA} />
            <text x={xA} y={aY[i] + 4.5} className={styles.nodeLabel}>
              {x}
            </text>
          </g>
        ))}
        {B.map((x, i) => (
          <g key={`comp-b-${x}`}>
            <circle cx={xB} cy={bY[i]} r="14" className={styles.nodeB} />
            <text x={xB} y={bY[i] + 4.5} className={styles.nodeLabel}>
              {x}
            </text>
          </g>
        ))}
        {C.map((x, i) => (
          <g key={`comp-c-${x}`}>
            <circle cx={xC} cy={cY[i]} r="14" className={styles.nodeC} />
            <text x={xC} y={cY[i] + 4.5} className={styles.nodeLabel}>
              {x}
            </text>
          </g>
        ))}

        {f.map(([x, y]) => (
          <Arrow
            key={`comp-f-${x}-${y}`}
            from={{x: xA, y: aY[idx(A, x)]}}
            to={{x: xB, y: bY[idx(B, y)]}}
            marker="fm-comp-f"
            line={styles.edgeF}
          />
        ))}
        {g.map(([x, y]) => (
          <Arrow
            key={`comp-g-${x}-${y}`}
            from={{x: xB, y: bY[idx(B, x)]}}
            to={{x: xC, y: cY[idx(C, y)]}}
            marker="fm-comp-g"
            line={styles.edgeG}
          />
        ))}

        <text x="20" y="288" className={styles.fact}>
          (g∘f)(1) = g(f(1)) = g(x) = p；(g∘f)(3) = g(f(3)) = g(y) = q。
        </text>
        <text x="20" y="314" className={styles.footNote}>
          定义要求：f: A→B 的值域落在 g 的定义域里（这里 f: A→B、g: B→C）。
        </text>
      </svg>
    </div>
  );
}
