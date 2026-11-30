/** 切片图：曲面 z=x²+y² 被竖直平面 y=y₀ 切出一条一元抛物线。纯函数，无状态。 */

const WIDTH = 760;
const HEIGHT = 440;
const DOMAIN = 1.6;
const Y0 = 0.55;
const Z_MAX = 2 * DOMAIN * DOMAIN;

const ORIGIN = { x: 372, y: 322 };
const X_DIR = { x: 86, y: 17 };
const Y_DIR = { x: 44, y: -29 };
const Z_HEIGHT = 150;

const GRID_LINES = 9;
const GRID_SEGMENTS = 28;
const CURVE_SEGMENTS = 60;
const P_X = 1.15;

type Point = { x: number; y: number };

function f(x: number, y: number): number {
  return x * x + y * y;
}

function project(x: number, y: number, z: number): Point {
  const zUnit = z / Z_MAX;
  return {
    x: ORIGIN.x + x * X_DIR.x + y * Y_DIR.x,
    y: ORIGIN.y + x * X_DIR.y + y * Y_DIR.y - zUnit * Z_HEIGHT,
  };
}

function toPath(points: Point[], close = false): string {
  const body = points
    .map(
      (point, index) =>
        `${index === 0 ? 'M' : 'L'}${point.x.toFixed(1)} ${point.y.toFixed(1)}`,
    )
    .join(' ');
  return close ? `${body} Z` : body;
}

const GRID_VALUES = Array.from(
  { length: GRID_LINES },
  (_, index) => -DOMAIN + (2 * DOMAIN * index) / (GRID_LINES - 1),
);

function surfaceLine(fixed: 'x' | 'y', value: number): string {
  const points: Point[] = [];
  for (let step = 0; step <= GRID_SEGMENTS; step += 1) {
    const t = -DOMAIN + (2 * DOMAIN * step) / GRID_SEGMENTS;
    const x = fixed === 'x' ? value : t;
    const y = fixed === 'x' ? t : value;
    points.push(project(x, y, f(x, y)));
  }
  return toPath(points);
}

const GRID_PATHS = GRID_VALUES.flatMap((value, index) => [
  { key: `x-${index}`, d: surfaceLine('x', value) },
  { key: `y-${index}`, d: surfaceLine('y', value) },
]);

const OUTLINE_PATHS = [
  surfaceLine('x', -DOMAIN),
  surfaceLine('x', DOMAIN),
  surfaceLine('y', -DOMAIN),
  surfaceLine('y', DOMAIN),
];

const CURVE_POINTS: Point[] = Array.from(
  { length: CURVE_SEGMENTS + 1 },
  (_, index) => {
    const x = -DOMAIN + (2 * DOMAIN * index) / CURVE_SEGMENTS;
    return project(x, Y0, f(x, Y0));
  },
);

const CURVE_PATH = toPath(CURVE_POINTS);
const P = project(P_X, Y0, f(P_X, Y0));
const P_FOOT = project(P_X, Y0, 0);

const PLANE_POINTS: Point[] = [
  project(-DOMAIN, Y0, 0),
  project(DOMAIN, Y0, 0),
  project(DOMAIN, Y0, Z_MAX),
  project(-DOMAIN, Y0, Z_MAX),
];
const PLANE_PATH = toPath(PLANE_POINTS, true);
const PLANE_TOP = toPath([PLANE_POINTS[2], PLANE_POINTS[3]]);

const X_AXIS = project(1.92, 0, 0);
const Y_AXIS = project(0, 2.2, 0);
const Z_TIP = { x: ORIGIN.x, y: ORIGIN.y - 196 };

export default function SliceDiagram() {
  return (
    <figure
      style={{
        margin: '1rem auto 1.6rem',
        maxWidth: 760,
        width: '100%',
      }}
    >
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label="曲面 z=x²+y² 被竖直平面 y=y₀ 切开，交线是一条红色抛物线"
        style={{ display: 'block', width: '100%', height: 'auto' }}
      >
        <defs>
          <linearGradient id="pd-plane-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--dsh-teal)" stopOpacity="0.2" />
            <stop offset="55%" stopColor="var(--dsh-teal)" stopOpacity="0.11" />
            <stop offset="100%" stopColor="var(--dsh-teal)" stopOpacity="0.04" />
          </linearGradient>
          <marker
            id="pd-axis-arrow"
            viewBox="0 0 8 8"
            refX="7"
            refY="4"
            markerWidth="6"
            markerHeight="6"
            orient="auto"
          >
            <path d="M0 0 L8 4 L0 8 Z" fill="var(--dsh-muted)" />
          </marker>
        </defs>

        <text
          x="36"
          y="36"
          fontSize="13.5"
          fontWeight="650"
          fill="var(--dsh-ink)"
        >
          切一刀，二维问题变一元问题
        </text>
        <rect x="22" y="23" width="3" height="16" rx="1.5" fill="var(--dsh-amber)" opacity="0.9" />

        <text x="724" y="36" textAnchor="end" fontSize="12.5" fill="var(--dsh-muted)">
          z = x² + y²
        </text>

        <g
          fill="none"
          stroke="var(--dsh-muted)"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.7"
        >
          <path d={toPath([ORIGIN, X_AXIS])} markerEnd="url(#pd-axis-arrow)" />
          <path d={toPath([ORIGIN, Y_AXIS])} markerEnd="url(#pd-axis-arrow)" />
          <path
            d={toPath([ORIGIN, Z_TIP])}
            strokeDasharray="4 5"
            markerEnd="url(#pd-axis-arrow)"
          />
        </g>

        <path d={PLANE_PATH} fill="url(#pd-plane-fill)" stroke="none" />
        <path
          d={PLANE_PATH}
          fill="none"
          stroke="var(--dsh-teal)"
          strokeWidth="1.1"
          strokeOpacity="0.35"
          strokeLinejoin="round"
        />
        <path
          d={PLANE_TOP}
          fill="none"
          stroke="var(--dsh-teal)"
          strokeWidth="1.8"
          strokeOpacity="0.6"
          strokeLinecap="round"
        />

        <g
          fill="none"
          stroke="var(--dsh-line-strong)"
          strokeWidth="0.9"
          strokeOpacity="0.62"
          strokeLinejoin="round"
        >
          {GRID_PATHS.map((line) => (
            <path key={line.key} d={line.d} />
          ))}
        </g>
        <g
          fill="none"
          stroke="var(--dsh-ink-soft)"
          strokeWidth="1.25"
          strokeOpacity="0.42"
          strokeLinejoin="round"
        >
          {OUTLINE_PATHS.map((d, index) => (
            <path key={`outline-${index}`} d={d} />
          ))}
        </g>

        <line
          x1={PLANE_POINTS[0].x}
          y1={PLANE_POINTS[0].y}
          x2={PLANE_POINTS[1].x}
          y2={PLANE_POINTS[1].y}
          stroke="var(--dsh-teal)"
          strokeWidth="1"
          strokeOpacity="0.28"
          strokeDasharray="3 4"
        />

        <path
          d={CURVE_PATH}
          fill="none"
          stroke="var(--dsh-x)"
          strokeWidth="7"
          strokeOpacity="0.1"
          strokeLinecap="round"
        />
        <path
          d={CURVE_PATH}
          fill="none"
          stroke="var(--dsh-x)"
          strokeWidth="2.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        <line
          x1={P.x}
          y1={P.y}
          x2={P_FOOT.x}
          y2={P_FOOT.y}
          stroke="var(--dsh-x)"
          strokeWidth="1"
          strokeOpacity="0.5"
          strokeDasharray="3 4"
        />
        <circle
          cx={P_FOOT.x}
          cy={P_FOOT.y}
          r="2.2"
          fill="var(--dsh-surface)"
          stroke="var(--dsh-x)"
          strokeWidth="1.2"
        />
        <circle
          cx={P.x}
          cy={P.y}
          r="4.6"
          fill="var(--dsh-surface)"
          stroke="var(--dsh-x)"
          strokeWidth="2"
        />

        <g fontSize="13" fill="var(--dsh-ink)">
          <text x="36" y="88">
            曲面 <tspan fontStyle="italic">z</tspan> = <tspan fontStyle="italic">f</tspan>(
            <tspan fontStyle="italic">x</tspan>, <tspan fontStyle="italic">y</tspan>)
          </text>
          <text x="560" y="220">
            平面 <tspan fontStyle="italic">y</tspan> = y₀
          </text>
        </g>

        <g
          fill="none"
          stroke="var(--dsh-line-strong)"
          strokeWidth="1"
          strokeDasharray="2 4"
          opacity="0.9"
        >
          <path d="M140 84 L292 114" />
        </g>
        <circle cx="292" cy="114" r="2" fill="var(--dsh-teal)" opacity="0.7" />
        <path
          d="M554 216 L538 221"
          stroke="var(--dsh-line-strong)"
          strokeWidth="1"
          strokeDasharray="2 3"
        />

        <text x="546" y="364" fontSize="13" fontStyle="italic" fill="var(--dsh-muted)">
          x
        </text>
        <text x="480" y="260" fontSize="13" fontStyle="italic" fill="var(--dsh-muted)" textAnchor="middle">
          y
        </text>
        <text x="384" y="132" fontSize="13" fontStyle="italic" fill="var(--dsh-muted)">
          z
        </text>

        <text
          x="508"
          y="276"
          fontSize="14"
          fontStyle="italic"
          fontWeight="700"
          fill="var(--dsh-x)"
          paintOrder="stroke"
          stroke="var(--dsh-surface)"
          strokeWidth="3"
          strokeLinejoin="round"
        >
          P
        </text>

        <line x1="36" y1="396" x2="62" y2="396" stroke="var(--dsh-x)" strokeWidth="2.7" strokeLinecap="round" />
        <text x="70" y="400" fontSize="12.5" fill="var(--dsh-ink-soft)">
          交线：一元函数 <tspan fontStyle="italic">g</tspan>(<tspan fontStyle="italic">x</tspan>) ={' '}
          <tspan fontStyle="italic">f</tspan>(<tspan fontStyle="italic">x</tspan>, y₀)
        </text>

        <text x="380" y="428" textAnchor="middle" fontSize="12" fill="var(--dsh-muted)">
          固定 y=y₀，只让 x 变 → 得到一条一元曲线
        </text>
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
        图 1 · 用一张竖直平面把曲面“切”出一元曲线
      </figcaption>
    </figure>
  );
}
