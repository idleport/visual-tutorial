import React from 'react';
// @ts-ignore
import styles from './TotalComputationFigures.module.css';

/**
 * 高等数学 第 8 章 09「全微分计算与形式不变性」的两张静态图。
 *
 * 约定：纯手绘 SVG，文字用 Unicode（∂ ⊗ →），不塞 KaTeX；条件类名 else 分支给真实类。
 */

/* ==================================================================
 * 图 1：全微分 dz 的两条腿 —— x 方向一份，y 方向一份
 * ================================================================== */

export function DzSplitFigure() {
  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 300"
        role="img"
        aria-label="全微分 dz 是两份小贡献相加：x 方向的偏导乘 dx，加上 y 方向的偏导乘 dy"
      >
        <text x="20" y="22" className={styles.leadLabel}>
          全微分不是凭空冒出来的：x 方向走一小步、y 方向走一小步，两份抬升加起来。
        </text>

        <rect x="20" y="42" width="330" height="128" rx="14" className={styles.cardX} />
        <text x="40" y="66" className={styles.panelTitle}>
          x 方向：走一小步 dx
        </text>
        <text x="40" y="112" className={styles.bigFormula}>
          ∂z/∂x · dx
        </text>
        <text x="40" y="146" className={styles.caption}>
          斜率是 fₓ，走了 dx，就抬高 fₓ·dx
        </text>

        <rect x="370" y="42" width="330" height="128" rx="14" className={styles.cardY} />
        <text x="390" y="66" className={styles.panelTitle}>
          y 方向：走一小步 dy
        </text>
        <text x="390" y="112" className={styles.bigFormula}>
          ∂z/∂y · dy
        </text>
        <text x="390" y="146" className={styles.caption}>
          斜率是 fᵧ，走了 dy，就抬高 fᵧ·dy
        </text>

        <rect x="120" y="188" width="480" height="58" rx="12" className={styles.totalBox} />
        <text x="360" y="225" className={styles.totalFormula}>
          dz = fₓ·dx + fᵧ·dy
        </text>

        <text x="20" y="284" className={styles.footNote}>
          例：z = x²y + 3y 在 (1, 2) 处 fₓ = 4、fᵧ = 4，于是 dz = 4dx + 4dy。
        </text>
      </svg>
    </div>
  );
}

/* ==================================================================
 * 图 2：一阶微分形式不变性 —— 同一个式子，两种身份
 * ================================================================== */

export function InvarianceFigure() {
  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 370"
        role="img"
        aria-label="一阶微分形式不变性：无论 u、v 是自变量还是中间变量，dz = ∂f/∂u·du + ∂f/∂v·dv 的形式都不变"
      >
        <text x="20" y="22" className={styles.leadLabel}>
          一阶微分形式不变性：同一个 dz 的式子，u、v 是「自变量」还是「中间变量」，写法都不变。
        </text>

        <rect x="150" y="36" width="420" height="46" rx="10" className={styles.formulaBand} />
        <text x="360" y="66" className={styles.topFormula}>
          dz = ∂f/∂u · du + ∂f/∂v · dv
        </text>

        <rect x="20" y="98" width="330" height="150" rx="14" className={styles.cardA} />
        <text x="40" y="122" className={styles.panelTitle}>
          情况 A：u、v 是自变量
        </text>
        <text x="40" y="152" className={styles.caption}>
          du、dv 就是各自独立的一小步。
        </text>
        <text x="40" y="180" className={styles.caption}>
          式子写到这里为止，不用展开。
        </text>
        <text x="40" y="222" className={styles.markOk}>
          ✓ 形式：∂f/∂u · du + ∂f/∂v · dv
        </text>

        <rect x="370" y="98" width="330" height="150" rx="14" className={styles.cardB} />
        <text x="390" y="122" className={styles.panelTitle}>
          情况 B：u、v 是 x、y 的函数
        </text>
        <text x="390" y="150" className={styles.caption}>
          du = uₓ dx + uᵧ dy，dv = vₓ dx + vᵧ dy
        </text>
        <text x="390" y="180" className={styles.caption}>
          代进去，整理成 dx、dy 的两项：
        </text>
        <text x="390" y="210" className={styles.smallFormula}>
          (fᵤuₓ + fᵥvₓ) dx + (fᵤuᵧ + fᵥvᵧ) dy
        </text>
        <text x="390" y="234" className={styles.caption}>
          括号里正是 ∂z/∂x 和 ∂z/∂y
        </text>

        <text x="360" y="284" className={styles.centerNote}>
          两种身份 → 同一个形式 → 同一个结果
        </text>

        <text x="20" y="322" className={styles.footNote}>
          形式不变，只对一阶成立。二阶微分换变量后会多出额外的项，不能照搬。
        </text>
      </svg>
    </div>
  );
}
