import React, { useState } from 'react';
import shell from './lab/lab.module.css';
import styles from './ChainRuleTree.module.css';
import TeX from './TeX';

/** 依赖树的三个层次：z 依赖 u、v；u、v 又各自依赖 x、y。 */
type Target = 'x' | 'y';

const NODES: Record<string, { x: number; y: number; label: string }> = {
  z: { x: 260, y: 46, label: 'z' },
  u: { x: 172, y: 150, label: 'u' },
  v: { x: 348, y: 150, label: 'v' },
  x: { x: 172, y: 256, label: 'x' },
  y: { x: 348, y: 256, label: 'y' },
};

// 每条边：起点 -> 终点，附带一个“偏导标签”
const EDGES: { a: string; b: string; tag: string }[] = [
  { a: 'z', b: 'u', tag: 'fᵤ' },
  { a: 'z', b: 'v', tag: 'fᵥ' },
  { a: 'u', b: 'x', tag: 'uₓ' },
  { a: 'u', b: 'y', tag: 'uᵧ' },
  { a: 'v', b: 'x', tag: 'vₓ' },
  { a: 'v', b: 'y', tag: 'vᵧ' },
];

function isActive(a: string, b: string, t: Target): boolean {
  if (a === 'z' && (b === 'u' || b === 'v')) return true;
  return b === t && (a === 'u' || a === 'v');
}

export default function ChainRuleTree(): React.ReactElement {
  const [target, setTarget] = useState<Target>('x');

  const activeNodes = new Set(['z', 'u', 'v', target]);

  return (
    <div className={shell.lab}>
      <div className={shell.head}>
        <span className={shell.kicker}>交互 · 依赖树</span>
        <h3 className={shell.title}>链式法则：沿每条路径把偏导乘起来</h3>
        <p className={shell.subtitle}>
          设 z = f(u, v)，而 u、v 又都是 x、y 的函数。选一个自变量，只看通向它的路径——
          每条路径上的偏导相乘，再把所有路径的结果相加。
        </p>
      </div>

      <div className={shell.controls}>
        <div className={shell.pillRow}>
          <button
            type="button"
            className={`${shell.pill} ${target === 'x' ? shell.pillActive : ''}`}
            onClick={() => setTarget('x')}
          >
            对 x 求偏导
          </button>
          <button
            type="button"
            className={`${shell.pill} ${target === 'y' ? shell.pillActive : ''}`}
            onClick={() => setTarget('y')}
          >
            对 y 求偏导
          </button>
        </div>
      </div>

      <div className={styles.canvasWrap}>
        <svg className={styles.svg} viewBox="0 0 520 300" role="img" aria-label="多元复合函数依赖树">
          {EDGES.map(({ a, b, tag }) => {
            const A = NODES[a];
            const B = NODES[b];
            const on = isActive(a, b, target);
            const mx = (A.x + B.x) / 2;
            const my = (A.y + B.y) / 2;
            return (
              <g key={`${a}-${b}`}>
                <line
                  x1={A.x}
                  y1={A.y}
                  x2={B.x}
                  y2={B.y}
                  className={`${styles.edge} ${on ? styles.edgeActive : ''}`}
                />
                {on && (
                  <text x={mx} y={my} className={styles.edgeLabel}>
                    {tag}
                  </text>
                )}
              </g>
            );
          })}
          {Object.entries(NODES).map(([key, n]) => {
            const on = activeNodes.has(key);
            const isBottom = key === target;
            return (
              <g key={key}>
                <circle
                  cx={n.x}
                  cy={n.y}
                  r={23}
                  className={`${styles.node} ${on ? styles.nodeActive : ''} ${
                    isBottom ? styles.nodeTarget : ''
                  }`}
                />
                <text x={n.x} y={n.y + 6} className={styles.nodeLabel}>
                  {n.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className={styles.formula}>
        <span className={styles.formulaHead}>
          对 <b>{target}</b> 求偏导，有两条路径：
        </span>
        <div className={styles.formulaBody}>
          <span className={styles.termA}>
            <TeX tex={`\\frac{\\partial f}{\\partial u}\\cdot\\frac{\\partial u}{\\partial ${target}}`} />
          </span>
          <span className={styles.plus}>+</span>
          <span className={styles.termB}>
            <TeX tex={`\\frac{\\partial f}{\\partial v}\\cdot\\frac{\\partial v}{\\partial ${target}}`} />
          </span>
        </div>
        <p className={styles.caption}>
          路径一：z → u → {target}，贡献 <TeX tex={`\\frac{\\partial f}{\\partial u}\\cdot\\frac{\\partial u}{\\partial ${target}}`} />；路径二：z → v → {target}，贡献 <TeX tex={`\\frac{\\partial f}{\\partial v}\\cdot\\frac{\\partial v}{\\partial ${target}}`} />。两条都通到 {target}，所以相加。
        </p>
        <p className={styles.caption}>图中边标签 fᵤ 表示 ∂f/∂u，uₓ 表示 ∂u/∂x（其余同理）。</p>
      </div>
    </div>
  );
}
