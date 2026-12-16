import React from 'react';
// @ts-ignore
import styles from './ImplicitFunctionFigures.module.css';
import TeX from './TeX';

/**
 * 高等数学 第 8 章 09「隐函数求导公式」的两张静态图。
 *
 * 注意：JSX 字面量属性 tex="..." 里反斜杠只写一个（KaTeX 直接读）；
 * JS 字符串里的 tex 才需要双写（如 FLOW_STEPS 里的 '\\,'）。
 * 版面用普通 HTML + CSS，窄屏可自动换行。
 */

/* ==================================================================
 * 图 1：隐函数求导的三步流程
 * ================================================================== */

const FLOW_STEPS: {no: string; title: string; line: string; tex: string}[] = [
  {no: '①', title: '摆成 F = 0', line: '把方程全挪到左边', tex: 'F(x,\\,y)=0'},
  {no: '②', title: '两边对 x 求导', line: '把 y 看成 y(x)，用链式', tex: "F_x+F_y\\,y'=0"},
  {no: '③', title: '解出 y′', line: '移项，再把 F_y 除过去', tex: "y'=-\\dfrac{F_x}{F_y}"},
];

export function ImplicitFlowFigure() {
  return (
    <div className={styles.wrap}>
      <p className={styles.lead}>隐函数求导就三步：摆成 F = 0 → 两边对 x 求导 → 解出 y′。</p>
      <div className={styles.flowRow}>
        {FLOW_STEPS.map((s, i) => (
          <React.Fragment key={s.no}>
            {i > 0 ? <div className={styles.arrow}>→</div> : null}
            <div className={styles.stepCard}>
              <div className={styles.stepTitle}>
                {s.no} {s.title}
              </div>
              <div className={styles.stepLine}>{s.line}</div>
              <div className={styles.stepFormula}>
                <TeX tex={s.tex} />
              </div>
            </div>
          </React.Fragment>
        ))}
      </div>
      <p className={styles.footNote}>
        负号别丢；分母是 <TeX tex="F_y" /> —— 对「被当作因变量」的那个字母求的偏导。
      </p>
    </div>
  );
}

/* ==================================================================
 * 图 2：两种情形两条公式 —— 两个变量 / 三个变量
 * ================================================================== */

export function ImplicitFormulaFigure() {
  return (
    <div className={styles.wrap}>
      <p className={styles.lead}>两种常见情形：两个变量的方程定 y(x)；三个变量的方程定 z(x, y)。</p>

      <div className={styles.twoCols}>
        <div className={styles.cardOne}>
          <div className={styles.cardTitle}>① 两个变量</div>
          <div className={styles.headFormula}>
            <TeX tex="F(x,\,y)=0\ \Rightarrow\ y=y(x)" />
          </div>
          <div className={styles.bigFormula}>
            <TeX tex="\dfrac{dy}{dx}=-\dfrac{F_x}{F_y}" display />
          </div>
          <div className={styles.cardNote}>把 y 看成 x 的函数，两边对 x 求导</div>
          <div className={styles.cardExample}>
            例：<TeX tex="x^2+y^2=1" /> → <TeX tex="y'=-\dfrac{x}{y}" />
          </div>
          <div className={styles.cardExample}>
            在 <TeX tex="\left(\tfrac35,\ \tfrac45\right)" /> 处：<TeX tex="y'=-\tfrac34" />
          </div>
        </div>

        <div className={styles.cardTwo}>
          <div className={styles.cardTitle}>② 三个变量</div>
          <div className={styles.headFormula}>
            <TeX tex="F(x,\,y,\,z)=0\ \Rightarrow\ z=z(x,\,y)" />
          </div>
          <div className={styles.bigFormula}>
            <TeX tex="\dfrac{\partial z}{\partial x}=-\dfrac{F_x}{F_z}" display />
          </div>
          <div className={styles.bigFormula}>
            <TeX tex="\dfrac{\partial z}{\partial y}=-\dfrac{F_y}{F_z}" display />
          </div>
          <div className={styles.cardNote}>把 z 看成 x、y 的函数（对 x 求导时 y 是常数）</div>
          <div className={styles.cardExample}>
            例：<TeX tex="x^2+y^2+z^2=4" /> → <TeX tex="z_x=-\dfrac{x}{z}" />
          </div>
        </div>
      </div>

      <p className={styles.footNote}>
        分母的规律：对「被当作因变量」的那个字母求的偏导（<TeX tex="F_x" /> 就是{' '}
        <TeX tex="\partial F/\partial x" />）。
      </p>
      <p className={styles.footNote}>记住这一条，公式就不用背。</p>
    </div>
  );
}
