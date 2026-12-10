import React, { useMemo, useState } from 'react';
import shell from './lab/lab.module.css';
import styles from './ProofStepLab.module.css';

/**
 * 1.7 形式证明推演台。
 *
 * 固定前提：p → q，q → r，p；目标：r。
 * 用户不说「凭感觉推」，而是从系统算出来的合法下一步里挑一个——
 * 每一步都由某条规则单独保证，错的一步根本不会出现在选项里。
 * 这样练的是「认形状」：这两行凑在一起能套哪条规则。
 */

type F =
  | { k: 'v'; n: string }
  | { k: 'not'; a: F }
  | { k: 'and'; a: F; b: F }
  | { k: 'or'; a: F; b: F }
  | { k: 'imp'; a: F; b: F };

const V = (n: string): F => ({ k: 'v', n });
const NOT = (a: F): F => ({ k: 'not', a });
const AND = (a: F, b: F): F => ({ k: 'and', a, b });
const OR = (a: F, b: F): F => ({ k: 'or', a, b });
const IMP = (a: F, b: F): F => ({ k: 'imp', a, b });

const eq = (a: F, b: F): boolean => JSON.stringify(a) === JSON.stringify(b);

/** 优先级：数值越大结合越紧。用于决定要不要补括号。 */
const PREC: Record<F['k'], number> = { imp: 1, or: 2, and: 3, not: 4, v: 5 };

/**
 * 打印公式。必须按优先级补括号，否则 (p → q) ∨ r 会被读成 p → (q ∨ r)——
 * 这两种式子不是一回事，实验台里全是这种形状。
 */
function fmt(f: F, parentPrec = 0, isRight = false): string {
  const prec = PREC[f.k];
  let body: string;
  switch (f.k) {
    case 'v':
      body = f.n;
      break;
    case 'not':
      body = `¬${fmt(f.a, PREC.not)}`;
      break;
    case 'and':
      body = `${fmt(f.a, PREC.and)} ∧ ${fmt(f.b, PREC.and, true)}`;
      break;
    case 'or':
      body = `${fmt(f.a, PREC.or)} ∨ ${fmt(f.b, PREC.or, true)}`;
      break;
    case 'imp':
      body = `${fmt(f.a, PREC.imp)} → ${fmt(f.b, PREC.imp, true)}`;
      break;
    default:
      body = '?';
  }
  // 蕴含不结合：(p → q) → r 与 p → (q → r) 不同，右侧同级也要括号
  const needParens =
    prec < parentPrec || (isRight && f.k === 'imp' && parentPrec === PREC.imp);
  return needParens ? `(${body})` : body;
}

function atoms(f: F, out: Set<string> = new Set()): Set<string> {
  if (f.k === 'v') out.add(f.n);
  else if (f.k === 'not') atoms(f.a, out);
  else {
    atoms(f.a, out);
    atoms(f.b, out);
  }
  return out;
}

type Line = { f: F; reason: string; from: number[] };

const PREMISES: Line[] = [
  { f: IMP(V('p'), V('q')), reason: '前提', from: [] },
  { f: IMP(V('q'), V('r')), reason: '前提', from: [] },
  { f: V('p'), reason: '前提', from: [] },
];

const TARGET = V('r');

type Cand = { f: F; reason: string; from: number[] };

/** 从当前已知行，枚举所有「合法的一步」。 */
function candidates(lines: Line[]): Cand[] {
  const out: Cand[] = [];
  const push = (f: F, reason: string, from: number[]) => {
    if (lines.some((l) => eq(l.f, f))) return;
    if (out.some((c) => eq(c.f, f))) return;
    out.push({ f, reason, from });
  };

  const names: string[] = [];
  for (const l of lines) atoms(l.f).forEach((n) => names.push(n));

  for (let i = 0; i < lines.length; i += 1) {
    const a = lines[i].f;
    // 肯定前件 / 否定后件
    if (a.k === 'imp') {
      for (let j = 0; j < lines.length; j += 1) {
        if (i === j) continue;
        const b = lines[j].f;
        if (eq(a.a, b)) {
          push(a.b, `由 ${i + 1}、${j + 1} 肯定前件`, [i, j]);
        }
        if (b.k === 'not' && eq(a.b, b.a)) {
          push(NOT(a.a), `由 ${i + 1}、${j + 1} 否定后件`, [i, j]);
        }
      }
      // 假言三段论
      for (let j = 0; j < lines.length; j += 1) {
        if (i === j) continue;
        const b = lines[j].f;
        if (b.k === 'imp' && eq(a.b, b.a)) {
          push(IMP(a.a, b.b), `由 ${i + 1}、${j + 1} 假言三段论`, [i, j]);
        }
      }
    }
    // 化简律
    if (a.k === 'and') {
      push(a.a, `由 ${i + 1} 化简律`, [i]);
      push(a.b, `由 ${i + 1} 化简律`, [i]);
    }
    // 析取三段论
    if (a.k === 'or') {
      for (let j = 0; j < lines.length; j += 1) {
        if (i === j) continue;
        const b = lines[j].f;
        if (b.k === 'not' && eq(a.a, b.a)) push(a.b, `由 ${i + 1}、${j + 1} 析取三段论`, [i, j]);
        if (b.k === 'not' && eq(a.b, b.a)) push(a.a, `由 ${i + 1}、${j + 1} 析取三段论`, [i, j]);
      }
    }
    // 附加律（只补一个当前没出现过的原子，避免刷屏）
    const spare = ['r', 's', 'q'].filter((n) => !atoms(a).has(n));
    if (spare.length > 0) {
      push(OR(a, V(spare[0])), `由 ${i + 1} 附加律`, [i]);
    }
    // 合取律
    for (let j = i + 1; j < lines.length; j += 1) {
      push(AND(a, lines[j].f), `由 ${i + 1}、${j + 1} 合取律`, [i, j]);
    }
  }
  return out.slice(0, 6);
}

export default function ProofStepLab() {
  const [lines, setLines] = useState<Line[]>(PREMISES);

  const cands = useMemo(() => candidates(lines), [lines]);
  const solved = lines.some((l) => eq(l.f, TARGET));

  const apply = (c: Cand) => setLines((prev) => [...prev, c]);
  const undo = () => setLines((prev) => (prev.length > PREMISES.length ? prev.slice(0, -1) : prev));
  const reset = () => setLines(PREMISES);

  return (
    <div className={`${shell.lab} ${styles.lab}`}>
      <div className={shell.head}>
        <div className={shell.kicker}>LAB · 形式证明</div>
        <h3 className={shell.title}>证明推演台</h3>
        <p className={shell.subtitle}>
          前提是 <strong>p → q</strong>、<strong>q → r</strong>、<strong>p</strong>，目标推出{' '}
          <strong>r</strong>。下面每个选项都是系统按规则算出来的合法一步——你要做的是认形状、挑对顺序。
        </p>
      </div>

      <div className={shell.body}>
        <div className={styles.chain}>
          {lines.map((l, i) => (
            <div key={`l-${i}`} className={`${styles.line} ${eq(l.f, TARGET) ? styles.lineTarget : ''}`}>
              <span className={styles.num}>{i + 1}.</span>
              <span className={styles.formula}>{fmt(l.f)}</span>
              <span className={styles.reason}>{l.reason}</span>
            </div>
          ))}
        </div>

        <div className={styles.targetBar}>
          <span className={styles.todoLabel}>目标</span>
          <strong>r</strong>
          {solved ? (
            <span className={styles.done}>✓ 已推出，证明完成</span>
          ) : (
            <span className={styles.todo}>· 还差一步或几步</span>
          )}
        </div>

        {!solved ? (
          <>
            <p className={styles.pickLabel}>
              可用的下一步（{cands.length} 个）——点一个加进去：
            </p>
            <div className={styles.cands}>
              {cands.map((c, i) => (
                <button
                  key={`c-${i}`}
                  type="button"
                  className={styles.cand}
                  onClick={() => apply(c)}
                >
                  <span className={styles.candFormula}>{fmt(c.f)}</span>
                  <span className={styles.candReason}>{c.reason}</span>
                </button>
              ))}
              {cands.length === 0 ? (
                <p className={styles.empty}>没有可用的下一步了，点「撤销」退回去试试别的路。</p>
              ) : null}
            </div>
          </>
        ) : (
          <div className={styles.success}>
            <strong>推出来了。</strong>
            第 {lines.findIndex((l) => eq(l.f, TARGET)) + 1} 行得到 r：
            先由 p 与 p → q 用肯定前件拿到 q，再由 q 与 q → r 再肯定前件一次。
            注意系统从头到尾没让你「凭直觉」——每一步都必须有规则、有出处。
          </div>
        )}

        <div className={styles.actions}>
          <button type="button" className={styles.ghost} onClick={undo} disabled={lines.length <= PREMISES.length}>
            撤销一步
          </button>
          <button type="button" className={styles.ghost} onClick={reset}>
            重来
          </button>
        </div>

        <p className={shell.hint}>
          提示：先看有没有「p → q 与 p 同时在场」，那是肯定前件；再看拿到的 q 能不能和 q → r 接上，
          那就是假言三段论。两条路都通，选哪条都算对。
        </p>
      </div>
    </div>
  );
}
