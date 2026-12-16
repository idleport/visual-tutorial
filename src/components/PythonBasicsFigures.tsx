import React from 'react';
// @ts-ignore
import styles from './PythonBasicsFigures.module.css';
import {
  PY_DIV_CASES,
  PY_FLOAT_DEMO,
  PY_PRECEDENCE_DEMO,
  PY_STRING_DEMO,
  PY_TRUTH_CASES,
  PY_SHORT_CIRCUIT_DEMO,
} from './figuresData';

/**
 * Python 编程第 1 章「变量、数据类型与运算」的四张静态图。
 *
 * 约定：
 *   - 数字全部来自 figuresData 的计算：// 与 % 用 floor 复算，0.1 的二进制用长除，
 *     浮点性十六进制位用 DataView 读真实的 64 位；
 *   - 文字用 Unicode（→、·、−），不塞 KaTeX；
 *   - 条件类名的 else 分支一律给真实类，避免 <rect> 退回默认黑填充。
 */

const minus = (text: string) => text.replace('-', '−');

/* ==================================================================
 * 图 1：名字是标签，不是盒子
 * ================================================================== */

const PANEL_X = [20, 252, 484];
const PANEL_W = 216;

export function NameBindingFigure() {
  const panel = (i: number, title: string) => (
    <g key={title}>
      <rect x={PANEL_X[i]} y="40" width={PANEL_W} height="232" rx="14" className={styles.card} />
      <text x={PANEL_X[i] + 14} y="64" className={styles.panelTitle}>
        {title}
      </text>
    </g>
  );

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 320"
        role="img"
        aria-label="a = 1 让名字 a 指向整数对象 1；b = a 让 b 也指向同一个对象；a = a + 1 先造出新对象 2，再把 a 改指向它，b 仍指向 1"
      >
        <defs>
          <marker id="pbArrow1" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0,0 L8,4 L0,8 z" className={styles.arrowHead} />
          </marker>
        </defs>

        <text x="20" y="22" className={styles.leadLabel}>
          = 不是往盒子里装值：先算出右边的对象，再把左边的名字指过去。
        </text>

        {panel(0, 'a = 1')}
        <rect x="34" y="104" width="40" height="32" rx="10" className={styles.nameBox} />
        <text x="54" y="125" className={styles.nameText}>
          a
        </text>
        <line x1="76" y1="120" x2="130" y2="120" className={styles.edge} markerEnd="url(#pbArrow1)" />
        <rect x="134" y="96" width="72" height="48" rx="12" className={styles.objBox} />
        <text x="170" y="127" className={styles.objText}>
          1
        </text>
        <text x="34" y="202" className={styles.noteLine}>
          a 指向整数对象 1
        </text>
        <text x="34" y="220" className={styles.noteLine}>
          此时还没有任何复制
        </text>

        {panel(1, 'b = a')}
        <rect x="266" y="84" width="40" height="30" rx="10" className={styles.nameBox} />
        <text x="286" y="104" className={styles.nameText}>
          a
        </text>
        <rect x="266" y="150" width="40" height="30" rx="10" className={styles.nameBox} />
        <text x="286" y="170" className={styles.nameText}>
          b
        </text>
        <line x1="308" y1="100" x2="378" y2="130" className={styles.edge} markerEnd="url(#pbArrow1)" />
        <line x1="308" y1="164" x2="378" y2="152" className={styles.edge} markerEnd="url(#pbArrow1)" />
        <rect x="382" y="118" width="72" height="48" rx="12" className={styles.objBox} />
        <text x="418" y="149" className={styles.objText}>
          1
        </text>
        <text x="266" y="202" className={styles.noteLine}>
          a、b 两个名字
        </text>
        <text x="266" y="220" className={styles.noteLine}>
          指着同一个对象，没有复制
        </text>

        {panel(2, 'a = a + 1')}
        <rect x="498" y="80" width="40" height="30" rx="10" className={styles.nameBox} />
        <text x="518" y="100" className={styles.nameText}>
          a
        </text>
        <rect x="498" y="150" width="40" height="30" rx="10" className={styles.nameBox} />
        <text x="518" y="170" className={styles.nameText}>
          b
        </text>
        <line x1="540" y1="96" x2="608" y2="94" className={styles.edge} markerEnd="url(#pbArrow1)" />
        <line x1="540" y1="164" x2="608" y2="164" className={styles.edge} markerEnd="url(#pbArrow1)" />
        <rect x="612" y="72" width="72" height="44" rx="12" className={styles.objNew} />
        <text x="648" y="100" className={styles.objText}>
          2
        </text>
        <rect x="612" y="142" width="72" height="44" rx="12" className={styles.objBox} />
        <text x="648" y="170" className={styles.objText}>
          1
        </text>
        <text x="498" y="202" className={styles.noteLine}>
          先算出新对象 2，
        </text>
        <text x="498" y="220" className={styles.noteLine}>
          再把 a 改指向它；b 没动
        </text>

        <text x="20" y="304" className={styles.footNote}>
          再看一眼：a 换了对象，b 还停在 1 上。两个名字各指各的，谁也不跟着谁变。
        </text>
      </svg>
    </div>
  );
}

/* ==================================================================
 * 图 2：// 是向下取整，不是向零截断
 * ================================================================== */

const TICK_VALUES = [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5];
const tickX = (v: number) => 360 + v * 52;

export function DivmodNumberLineFigure() {
  const row = (index: number, axisY: number) => {
    const c = PY_DIV_CASES[index];
    const exact = minus(String(c.exact));
    const qText = c.q < 0 ? `(${minus(String(c.q))})` : String(c.q);
    const exactPart = `${c.aText} / ${c.b} = ${exact}`;
    const identity = `${c.aText} = ${c.b} × ${qText} + ${c.r}`;
    return (
      <g key={c.aText}>
        <text x="20" y={axisY - 40} className={styles.rowLabel}>
          {c.aText} ÷ {c.b}
        </text>
        <line x1={tickX(-5)} y1={axisY} x2={tickX(5)} y2={axisY} className={styles.axis} />
        {TICK_VALUES.map((v) => (
          <g key={v}>
            <line x1={tickX(v)} y1={axisY - 5} x2={tickX(v)} y2={axisY + 5} className={styles.tick} />
            <text
              x={tickX(v)}
              y={axisY + 22}
              className={v === c.q ? styles.tickHit : styles.tickText}>
              {minus(String(v))}
            </text>
          </g>
        ))}
        <circle cx={tickX(c.exact)} cy={axisY} r="5" className={styles.point} />
        <text x={tickX(c.exact)} y={axisY - 14} className={styles.pointLabel}>
          {exactPart}
        </text>
        <text x="20" y={axisY + 50} className={styles.noteLine}>
          {exactPart}：真除法，结果是 float
        </text>
        <text x="20" y={axisY + 70} className={styles.equation}>
          {identity}  →  {c.aText} // {c.b} = {minus(String(c.q))}，{c.aText} % {c.b} = {c.r}
        </text>
      </g>
    );
  };

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 360"
        role="img"
        aria-label="数轴对比：7/2=3.5，向下取整得到 3；−7/2=−3.5，向下取整得到 −4，而不是 −3；余数满足 a=b*q+r"
      >
        <text x="20" y="22" className={styles.leadLabel}>
          // 取的是数轴上「它下边最近的那一格」：7/2 落 3、−7/2 落 −4，不是把 −3.5 的零头砍掉。
        </text>
        {row(0, 106)}
        {row(1, 252)}
        <text x="20" y="346" className={styles.footNote}>
          高亮的刻度是商，圆点是除法的结果；两者之间的距离，就是余数要补上的那一截。
        </text>
      </svg>
    </div>
  );
}

/* ==================================================================
 * 图 3：0.1 在二进制里除不尽 —— 存进去的是近似值
 * ================================================================== */

const bitGroups = (bits: string, perGroup = 4) => {
  const groups: string[] = [];
  for (let i = 0; i < bits.length; i += perGroup) groups.push(bits.slice(i, i + perGroup));
  return groups;
};

export function FloatBinaryFigure() {
  const bits = PY_FLOAT_DEMO.tenthBits;
  const groups = bitGroups(bits);
  const bitW = 14;
  const bitGap = 2;
  const groupGap = 10;
  const groupW = 4 * bitW + 3 * bitGap;
  const totalW = groups.length * groupW + (groups.length - 1) * groupGap;
  const x0 = (720 - totalW) / 2;

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 370"
        role="img"
        aria-label="0.1 的二进制展开是 0.0001100110011 循环；双精度存的是最接近的近似值；0.1 加 0.2 与 0.3 的 64 位模式只差最后一位"
      >
        <text x="20" y="22" className={styles.leadLabel}>
          十进制里除不尽的 1/10，换成二进制也除不尽：存进去的只是最接近的一个近似值。
        </text>

        <text x="20" y="58" className={styles.rowLabel}>
          0.1 的二进制展开（前 {bits.length} 位）
        </text>

        {groups.map((group, gi) =>
          group.split('').map((bit, bi) => {
            const index = gi * 4 + bi;
            const x = x0 + gi * (groupW + groupGap) + bi * (bitW + bitGap);
            // 从第 4 位（下标 3）起每 4 位循环 1100：把第一轮循环节标成「热」色
            const repeat = index >= 3 && index < 7;
            return (
              <g key={index}>
                <rect
                  x={x}
                  y="72"
                  width={bitW}
                  height="26"
                  rx="4"
                  className={bit === '1' ? styles.bitOne : styles.bitZero}
                />
                <text x={x + bitW / 2} y="89" className={repeat ? styles.bitTextHot : styles.bitText}>
                  {bit}
                </text>
              </g>
            );
          }),
        )}
        <text x={x0 + totalW + 8} y="89" className={styles.bitText}>
          …
        </text>
        <text x="20" y="122" className={styles.noteLine}>
          从第 4 位起，每 4 位重复一次：1100 1100 1100 …（循环节 1100，怎么除都除不尽）
        </text>
        <text x="20" y="148" className={styles.noteLine}>
          双精度只留得下 53 位有效数字：后面的舍掉，存进 64 位的是最接近的那个近似值。
        </text>
        <text x="20" y="176" className={styles.hexLine}>
          0.1 的 64 位模式：{PY_FLOAT_DEMO.tenthHex}
        </text>

        <line x1="20" y1="196" x2="700" y2="196" className={styles.sep} />

        <text x="20" y="228" className={styles.rowLabel}>
          0.1 + 0.2
        </text>
        <text x="130" y="228" className={styles.hexLine}>
          = {PY_FLOAT_DEMO.sumText}
        </text>
        <text x="470" y="228" className={styles.hexLine}>
          {PY_FLOAT_DEMO.sumHex}
        </text>

        <text x="20" y="262" className={styles.rowLabel}>
          0.3
        </text>
        <text x="130" y="262" className={styles.hexLine}>
          = {PY_FLOAT_DEMO.threeText}
        </text>
        <text x="470" y="262" className={styles.hexLine}>
          {PY_FLOAT_DEMO.threeHex}
        </text>

        <text x="20" y="300" className={styles.noteLine}>
          两个 64 位模式只在最后一位不同（…3334 对 …3333），差 {minus(String(PY_FLOAT_DEMO.gap))}。
        </text>
        <text x="20" y="328" className={styles.noteWarn}>
          所以 0.1 + 0.2 == 0.3 得到 False：肉眼看不出来，机器分得清。
        </text>
        <text x="20" y="356" className={styles.footNote}>
          比较浮点数别用 ==：看差值是否足够小（math.isclose），或者改用 Decimal。
        </text>
      </svg>
    </div>
  );
}

/* ==================================================================
 * 图 4：列表能原地改，字符串只能换一个新对象
 * ================================================================== */

export function MutabilityFigure() {
  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 396"
        role="img"
        aria-label="列表 a 执行 a[0]='J' 后还是同一个对象，内容就地变了；字符串 s 不能做 s[0]='J'，只能 s.replace 得到新字符串并把 s 指过去"
      >
        <defs>
          <marker id="pbArrow2" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0,0 L8,4 L0,8 z" className={styles.arrowHead} />
          </marker>
        </defs>

        <text x="20" y="22" className={styles.leadLabel}>
          同样是改一格：列表能就地改，字符串只能拿方法算出新串、再让名字改指过去。
        </text>

        <rect x="20" y="40" width="330" height="320" rx="14" className={styles.card} />
        <text x="34" y="64" className={styles.panelTitle}>
          列表：原地改，还是同一个对象
        </text>
        <rect x="34" y="88" width="36" height="30" rx="10" className={styles.nameBox} />
        <text x="52" y="108" className={styles.nameText}>
          a
        </text>
        <line x1="70" y1="103" x2="98" y2="103" className={styles.edge} markerEnd="url(#pbArrow2)" />
        <rect x="102" y="78" width="230" height="50" rx="12" className={styles.objBox} />
        <text x="217" y="108" className={styles.objText}>
          {"['H', 'i']"}
        </text>
        <line x1="217" y1="128" x2="217" y2="166" className={styles.edge} markerEnd="url(#pbArrow2)" />
        <text x="232" y="152" className={styles.edgeLabel}>
          a[0] = 'J'
        </text>
        <rect x="102" y="168" width="230" height="50" rx="12" className={styles.objBox} />
        <text x="217" y="198" className={styles.objText}>
          {"['J', 'i']"}
        </text>
        <text x="34" y="248" className={styles.noteOk}>
          同一个列表对象，id(a) 前后不变
        </text>
        <text x="34" y="270" className={styles.noteLine}>
          改的是对象肚子里的第 0 格；
        </text>
        <text x="34" y="292" className={styles.noteLine}>
          名字 a 还指着它，根本没挪窝。
        </text>

        <rect x="370" y="40" width="330" height="320" rx="14" className={styles.card} />
        <text x="384" y="64" className={styles.panelTitle}>
          字符串：不能改，只能换新的
        </text>
        <rect x="384" y="88" width="36" height="30" rx="10" className={styles.nameBox} />
        <text x="402" y="108" className={styles.nameText}>
          s
        </text>
        <line x1="420" y1="103" x2="448" y2="103" className={styles.edge} markerEnd="url(#pbArrow2)" />
        <rect x="452" y="78" width="200" height="50" rx="12" className={styles.objBox} />
        <text x="552" y="108" className={styles.objText}>
          "Hi"
        </text>
        <text x="430" y="150" className={styles.noteWarn}>
          s[0] = 'J'  →  TypeError
        </text>
        <text x="430" y="186" className={styles.edgeLabel}>
          s = s.replace('H', 'J')
        </text>
        <path d="M 402 118 L 402 231 L 448 231" className={styles.edge} markerEnd="url(#pbArrow2)" />
        <rect x="452" y="206" width="200" height="50" rx="12" className={styles.objNew} />
        <text x="552" y="236" className={styles.objText}>
          "Ji"
        </text>
        <text x="384" y="284" className={styles.noteOk}>
          'Hi' 这个旧字符串原封不动
        </text>
        <text x="384" y="306" className={styles.noteLine}>
          新字符串 'Ji' 是另造的对象，
        </text>
        <text x="384" y="328" className={styles.noteLine}>
          只是名字 s 改指向了它。
        </text>

        <text x="20" y="382" className={styles.footNote}>
          能不能原地改由类型说了算：列表可以；int、float、str、bool、None 不行（元组也不行）。
        </text>
      </svg>
    </div>
  );
}

/* ==================================================================
 * 图 5：名字的规矩（1.1）
 * ================================================================== */

export function NameRulesFigure() {
  const cases = [
    {name: 'total_score', ok: true, why: '字母 + 下划线，合法'},
    {name: '2nd', ok: false, why: '数字不能开头'},
    {name: 'if', ok: false, why: '关键字不能当名字'},
    {name: 'Score', ok: true, why: '大小写不同，是另一个名字'},
  ];

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 240"
        role="img"
        aria-label="变量名的规矩：total_score 和 Score 合法；2nd 不能数字开头，if 是关键字"
      >
        <text x="20" y="22" className={styles.leadLabel}>
          名字的规矩：字母、数字、下划线，不能数字开头；区分大小写，关键字不能当名字。
        </text>

        {cases.map((c, i) => {
          const x = 20 + i * 172;
          return (
            <g key={c.name}>
              <rect
                x={x}
                y="44"
                width="160"
                height="120"
                rx="12"
                className={c.ok ? styles.nameOk : styles.nameBad}
              />
              <text x={x + 80} y="86" className={styles.nameText}>
                {c.name}
              </text>
              <text x={x + 80} y="116" className={c.ok ? styles.okText : styles.badText}>
                {c.ok ? '✓ 可以' : '✗ 不行'}
              </text>
              <text x={x + 80} y="142" className={styles.nameWhy}>
                {c.why}
              </text>
            </g>
          );
        })}

        <text x="20" y="206" className={styles.footNote}>
          惯例是小写字母加下划线（total_score）；Python 对大小写敏感，Score 与 score 是两个名字。
        </text>
      </svg>
    </div>
  );
}

/* ==================================================================
 * 图 6：优先级与结合方向（1.2）
 * ================================================================== */

export function PrecedenceFigure() {
  const d = PY_PRECEDENCE_DEMO;
  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 300"
        role="img"
        aria-label="2 ** 3 ** 2 右结合得 512；-2 ** 2 等于 -(2 ** 2) 得 -4；(-2) ** 2 得 4"
      >
        <text x="20" y="22" className={styles.leadLabel}>
          同一串计算里，先算谁由优先级和结合方向说了算。
        </text>

        <rect x="20" y="42" width="330" height="190" rx="14" className={styles.card} />
        <text x="34" y="68" className={styles.panelTitle}>
          ① 2 ** 3 ** 2：** 是右结合
        </text>
        <text x="34" y="108" className={styles.equation}>
          2 ** 3 ** 2
        </text>
        <text x="34" y="138" className={styles.noteLine}>
          先算右边：3 ** 2 = 9
        </text>
        <text x="34" y="162" className={styles.noteLine}>
          再算：2 ** 9 = {d.grouped}
        </text>
        <text x="34" y="200" className={styles.bigAnswer}>
          = {d.rightAssoc}
        </text>
        <text x="34" y="222" className={styles.footNote}>
          写成 (2 ** 3) ** 2 才是 64
        </text>

        <rect x="370" y="42" width="330" height="190" rx="14" className={styles.card} />
        <text x="384" y="68" className={styles.panelTitle}>
          ② -2 ** 2：一元负号比 ** 低
        </text>
        <text x="384" y="108" className={styles.equation}>
          -2 ** 2
        </text>
        <text x="384" y="138" className={styles.noteLine}>
          先算：2 ** 2 = 4
        </text>
        <text x="384" y="162" className={styles.noteLine}>
          再取负：-(2 ** 2) = {d.negPow}
        </text>
        <text x="384" y="200" className={styles.bigAnswer}>
          = {d.negPow}
        </text>
        <text x="384" y="222" className={styles.footNote}>
          (-2) ** 2 才是 {d.negGrouped}
        </text>

        <text x="20" y="282" className={styles.footNote}>
          口诀：** 前面有负号先算 **；** 连写从右往左算。
        </text>
      </svg>
    </div>
  );
}

/* ==================================================================
 * 图 7：比较浮点数的三把尺子（1.3）
 * ================================================================== */

export function FloatCompareFigure() {
  const isClose = Math.abs(PY_FLOAT_DEMO.gap) < 1e-9;
  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 270"
        role="img"
        aria-label="0.1 + 0.2 == 0.3 得到 False；math.isclose 得到 True；Decimal 的加法也得到 True"
      >
        <text x="20" y="22" className={styles.leadLabel}>
          比较 0.1 + 0.2 和 0.3：三种写法，三个结果。
        </text>

        <rect x="20" y="42" width="220" height="164" rx="14" className={styles.card} />
        <text x="130" y="68" className={styles.panelTitle} textAnchor="middle">
          == 直接比
        </text>
        <text x="130" y="108" className={styles.equation} textAnchor="middle">
          0.1 + 0.2 == 0.3
        </text>
        <text x="130" y="154" className={styles.badText}>
          False
        </text>
        <text x="130" y="186" className={styles.footNote} textAnchor="middle">
          差 {PY_FLOAT_DEMO.gap.toExponential(2)}
        </text>

        <rect x="250" y="42" width="220" height="164" rx="14" className={styles.card} />
        <text x="360" y="68" className={styles.panelTitle} textAnchor="middle">
          看差值够不够小
        </text>
        <text x="360" y="108" className={styles.equation} textAnchor="middle">
          math.isclose(a, b)
        </text>
        <text x="360" y="154" className={styles.okText}>
          {isClose ? 'True' : 'False'}
        </text>
        <text x="360" y="186" className={styles.footNote} textAnchor="middle">
          容差 1e-09（默认）
        </text>

        <rect x="480" y="42" width="220" height="164" rx="14" className={styles.card} />
        <text x="590" y="68" className={styles.panelTitle} textAnchor="middle">
          Decimal 按十进制算
        </text>
        <text x="590" y="108" className={styles.equation} textAnchor="middle">
          Decimal('0.1') + …
        </text>
        <text x="590" y="154" className={styles.okText}>
          True
        </text>
        <text x="590" y="186" className={styles.footNote} textAnchor="middle">
          算钱用它
        </text>

        <text x="20" y="246" className={styles.footNote}>
          == 看的是两个 64 位模式是不是一模一样：0.1+0.2 与 0.3 的最后一位不同，所以是 False。
        </text>
      </svg>
    </div>
  );
}

/* ==================================================================
 * 图 8：字符串的下标与切片（1.4）
 * ================================================================== */

export function StringSliceFigure() {
  const d = PY_STRING_DEMO;
  const chars = [...d.word];
  const boxW = 60;
  const gap = 16;
  const x0 = (720 - (chars.length * boxW + (chars.length - 1) * gap)) / 2;

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 240"
        role="img"
        aria-label="字符串 hello 的每个字符也有下标，s[1:4] 取到下标 1、2、3，是 ell"
      >
        <text x="20" y="22" className={styles.leadLabel}>
          字符串和列表一样按下标取：从 0 开始数，切片停在你说的下标之前。
        </text>

        {chars.map((ch, i) => {
          const x = x0 + i * (boxW + gap);
          const picked = i >= d.start && i < d.stop;
          return (
            <g key={i}>
              <text x={x + boxW / 2} y="62" className={styles.tickText}>
                {i}
              </text>
              <rect
                x={x}
                y="72"
                width={boxW}
                height="54"
                rx="10"
                className={picked ? styles.boxHot : styles.box}
              />
              <text x={x + boxW / 2} y="108" className={styles.valueText}>
                {ch}
              </text>
              <text x={x + boxW / 2} y="150" className={styles.tickText}>
                {i - d.length}
              </text>
            </g>
          );
        })}

        <text x="360" y="190" className={styles.formulaText}>
          s[1:4] → '{d.picked}'
        </text>
        <text x="360" y="218" className={styles.footNote}>
          绿色的三格是下标 1、2、3；下标 4 的 'o' 不在里面。len(s) = {d.length}。
        </text>
      </svg>
    </div>
  );
}

/* ==================================================================
 * 图 9：bool() 的真值表（1.5）
 * ================================================================== */

export function TruthinessFigure() {
  const falseCases = PY_TRUTH_CASES.filter((c) => !c.truthy);
  const trueCases = PY_TRUTH_CASES.filter((c) => c.truthy);
  const ordered = [...falseCases, ...trueCases];
  const perRow = 5;

  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 320"
        role="img"
        aria-label="bool 的真值：0、0.0、空串、空列表、空字典、空元组、空集合、None、False 是假，其余是正"
      >
        <text x="20" y="22" className={styles.leadLabel}>
          bool(x) 看的是「空不空、零不零」：下面这些是假，其余都是真。
        </text>

        {ordered.map((c, i) => {
          const col = i % perRow;
          const row = Math.floor(i / perRow);
          const x = 20 + col * 140;
          const y = 44 + row * 66;
          return (
            <g key={c.label}>
              <rect
                x={x}
                y={y}
                width="126"
                height="50"
                rx="10"
                className={c.truthy ? styles.truthTrue : styles.truthFalse}
              />
              <text x={x + 63} y={y + 32} className={styles.truthLabel}>
                {c.label}
              </text>
            </g>
          );
        })}

        <text x="20" y="304" className={styles.footNote}>
          红色块是假，绿色块是真；bool('0') 和 bool('False') 都是 True —— 非空字符串永远为真。
        </text>
      </svg>
    </div>
  );
}

/* ==================================================================
 * 图 10：and / or 的短路（1.5）
 * ================================================================== */

export function ShortCircuitFigure() {
  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 270"
        role="img"
        aria-label="x 不等于 0 且 10 除以 x 大于 1：x=0 时左边为假，右边不执行，结果是 False，不会报错"
      >
        <text x="20" y="22" className={styles.leadLabel}>
          短路：and 左边为假，右边根本不执行；or 左边为真，右边也不执行。
        </text>
        <text x="360" y="58" className={styles.formulaText}>
          x != 0 and 10 / x &gt; 1
        </text>

        {PY_SHORT_CIRCUIT_DEMO.map((c, i) => {
          const y = 82 + i * 78;
          const ok = c.left;
          return (
            <g key={c.x}>
              <rect x="20" y={y} width="680" height="62" rx="10" className={styles.card} />
              <text x="40" y={y + 37} className={styles.equation}>
                x = {c.x}
              </text>
              <text x="140" y={y + 37} className={ok ? styles.noteOk : styles.noteWarn}>
                x != 0 → {c.left ? 'True' : 'False'}
              </text>
              <text x="330" y={y + 37} className={styles.noteLine}>
                {ok ? c.rightText : '左边为假 → 短路，右边不求值'}
              </text>
              <text x="600" y={y + 37} className={styles.noteLine}>
                → {c.result}
              </text>
            </g>
          );
        })}

        <text x="20" y="258" className={styles.footNote}>
          x = 0 时 10 / x 根本不会算，所以不会 ZeroDivisionError；这也是 name = name or 'anonymous' 的用法来源。
        </text>
      </svg>
    </div>
  );
}

/* ==================================================================
 * 图 11：类型转换的坑（1.6）
 * ================================================================== */

export function ConversionFigure() {
  const cases = [
    {expr: "int('12')", value: '12', ok: true},
    {expr: "int('12.5')", value: 'ValueError', ok: false},
    {expr: 'int(3.9)', value: '3', ok: true},
    {expr: "float('1e3')", value: '1000.0', ok: true},
    {expr: 'str(3.0)', value: "'3.0'", ok: true},
    {expr: "bool('0')", value: 'True', ok: true},
  ];
  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 300"
        role="img"
        aria-label="常见类型转换的结果：int('12') 得 12，int('12.5') 抛 ValueError，int(3.9) 得 3，float('1e3') 得 1000.0，str(3.0) 得 '3.0'，bool('0') 得 True"
      >
        <text x="20" y="22" className={styles.leadLabel}>
          类型转换都写出来：输入是字符串时要自己转，转不了就当场报错。
        </text>

        {cases.map((c, i) => {
          const col = i % 3;
          const row = Math.floor(i / 3);
          const x = 20 + col * 232;
          const y = 46 + row * 110;
          return (
            <g key={c.expr}>
              <rect x={x} y={y} width="220" height="90" rx="12" className={styles.card} />
              <text x={x + 110} y={y + 34} className={styles.equation} textAnchor="middle">
                {c.expr}
              </text>
              <text x={x + 110} y={y + 70} className={c.ok ? styles.okText : styles.badText}>
                → {c.value}
              </text>
            </g>
          );
        })}

        <text x="20" y="286" className={styles.footNote}>
          int(3.9) 是向零截断，不是四舍五入；int('12.5') 要先 float('12.5') 再 int()。
        </text>
      </svg>
    </div>
  );
}

/* ==================================================================
 * 图 12：type() 与 isinstance()（1.6）
 * ================================================================== */

export function TypeCheckFigure() {
  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 720 250"
        role="img"
        aria-label="type(3) 是 int；isinstance(True, int) 是 True，因为 bool 是 int 的子类；isinstance(2, (int, float)) 是 True"
      >
        <text x="20" y="22" className={styles.leadLabel}>
          想知道一个值是什么类型：type(x) 给出最具体的类，isinstance(x, 类) 还会认子类。
        </text>

        <rect x="20" y="44" width="220" height="126" rx="12" className={styles.card} />
        <text x="130" y="86" className={styles.equation} textAnchor="middle">
          type(3)
        </text>
        <text x="130" y="122" className={styles.noteLine} textAnchor="middle">
          &lt;class 'int'&gt;
        </text>
        <text x="130" y="150" className={styles.footNote} textAnchor="middle">
          只给最具体的那一类
        </text>

        <rect x="250" y="44" width="220" height="126" rx="12" className={styles.card} />
        <text x="360" y="86" className={styles.equation} textAnchor="middle">
          isinstance(True, int)
        </text>
        <text x="360" y="122" className={styles.okText}>
          True
        </text>
        <text x="360" y="150" className={styles.footNote} textAnchor="middle">
          bool 是 int 的子类
        </text>

        <rect x="480" y="44" width="220" height="126" rx="12" className={styles.card} />
        <text x="590" y="86" className={styles.equation} textAnchor="middle">
          isinstance(2, (int, float))
        </text>
        <text x="590" y="122" className={styles.okText}>
          True
        </text>
        <text x="590" y="150" className={styles.footNote} textAnchor="middle">
          第二个参数可以是一个元组
        </text>

        <text x="20" y="226" className={styles.footNote}>
          判断「是不是这类」用 isinstance，不要用 type(x) == int（那样 True 会被漏掉）。
        </text>
      </svg>
    </div>
  );
}

/* ==================================================================
 * 章导览通用：本章地图（1 章 / 3–6 章导览用）
 * ================================================================== */

export function PythonChapterMapFigure({
  items,
  caption = '本章地图：一章拆成几节，一节管一件事。',
}: {
  items: readonly {no: string; title: string}[];
  caption?: string;
}) {
  const rows = Math.ceil(items.length / 2);
  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox={`0 0 720 ${48 + rows * 54}`}
        role="img"
        aria-label="本章地图"
      >
        <text x="20" y="22" className={styles.leadLabel}>
          {caption}
        </text>
        {items.map((it, i) => {
          const col = i % 2;
          const row = Math.floor(i / 2);
          const x = 20 + col * 350;
          const y = 40 + row * 54;
          return (
            <g key={it.no}>
              <rect x={x} y={y} width="330" height="44" rx="10" className={styles.card} />
              <text x={x + 14} y={y + 28} className={styles.mapNo}>
                {it.no}
              </text>
              <text x={x + 62} y={y + 28} className={styles.mapTitle}>
                {it.title}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
