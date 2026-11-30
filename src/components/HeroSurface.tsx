import { useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
// @ts-ignore -- CSS Modules 由构建器解析，本文件不引入全局 *.module.css 声明
import styles from './HeroSurface.module.css';

const AZ0 = 0.72;
const EL0 = 0.42;
const EL_MIN = 0.12;
const EL_MAX = 1.25;
const D = 2.2;

export default function HeroSurface() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragRef = useRef<{ x: number; y: number } | null>(null);
  const [az, setAz] = useState(AZ0);
  const [el, setEl] = useState(EL0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    if (!canvas || !parent) return;

    const draw = () => {
      const w = Math.max(1, Math.round(parent.clientWidth));
      const h = Math.max(1, Math.round(parent.clientHeight || 300));
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const pw = Math.round(w * dpr);
      const ph = Math.round(h * dpr);
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
      }
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      const cosA = Math.cos(az);
      const sinA = Math.sin(az);
      const cosE = Math.cos(el);
      const sinE = Math.sin(el);
      const scale = Math.min(w, h) / (D * 2.5);
      const cx = w / 2;
      const cy = h / 2 + scale * 0.45;

      const px = (x: number, y: number) => cx + scale * (x * cosA + y * sinA);
      const py = (x: number, y: number, z: number) =>
        cy + scale * (sinE * (x * sinA - y * cosA) - cosE * z);
      const f = (x: number, y: number) => x * x - y * y;

      // 曲面线框：高度决定青→靛的颜色过渡
      const zSpan = 2 * D * D;
      ctx.lineWidth = 1.05;
      const seg = (ax: number, ay: number, bx: number, by: number) => {
        const za = f(ax, ay);
        const zb = f(bx, by);
        const t = (Math.min(za, zb) + D * D) / zSpan;
        ctx.strokeStyle = `rgba(${Math.round(56 + 40 * t)}, ${Math.round(189 - 15 * t)}, ${Math.round(
          248 - 48 * t,
        )}, ${0.32 + 0.5 * t})`;
        ctx.beginPath();
        ctx.moveTo(px(ax, ay), py(ax, ay, za));
        ctx.lineTo(px(bx, by), py(bx, by, zb));
        ctx.stroke();
      };
      const N = 18;
      const S = 12;
      for (let i = 0; i <= N; i += 1) {
        const y = -D + (2 * D * i) / N;
        for (let j = 0; j < S; j += 1) {
          seg(-D + (2 * D * j) / S, y, -D + (2 * D * (j + 1)) / S, y);
        }
      }
      for (let i = 0; i <= N; i += 1) {
        const x = -D + (2 * D * i) / N;
        for (let j = 0; j < S; j += 1) {
          seg(x, -D + (2 * D * j) / S, x, -D + (2 * D * (j + 1)) / S);
        }
      }

      // 两条切片：固定 y=0.6（红）与固定 x=0.6（蓝）
      const slice = (alongX: boolean, color: string) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let i = 0; i <= 64; i += 1) {
          const t = -D + (2 * D * i) / 64;
          const x = alongX ? t : 0.6;
          const y = alongX ? 0.6 : t;
          const sx = px(x, y);
          const sy = py(x, y, f(x, y));
          if (i === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.stroke();
      };
      slice(true, '#dc2626');
      slice(false, '#2563eb');
    };

    draw();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(draw);
    ro.observe(parent);
    return () => ro.disconnect();
  }, [az, el]);

  const handleDown = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { x: event.clientX, y: event.clientY };
  };
  const handleMove = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    dragRef.current = { x: event.clientX, y: event.clientY };
    setAz((v) => v + dx * 0.008);
    setEl((v) => Math.max(EL_MIN, Math.min(EL_MAX, v - dy * 0.006)));
  };
  const handleUp = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    dragRef.current = null;
  };

  return (
    <canvas
      ref={canvasRef}
      className={styles.canvas}
      onPointerDown={handleDown}
      onPointerMove={handleMove}
      onPointerUp={handleUp}
      onPointerCancel={handleUp}
      role="img"
      aria-label="可拖动旋转的马鞍面 z = x² − y²，红蓝两条切片曲线"
    />
  );
}
