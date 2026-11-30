import React, {useMemo, useState} from 'react';
import shell from './lab/lab.module.css';
import styles from './AreaDifferentialLab.module.css';

type Band = {x: number; y: number; w: number; h: number};

const INITIAL = {x: 5, y: 4, dx: 0.4, dy: 0.4};
const W = 560;
const H = 380;
const MAX_X = 9;
const MAX_Y = 7;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

function fmt2(n: number): string {
  if (!Number.isFinite(n)) return '--';
  const s = n.toFixed(2);
  return s === '-0.00' ? '0.00' : s;
}

function signed2(n: number): string {
  if (!Number.isFinite(n)) return '--';
  if (Math.abs(n) < 0.005) return '0.00';
  return `${n > 0 ? '+' : '−'} ${Math.abs(n).toFixed(2)}`;
}

function half(v: number): number {
  return Math.round((v / 2) * 100) / 100;
}

export default function AreaDifferentialLab() {
  const [x, setX] = useState(INITIAL.x);
  const [y, setY] = useState(INITIAL.y);
  const [dx, setDx] = useState(INITIAL.dx);
  const [dy, setDy] = useState(INITIAL.dy);

  const newX = x + dx;
  const newY = y + dy;
  const area = x * y;
  const exactArea = newX * newY;
  const deltaA = exactArea - area;
  const dA = y * dx + x * dy;
  const error = deltaA - dA;
  const relativeError = Math.abs(deltaA) > 1e-9 ? Math.abs(error / deltaA) * 100 : null;

  const diagram = useMemo(() => {
    const padL = 58;
    const padR = 50;
    const padT = 48;
    const padB = 56;
    const scale = Math.min((W - padL - padR) / MAX_X, (H - padT - padB) / MAX_Y);
    const ox = padL;
    const oy = H - padB;
    const band = (u0: number, u1: number, v0: number, v1: number): Band => ({
      x: ox + Math.min(u0, u1) * scale,
      y: oy - Math.max(v0, v1) * scale,
      w: Math.abs(u1 - u0) * scale,
      h: Math.abs(v1 - v0) * scale,
    });
    const square = (u: number, v: number) => ({x: ox + u * scale, y: oy - v * scale});
    return {
      scale,
      ox,
      oy,
      original: band(0, x, 0, y),
      fresh: band(0, newX, 0, newY),
      stripX: band(x, newX, 0, y),
      stripY: band(0, x, y, newY),
      corner: band(x, newX, y, newY),
      square,
    };
  }, [x, y, dx, dy, newX, newY]);

  const reset = () => {
    setX(INITIAL.x);
    setY(INITIAL.y);
    setDx(INITIAL.dx);
    setDy(INITIAL.dy);
  };

  const halve = () => {
    setDx((v) => half(v));
    setDy((v) => half(v));
  };

  const usePreset = (value: number) => {
    setDx(value);
    setDy(value);
  };

  const signNote =
    x + dx <= 0 || y + dy <= 0
      ? '新的边长必须保持为正。'
      : dx === 0 && dy === 0
        ? '没有增量，面积当然也没变。'
        : dx * dy > 0
          ? '两条条带同向变化，角落是“多出来”或“缩掉”的二次小块。'
          : dx * dy < 0
            ? '两条条带一增一减，角落那一块会部分抵消线性主部。'
            : '有一条边没动，角落消失，面积变化严格线性。';

  return (
    <section className={shell.lab} aria-label="面积微分交互实验">
      <header className={shell.head}>
        <div className={shell.kicker}>INTERACTIVE · 全微分</div>
        <h3 className={shell.title}>面积微分实验室</h3>
        <p className={shell.subtitle}>
          长和宽各抖一下，面积到底变了多少？线性主部只是“两条边”的贡献，角落那块是二阶小量。
        </p>
      </header>

      <div className={shell.body}>
        <div className={styles.diagram}>
          <svg
            className={styles.svg}
            viewBox="0 0 560 380"
            role="img"
            aria-label={`矩形面积增量示意：原矩形 ${fmt2(x)} × ${fmt2(y)} = ${fmt2(
              area,
            )}；新矩形 ${fmt2(newX)} × ${fmt2(newY)} = ${fmt2(exactArea)}。`}
          >
            <title>矩形面积增量的分解</title>
            <desc>
              原矩形 A=xy；右侧或左侧条带 yΔx；上方或下方条带 xΔy；角落小块 ΔxΔy。条带带符号，负值表示缩掉。
            </desc>

            <text x={diagram.ox} y={24} className={styles.svgTitle}>
              A = xy：长和宽各变一点
            </text>
            <text x={diagram.ox} y={41} className={styles.svgSub}>
              精确增量 = 两条边 + 一个角落
            </text>

            <g className={styles.grid}>
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
                <line
                  key={`x-${i}`}
                  x1={diagram.ox + i * diagram.scale}
                  x2={diagram.ox + i * diagram.scale}
                  y1={diagram.oy}
                  y2={diagram.oy + 4}
                  className={styles.tick}
                />
              ))}
              {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                <line
                  key={`y-${i}`}
                  x1={diagram.ox}
                  x2={diagram.ox - 4}
                  y1={diagram.oy - i * diagram.scale}
                  y2={diagram.oy - i * diagram.scale}
                  className={styles.tick}
                />
              ))}
              <line
                x1={diagram.ox}
                x2={diagram.ox + MAX_X * diagram.scale}
                y1={diagram.oy}
                y2={diagram.oy}
                className={styles.axis}
              />
              <line
                x1={diagram.ox}
                x2={diagram.ox}
                y1={diagram.oy}
                y2={diagram.oy - MAX_Y * diagram.scale}
                className={styles.axis}
              />
            </g>

            {/* 原矩形 A = xy */}
            <rect
              x={diagram.original.x}
              y={diagram.original.y}
              width={diagram.original.w}
              height={diagram.original.h}
              className={styles.baseRect}
            />

            {/* 线性主部：两条条带 yΔx 与 xΔy */}
            <rect
              x={diagram.stripX.x}
              y={diagram.stripX.y}
              width={diagram.stripX.w}
              height={diagram.stripX.h}
              className={styles.stripX}
            />
            <rect
              x={diagram.stripY.x}
              y={diagram.stripY.y}
              width={diagram.stripY.w}
              height={diagram.stripY.h}
              className={styles.stripY}
            />

            {/* 二阶小块：角落 ΔxΔy */}
            {diagram.corner.w > 0 && diagram.corner.h > 0 ? (
              <rect
                x={diagram.corner.x}
                y={diagram.corner.y}
                width={diagram.corner.w}
                height={diagram.corner.h}
                className={styles.corner}
              />
            ) : null}

            {/* 新矩形虚线轮廓与右上角顶点 */}
            <rect
              x={diagram.fresh.x}
              y={diagram.fresh.y}
              width={diagram.fresh.w}
              height={diagram.fresh.h}
              className={styles.freshOutline}
            />
            <circle
              cx={diagram.square(newX, newY).x}
              cy={diagram.square(newX, newY).y}
              r={4}
              className={styles.cornerPoint}
            />

            <text x={diagram.ox} y={H - 14} className={styles.svgFoot}>
              红条：yΔx　蓝条：xΔy　琥珀角落：ΔxΔy　虚线：新矩形
            </text>
          </svg>
        </div>

        <div className={shell.controls}>
          <label className={shell.control}>
            <span className={shell.controlTop}>
              <span>长 x</span>
              <b>{fmt2(x)}</b>
            </span>
            <input
              className={shell.range}
              type="range"
              min={1}
              max={MAX_X}
              step={0.1}
              value={x}
              onChange={(event) => setX(Number(event.target.value))}
            />
          </label>

          <label className={shell.control}>
            <span className={shell.controlTop}>
              <span>宽 y</span>
              <b>{fmt2(y)}</b>
            </span>
            <input
              className={shell.range}
              type="range"
              min={1}
              max={MAX_Y}
              step={0.1}
              value={y}
              onChange={(event) => setY(Number(event.target.value))}
            />
          </label>

          <label className={shell.control}>
            <span className={shell.controlTop}>
              <span>Δx</span>
              <b>{signed2(dx)}</b>
            </span>
            <input
              className={shell.range}
              type="range"
              min={-2}
              max={2}
              step={0.05}
              value={dx}
              onChange={(event) => setDx(Number(event.target.value))}
            />
          </label>

          <label className={shell.control}>
            <span className={shell.controlTop}>
              <span>Δy</span>
              <b>{signed2(dy)}</b>
            </span>
            <input
              className={shell.range}
              type="range"
              min={-2}
              max={2}
              step={0.05}
              value={dy}
              onChange={(event) => setDy(Number(event.target.value))}
            />
          </label>
        </div>

        <div className={shell.buttonRow}>
          <button type="button" className={shell.button} onClick={halve}>
            增量减半
          </button>
          <button
            type="button"
            className={`${shell.button} ${shell.ghost}`}
            onClick={() => usePreset(0.4)}
          >
            Δ = 0.4
          </button>
          <button
            type="button"
            className={`${shell.button} ${shell.ghost}`}
            onClick={() => usePreset(-0.3)}
          >
            Δ = −0.3
          </button>
          <button
            type="button"
            className={`${shell.button} ${shell.ghost}`}
            onClick={reset}
          >
            复位
          </button>
        </div>

        <div className={shell.readouts}>
          <div className={shell.readout}>
            <div className={shell.readoutK}>原面积 A = xy</div>
            <div className={shell.readoutV}>{fmt2(area)}</div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>新面积 (x+Δx)(y+Δy)</div>
            <div className={shell.readoutV}>{fmt2(exactArea)}</div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>精确增量 ΔA</div>
            <div className={`${shell.readoutV} ${shell.teal}`}>{signed2(deltaA)}</div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>线性主部 dA = yΔx + xΔy</div>
            <div className={`${shell.readoutV} ${shell.x}`}>{signed2(dA)}</div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>二阶余项 ΔA − dA = ΔxΔy</div>
            <div className={`${shell.readoutV} ${shell.y}`}>{signed2(error)}</div>
          </div>
          <div className={shell.readout}>
            <div className={shell.readoutK}>相对误差</div>
            <div className={shell.readoutV}>
              {relativeError === null ? '--' : `${fmt2(relativeError)}%`}
            </div>
          </div>
        </div>

        <p className={shell.note}>{signNote}</p>
        <p className={shell.hint}>
          <span>红条是 yΔx，蓝条是 xΔy</span>
          <span>角落那块 ΔxΔy 是二阶小量</span>
        </p>
      </div>
    </section>
  );
}
