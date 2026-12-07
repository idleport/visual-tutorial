import type {ReactNode} from 'react';
import Head from '@docusaurus/Head';
import Link from '@docusaurus/Link';
import Challenge, {type ChallengeTest} from '@site/src/components/Challenge';
import styles from './async-sleep.module.css';

const starter = `// 1) 用 Promise 封装 setTimeout，补全 sleep
function sleep(ms) {
  // TODO: 返回一个 Promise，ms 毫秒后 resolve
}

// 2) 用 await 让三步按顺序执行（写好后不用自己调用 run，测试用例会调用它）
async function run() {
  console.log('开始');
  // TODO: 等 300ms 后打印「第一步」
  // TODO: 等 200ms 后打印「第二步」
  console.log('完成');
}`;

const solution = `function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function run() {
  console.log('开始');
  await sleep(300);
  console.log('第一步（+300ms）');
  await sleep(200);
  console.log('第二步（+500ms）');
  console.log('完成');
}`;

const tests: ChallengeTest[] = [
  {
    label: '完整流程',
    setup: 'run();',
    expected: ['开始', '第一步（+300ms）', '第二步（+500ms）', '完成'],
  },
  {
    label: 'sleep 生效',
    setup: '(async () => { await sleep(10); console.log("ok"); })();',
    expected: ['ok'],
  },
  {
    label: 'sleep(0)',
    setup: '(async () => { await sleep(0); console.log("zero"); })();',
    expected: ['zero'],
  },
];

const hints = [
  '在 sleep 里写：return new Promise((resolve) => setTimeout(resolve, ms));',
  'await sleep(300) 之后的那一行，要等 300ms 才会执行。',
  '顺序：开始 → await sleep(300) → 打印「第一步」 → await sleep(200) → 打印「第二步」 → 完成。',
];

export default function AsyncSleepPractice(): ReactNode {
  return (
    <main className={styles.page}>
      <Head>
        <title>练习 · 用 Promise 封装 sleep</title>
        <meta
          name="description"
          content="JavaScript 异步动手练习：用 Promise 封装 sleep，再用 await 串行执行；左题面右代码，自动按测试用例判对错。"
        />
      </Head>
      <header className={styles.topbar}>
        <Link className={styles.back} to="/docs/js/async-await">
          ← 返回《async / await》
        </Link>
        <span className={styles.title}>动手实践 · 用 Promise 封装 sleep，再用 await 串行执行</span>
        <span className={styles.crumb}>JavaScript · ⑤ 异步</span>
      </header>
      <div className={styles.workspace}>
        <Challenge
          title="用 Promise 封装 sleep，再用 await 串行执行"
          level="入门"
          caption="左边是题目，右边写代码；写完点「检查」，会按下方测试用例逐条判对错。"
          starter={starter}
          tests={tests}
          hints={hints}
          solution={solution}>
          <p>
            把回调式的 <code>setTimeout</code> 封装成返回 Promise 的 <code>sleep(ms)</code>，
            再用 <code>async/await</code> 让三步按顺序执行：打印「开始」→ 等 300ms → 打印「第一步」
            → 等 200ms → 打印「第二步」→ 打印「完成」。
          </p>
          <p>
            提示：<code>sleep</code> 写好后，<b>不要</b>在代码里自己调用 <code>run()</code>——
            右侧每个测试用例会分别调用它并核对输出。
          </p>
        </Challenge>
      </div>
    </main>
  );
}
