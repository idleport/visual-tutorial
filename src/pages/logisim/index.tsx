import type {ReactNode} from 'react';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';
import Link from '@docusaurus/Link';
import DownloadLink from '@site/src/components/DownloadLink';
import styles from './index.module.css';

/**
 * Logisim 动手项目（/logisim）。
 *
 * 与课程正文分开：Logisim 要装软件、判分在读者本机，属于「动手做项目」而不是「读一讲」。
 * 理论留在各讲，真电路集中到这里。以后 ALU、寄存器堆、单周期 CPU 都往这页加。
 */

const projects = [
  {no: '①', name: '全加器', desc: '两个异或 + 三个与门 + 一个或门，8 组向量判对错。', state: '可做' as const},
  {no: '②', name: 'ALU', desc: '加减与或、移位、比较，用 op 信号切换。', state: '规划中' as const},
  {no: '③', name: '寄存器堆与 RAM', desc: '用 D 触发器扩出能存能取的存储。', state: '规划中' as const},
  {no: '④', name: '单周期 CPU', desc: '数据通路 + 控制器，跑通几条指令。', state: '规划中' as const},
];

function FullAdderFigure(): ReactNode {
  return (
    <figure className={`${styles.figure} ${styles.figureWide}`}>
      <svg viewBox="0 0 660 300" width="100%" role="img" aria-label="全加器由两条并行的小电路组成：上面算本位和，下面算进位">
        <g fill="none" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.6">
          <rect x="150" y="46" width="330" height="74" rx="12" strokeDasharray="6 5" />
          <rect x="150" y="166" width="330" height="96" rx="12" strokeDasharray="6 5" />
        </g>
        <text x="315" y="72" textAnchor="middle" fontSize="17" fill="currentColor">两个异或门级联</text>
        <text x="315" y="98" textAnchor="middle" fontSize="15" fill="currentColor" fillOpacity="0.75">(A ⊕ B) 再与 Cin 异或 → 本位和 S</text>
        <text x="315" y="192" textAnchor="middle" fontSize="17" fill="currentColor">三个与门 + 一个三输入或门</text>
        <text x="315" y="218" textAnchor="middle" fontSize="15" fill="currentColor" fillOpacity="0.75">A·B、B·Cin、A·Cin 相或 → 进位 Cout</text>
        <text x="315" y="244" textAnchor="middle" fontSize="14" fill="currentColor" fillOpacity="0.65">「至少两个 1 就进位」就是多数表决</text>
        <g fontSize="20" fill="currentColor">
          <text x="60" y="66" textAnchor="middle">A</text>
          <text x="60" y="112" textAnchor="middle">B</text>
          <text x="60" y="192" textAnchor="middle">Cin</text>
          <text x="602" y="92" textAnchor="middle">S</text>
          <text x="602" y="222" textAnchor="middle">Cout</text>
        </g>
        <g stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.6" fill="none">
          <path d="M78 60 L120 60 L120 83 L150 83" />
          <path d="M78 106 L110 106 L110 100 L150 100" />
          <path d="M78 186 L118 186 L118 214 L150 214" />
          <path d="M480 83 L520 83 L520 88 L584 88" />
          <path d="M480 214 L520 214 L520 222 L584 222" />
        </g>
        <g fill="currentColor" fillOpacity="0.4">
          <circle cx="120" cy="60" r="3" />
          <circle cx="118" cy="186" r="3" />
        </g>
      </svg>
      <figcaption>
        图 1：全加器拆开只有两条并行的小电路——上面算本位和，下面算进位。搭的时候也照这两条线走。
        <span className={styles.hint}>（图较宽，可左右滑动看全）</span>
      </figcaption>
    </figure>
  );
}

function FlowFigure(): ReactNode {
  return (
    <figure className={`${styles.figure} ${styles.figureWide}`}>
      <svg viewBox="0 0 680 190" width="100%" role="img" aria-label="动手判分的流程：搭电路、命名引脚、放好向量、一条命令，最后通过或据提示修正">
        <g fill="none" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.6">
          <rect x="12" y="60" width="112" height="54" rx="10" />
          <rect x="150" y="60" width="112" height="54" rx="10" />
          <rect x="288" y="60" width="112" height="54" rx="10" />
          <rect x="426" y="60" width="150" height="54" rx="10" />
          <rect x="426" y="132" width="220" height="46" rx="10" strokeDasharray="5 4" />
        </g>
        <g fontSize="15" fill="currentColor" textAnchor="middle">
          <text x="68" y="84">① 搭电路</text>
          <text x="68" y="104" fontSize="12.5" fillOpacity="0.7">两个异或 + 三门</text>
          <text x="206" y="84">② 命名引脚</text>
          <text x="206" y="104" fontSize="12.5" fillOpacity="0.7">A B Cin S Cout</text>
          <text x="344" y="84">③ 放好向量</text>
          <text x="344" y="104" fontSize="12.5" fillOpacity="0.7">.txt 与 .circ 同目录</text>
          <text x="501" y="84">④ 跑 -w 命令</text>
          <text x="501" y="104" fontSize="12.5" fillOpacity="0.7">通过：8，失败：0</text>
          <text x="536" y="160" fontSize="13" fillOpacity="0.8">失败 → 按「第几行、哪个引脚」改</text>
        </g>
        <g stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.6" fill="none">
          <path d="M124 87 L150 87" />
          <path d="M262 87 L288 87" />
          <path d="M400 87 L426 87" />
          <path d="M501 114 L501 132" />
          <path d="M426 155 L360 155 L360 114" strokeDasharray="5 4" />
        </g>
        <g fill="currentColor" fillOpacity="0.6">
          <path d="M150 87 l-7 -4 v8 z" />
          <path d="M288 87 l-7 -4 v8 z" />
          <path d="M426 87 l-7 -4 v8 z" />
          <path d="M501 132 l-4 -7 h8 z" />
          <path d="M360 114 l-4 7 h8 z" />
        </g>
      </svg>
      <figcaption>
        图 2：整个动手流程就四步，最后一步把「对不对」交给命令，而不是靠肉眼数结果。
        <span className={styles.hint}>（图较宽，可左右滑动看全）</span>
      </figcaption>
    </figure>
  );
}

export default function LogisimPage(): ReactNode {
  return (
    <Layout
      title="Logisim 动手项目"
      description="用 Logisim 亲手搭加法器、ALU、CPU，并用命令行测试向量自动判对错。与教程正文分开，先装软件再动手。">
      <main className={styles.page}>
        <div className="container">
          <header className={styles.head}>
            <p className={styles.kicker}>HANDS-ON · LOGISIM</p>
            <Heading as="h1" className={styles.title}>
              Logisim 动手项目
            </Heading>
            <p className={styles.lead}>
              讲义负责把原理讲清楚，这里负责让你<b>亲手把电路搭出来</b>。
              它和课程正文分开放，是因为这些项目要用桌面软件 Logisim、并且在你自己的电脑上跑命令判分——
              读一讲和做一次项目，是两种节奏。
            </p>
          </header>

          <section className={styles.setup} aria-label="环境准备">
            <h2 className={styles.setupTitle}>先装环境（一次就好）</h2>
            <ol className={styles.setupList}>
              <li>
                到官方下载页{' '}
                <a href="https://github.com/logisim-evolution/logisim-evolution/releases" target="_blank" rel="noopener noreferrer">
                  github.com/logisim-evolution
                </a>{' '}
                下载对应平台的安装包。<b>它自带 Java 运行环境，不用另外装 Java。</b>
              </li>
              <li>
                打开终端（Windows 用 PowerShell），输入 <code>logisim-evolution --version</code>，
                能打印版本号就说明装好了、命令行也能用——后面判分全靠它。提示找不到命令，就换成安装目录下的完整路径。
              </li>
            </ol>
            <p className={styles.setupNote}>本页用 v5.1.0 实测；更早的版本没有 <code>-w</code> 测试向量命令，请升级。</p>
          </section>

          <section className={styles.projects} aria-label="项目列表">
            {projects.map((p) => (
              <div key={p.name} className={`${styles.projectCard} ${p.state === '规划中' ? styles.planned : ''}`}>
                <span className={styles.projNo}>{p.no}</span>
                <div className={styles.projBody}>
                  <h3 className={styles.projName}>{p.name}</h3>
                  <p className={styles.projDesc}>{p.desc}</p>
                </div>
                <span className={`${styles.projState} ${p.state === '可做' ? styles.stateOn : ''}`}>{p.state}</span>
              </div>
            ))}
          </section>

          <article className={styles.lesson}>
            <h2 className={styles.lessonTitle}>① 全加器：从两条小电路开始</h2>
            <p>
              一个全加器，拆开只有两类东西：两个异或门算本位和，三个与门加一个或门算进位（「多数表决」）。
              先把思路记住，再去 Logisim 里连。
            </p>
            <FullAdderFigure />

            <h3 className={styles.step}>第一步 · 搭两条小电路</h3>
            <p>照图 1 连，每个门只要记住两件事：<b>输入在左、输出在右</b>；一条线必须<b>正好落在引脚的端点</b>上才算接上。</p>
            <ol className={styles.steps}>
              <li>两个异或门串联：A ⊕ B，结果再与 Cin 异或，得到 <b>S</b>。</li>
              <li>三个与门：A·B、B·Cin、A·Cin。</li>
              <li>一个三输入或门，把三个与门的输出并起来，得到 <b>Cout</b>。</li>
            </ol>
            <p className={styles.tip}>
              <b>小建议：</b>三输入异或门在 Logisim 里也能放，但一旦接错很难判断是哪个输入没接上。
              两个二输入异或串起来，每一级只比两位，坏了立刻能定位——这也是多数教材的画法。
            </p>

            <h3 className={styles.step}>第二步 · 引脚必须叫这几个名字</h3>
            <p>这是最容易出问题的一步。判分靠<b>引脚名字</b>把测试向量的每一列对到电路上，所以名字要一个字不差（大小写也一致）：</p>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr><th>引脚</th><th>类型</th><th>名字必须写成</th></tr>
                </thead>
                <tbody>
                  <tr><td>A</td><td>输入</td><td><code>A</code></td></tr>
                  <tr><td>B</td><td>输入</td><td><code>B</code></td></tr>
                  <tr><td>Cin</td><td>输入</td><td><code>Cin</code></td></tr>
                  <tr><td>S</td><td>输出</td><td><code>S</code></td></tr>
                  <tr><td>Cout</td><td>输出</td><td><code>Cout</code></td></tr>
                </tbody>
              </table>
            </div>

            <h3 className={styles.step}>第三步 · 下载测试向量</h3>
            <ul className={styles.downloads}>
              <li><DownloadLink file="downloads/logisim/full-adder-vectors.txt">full-adder-vectors.txt</DownloadLink>——8 行，把全加器的全部输入组合穷举一遍。</li>
              <li>想省事也可以直接下载 <DownloadLink file="downloads/logisim/FullAdder.circ">参考电路 FullAdder.circ</DownloadLink> 在上面改；但<b>建议先自己搭一遍</b>，再看参考。</li>
            </ul>

            <h3 className={styles.step}>第四步 · 一条命令判对错</h3>
            <p>把电路文件和向量文件放在同一个文件夹，在该文件夹打开终端，输入：</p>
            <pre className={styles.code}><code>logisim-evolution -w FullAdder full-adder-vectors.txt FullAdder.circ</code></pre>
            <p><code>-w</code> 的意思是「用这份测试向量跑这个电路」。回车后它会逐行检查，最后给出结论：</p>
            <pre className={styles.code}><code>通过：8，失败：0</code></pre>
            <p>
              <b>8 个向量全过，就说明你的全加器是对的。</b>如果有一行不对，它会指出是哪一组、哪个引脚，
              例如 <code>测试向量 8（第 17 行）出错：S = 0 (expected 1)</code>——意思是 1+1+1 那组，你的 S 应该是 1，却给成了 0。
            </p>
            <FlowFigure />

            <h3 className={styles.step}>进阶 · 串四个，就是 4 位加法器</h3>
            <p>
              把刚才的全加器保存好，在 Logisim 里新增一个电路，复制四个全加器：低位全加器的 Cout 接到高一位的 Cin，
              最低位的 Cin 接 0——这就是「行波进位」四个字的意思。
            </p>
            <ul className={styles.downloads}>
              <li>4 位版测试向量：<DownloadLink file="downloads/logisim/adder4-vectors.txt">adder4-vectors.txt</DownloadLink>（256 行，A、B 各 4 位）。</li>
              <li>它的接口是总线：输入 <code>A</code>、<code>B</code> 各 4 位，输出 <code>S</code> 4 位，外加一位 <code>Cout</code>。用 splitter 把总线拆成 4 根单线，分别接到四个全加器。</li>
            </ul>

            <h3 className={styles.step}>三个真会绊住人的地方</h3>
            <div className={styles.pitfall}>
              <ol>
                <li><b>导线留了空隙：</b>Logisim 只把「正好落在引脚端点上」的线算接通。差一格，输出会显示 <code>U</code>（未知）或 <code>E</code>（冲突），而不是干脆报错。</li>
                <li><b>引脚名不一致：</b>见第二步，判分会提示 <code>no matching pin</code>。</li>
                <li><b>导线交叉不等于相连：</b>两条线十字交叉不会导通，只有丁字形（一条线的端点落在另一条线的中间）才连上。看错了这一条，电路会莫名其妙多出一根「隐形」的线。</li>
              </ol>
            </div>
          </article>

          <p className={styles.back}>
            这一页从<Link to="/labs">实验台</Link>进来的。想补理论，回到
            <Link to="/docs/csarch/arithmetic/add-sub">2.1 补码加减与溢出</Link>。
          </p>
        </div>
      </main>
    </Layout>
  );
}
