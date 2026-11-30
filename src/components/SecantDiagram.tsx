/** 割线 → 切线：一元函数上 Δg/Δh 的极限就是 g′(x₀)。纯函数，无状态。 */

const WIDTH = 640;
const HEIGHT = 360;
const PLOT = { left: 84, right: 566, top: 84, bottom: 302 };
const X_MIN = 0.2;
const X_MAX = 3.8;
const Y_MIN = 1.1;
const Y_MAX = 4.5;
const X0 = 0.95;
const H = 1.15;

type Point = { x: number; y: number };

const g = (x: number) => 1.4 + 0.45 * x + 0.25 * x * x;

const scaleX = (PLOT.right - PLOT.left) / (X_MAX - X_MIN);
const scaleY = (PLOT.bottom - PLOT.top) / (Y_MAX - Y_MIN);

function px(x: number): number {
  return PLOT.left + (x - X_MIN) * scaleX;
}

function py(y: number): number {
  return PLOT.bottom - (y - Y_MIN) * scaleY;
}

function toPath(points: Point[]): string {
  return points
    .map(
      (point, index) =>
        `${index === 0 ? 'M' : 'L'}${point.x.toFixed(1)} ${point.y.toFixed(1)}`,
    )
    .join(' ');
}

const CURVE: Point[] = Array.from({ length: 81 }, (_, index) => {
  const x = X_MIN + ((X_MAX - X_MIN) * index) / 80;
  return { x: px(x), y: py(g(x)) };
});
const CURVE_PATH = toPath(CURVE);

const A: Point = { x: px(X0), y: py(g(X0)) };
const B: Point = { x: px(X0 + H), y: py(g(X0 + H)) };
const CORNER: Point = { x: B.x, y: A.y };

const TANGENT_LEFT = 0.55;
const TANGENT_RIGHT = 1.95;
const SLOPE = 0.45 + 0.5 * X0;
const tangent = (x: number) => g(X0) + SLOPE * (x - X0);
const TANGENT_A: Point = { x: px(TANGENT_LEFT), y: py(tangent(TANGENT_LEFT)) };
const TANGENT_B: Point = { x: px(TANGENT_RIGHT), y: py(tangent(TANGENT_RIGHT)) };

export default function SecantDiagram() {
  return (
    <figure
      style={{
        margin: '1rem auto 1.6rem',
        maxWidth: 640,
        width: '100%',
      }}
    >
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label="一元函数曲线上取 A、B 两点，红色割线斜率为 Δg 除以 Δh；当 h 趋于零时割线趋于青色切线，斜率就是 g′(x₀)"
        style={{ display: 'block', width: '100%', height: 'auto' }}
      >
        <defs>
          <marker
            id="pd-sec-arrow"
            viewBox="0 0 8 8"
            refX="7"
            refY="4"
            markerWidth="6"
            markerHeight="6"
            orient="auto"
          >
            <path d="M0 0 L8 4 L0 8 Z" fill="var(--dsh-muted)" />
          </marker>
          <clipPath id="pd-sec-plot">
            <rect
              x={PLOT.left}
              y={PLOT.top}
              width={PLOT.right - PLOT.left}
              height={PLOT.bottom - PLOT.top}
            />
          </clipPath>
        </defs>

        <g fontSize="12.5" fill="var(--dsh-ink-soft)">
          <line
            x1="84"
            y1="28"
            x2="106"
            y2="28"
            stroke="var(--dsh-x)"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <text x="116" y="32.5">
            割线 <tspan fontStyle="italic">AB</tspan> 的斜率 = Δg / Δh
          </text>

          <line
            x1="84"
            y1="52"
            x2="106"
            y2="52"
            stroke="var(--dsh-teal)"
            strokeWidth="1.6"
            strokeDasharray="6 4"
          />
          <text x="116" y="56.5">
            <tspan fontStyle="italic">h</tspan> → 0：切线斜率{' '}
            <tspan fontStyle="italic">g′</tspan>(<tspan fontStyle="italic">x₀</tspan>) = ∂z/∂x
          </text>
        </g>

        <g
          fill="none"
          stroke="var(--dsh-muted)"
          strokeWidth="1.3"
          strokeLinecap="round"
          opacity="0.8"
        >
          <line
            x1={PLOT.left}
            y1={PLOT.bottom}
            x2={PLOT.right + 8}
            y2={PLOT.bottom}
            markerEnd="url(#pd-sec-arrow)"
          />
          <line
            x1={PLOT.left}
            y1={PLOT.bottom}
            x2={PLOT.left}
            y2={PLOT.top - 12}
            markerEnd="url(#pd-sec-arrow)"
          />
        </g>

        <text x="572" y="322" fontSize="13" fontStyle="italic" fill="var(--dsh-muted)">
          x
        </text>
        <text x="84" y="66" fontSize="13" fontStyle="italic" fill="var(--dsh-muted)" textAnchor="middle">
          g(x)
        </text>

        <g clipPath="url(#pd-sec-plot)">
          <path
            d={CURVE_PATH}
            fill="none"
            stroke="var(--dsh-brand)"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>

        <line
          x1={PLOT.left}
          y1={A.y}
          x2={CORNER.x}
          y2={CORNER.y}
          stroke="var(--dsh-line-strong)"
          strokeWidth="1"
          strokeDasharray="3 5"
        />
        <line
          x1={CORNER.x}
          y1={CORNER.y}
          x2={B.x}
          y2={B.y}
          stroke="var(--dsh-line-strong)"
          strokeWidth="1"
          strokeDasharray="3 5"
        />

        <line
          x1={A.x}
          y1={PLOT.bottom}
          x2={A.x}
          y2={A.y}
          stroke="var(--dsh-line-strong)"
          strokeWidth="1"
          strokeDasharray="2 5"
          opacity="0.55"
        />
        <line
          x1={B.x}
          y1={PLOT.bottom}
          x2={B.x}
          y2={B.y}
          stroke="var(--dsh-line-strong)"
          strokeWidth="1"
          strokeDasharray="2 5"
          opacity="0.55"
        />

        <line
          x1={TANGENT_A.x}
          y1={TANGENT_A.y}
          x2={TANGENT_B.x}
          y2={TANGENT_B.y}
          stroke="var(--dsh-teal)"
          strokeWidth="1.6"
          strokeDasharray="7 5"
          strokeLinecap="round"
        />

        <line
          x1={A.x}
          y1={A.y}
          x2={B.x}
          y2={B.y}
          stroke="var(--dsh-x)"
          strokeWidth="2.1"
          strokeLinecap="round"
        />

        <circle cx={A.x} cy={A.y} r="4.6" fill="var(--dsh-surface)" stroke="var(--dsh-x)" strokeWidth="2" />
        <circle cx={B.x} cy={B.y} r="4.6" fill="var(--dsh-surface)" stroke="var(--dsh-x)" strokeWidth="2" />

        <g fontSize="12.5" fill="var(--dsh-muted)">
          <text x={A.x - 28} y={A.y - 12} fontStyle="italic" fontWeight="650" fill="var(--dsh-ink)">
            A
          </text>
          <text x={B.x + 10} y={B.y - 12} fontStyle="italic" fontWeight="650" fill="var(--dsh-ink)">
            B
          </text>
          <text x={(A.x + B.x) / 2} y={A.y + 16} textAnchor="middle" fill="var(--dsh-teal)">
            Δx = h
          </text>
          <text x={B.x + 10} y={(A.y + B.y) / 2 + 4} fill="var(--dsh-ink-soft)">
            Δg = g(x₀+h) − g(x₀)
          </text>
          <text x={A.x} y={PLOT.bottom + 17} textAnchor="middle">
            x₀
          </text>
          <text x={B.x} y={PLOT.bottom + 17} textAnchor="middle">
            x₀ + h
          </text>
        </g>

        <text x="120" y="243" fontSize="11.5" fill="var(--dsh-teal)">
          切线
        </text>

        <g fill="none" stroke="var(--dsh-line-strong)" strokeWidth="1" opacity="0.6">
          <line x1={A.x - 3} y1={PLOT.bottom} x2={A.x + 3} y2={PLOT.bottom} />
          <line x1={B.x - 3} y1={PLOT.bottom} x2={B.x + 3} y2={PLOT.bottom} />
        </g>
      </svg>
      <figcaption
        style={{
          margin: '0.45rem 0 0',
          textAlign: 'center',
          fontSize: '0.78rem',
          lineHeight: 1.6,
          color: 'var(--dsh-muted)',
        }}
      >
        图 2 · 偏导数是“割线斜率”的极限，不是另一套求导公式
      </figcaption>
    </figure>
  );
}
