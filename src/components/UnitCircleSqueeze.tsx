import React from 'react';
import styles from './UnitCircleSqueeze.module.css';

const O = {x: 150, y: 200};
const R = 120;
const A = {x: 270, y: 200};
const DEG = (42 * Math.PI) / 180;
const B = {x: O.x + R * Math.cos(DEG), y: O.y - R * Math.sin(DEG)};
const C = {x: A.x, y: O.y - R * Math.tan(DEG)};
const BX = B.x;
const ANGLE_R = 34;
const ANGLE_END = {
  x: O.x + ANGLE_R * Math.cos(DEG),
  y: O.y - ANGLE_R * Math.sin(DEG),
};

const SECTOR = `M ${O.x},${O.y} L ${A.x},${A.y} A ${R},${R} 0 0 0 ${B.x},${B.y} Z`;
const TRI_OAB = `M ${O.x},${O.y} L ${A.x},${A.y} L ${B.x},${B.y} Z`;
const TRI_OAC = `M ${O.x},${O.y} L ${A.x},${A.y} L ${C.x},${C.y} Z`;
const ANGLE_ARC = `M ${O.x + ANGLE_R},${O.y} A ${ANGLE_R},${ANGLE_R} 0 0 0 ${ANGLE_END.x},${ANGLE_END.y}`;
const ARC = `M ${A.x},${A.y} A ${R},${R} 0 0 0 ${B.x},${B.y}`;

/**
 * 单位圆夹逼图：三角形 OAB < 扇形 OAB < 三角形 OAC。
 * 纯静态 SVG，不与读者交互；用于第 1 章 06 讲。
 */
export default function UnitCircleSqueeze() {
  return (
    <div className={styles.wrap}>
      <svg
        className={styles.svg}
        viewBox="0 0 440 320"
        role="img"
        aria-label="单位圆中的三角形 OAB、扇形 OAB 与三角形 OAC"
      >
        <line x1="18" y1={O.y} x2="330" y2={O.y} className={styles.axis} />
        <line x1={O.x} y1={O.y} x2={O.x} y2="42" className={styles.axis} />
        <text x="326" y={O.y - 8} textAnchor="end" className={styles.axisLabel}>
          x
        </text>
        <text x={O.x + 8} y="52" className={styles.axisLabel}>
          y
        </text>

        <path d={SECTOR} className={styles.sector} />
        <path d={ARC} className={styles.arc} />
        <path d={TRI_OAB} className={styles.triOab} />
        <path d={TRI_OAC} className={styles.triOac} />

        <circle cx={O.x} cy={O.y} r={R} className={styles.circle} />
        <line x1={O.x} y1={O.y} x2={B.x} y2={B.y} className={styles.radius} />
        <line x1={A.x} y1={A.y - 10} x2={A.x} y2={C.y - 18} className={styles.tangent} />
        <line x1={BX} y1={B.y} x2={BX} y2={O.y} className={styles.drop} />

        <path d={`M ${A.x - 9},${A.y} L ${A.x - 9},${A.y - 9} L ${A.x},${A.y - 9}`} className={styles.rightAngle} />
        <path d={ANGLE_ARC} className={styles.angleArc} />

        <circle cx={O.x} cy={O.y} r={3} className={styles.dot} />
        <circle cx={A.x} cy={A.y} r={3} className={styles.dot} />
        <circle cx={B.x} cy={B.y} r={3} className={styles.dot} />
        <circle cx={C.x} cy={C.y} r={3} className={styles.dot} />

        <text x={O.x - 14} y={O.y + 18} className={styles.label}>
          O
        </text>
        <text x={A.x + 6} y={A.y + 18} className={styles.label}>
          A
        </text>
        <text x={B.x - 10} y={B.y - 12} className={styles.label}>
          B
        </text>
        <text x={C.x + 6} y={C.y - 6} className={styles.label}>
          C
        </text>

        <text x={O.x + 46} y={O.y - 16} className={styles.small}>
          x
        </text>
        <text x={BX - 8} y={(B.y + O.y) / 2} textAnchor="end" className={styles.small}>
          sin x
        </text>
        <text x={A.x + 10} y={(C.y + A.y) / 2} className={styles.small}>
          tan x
        </text>
        <text x={(O.x + A.x) / 2} y={O.y + 17} textAnchor="middle" className={styles.small}>
          1
        </text>
      </svg>

      <div className={styles.legend}>
        <span>
          <i className={`${styles.swatch} ${styles.swatchTri}`} />△OAB：面积 ½ sin x
        </span>
        <span>
          <i className={`${styles.swatch} ${styles.swatchSector}`} />扇形 OAB：面积 ½ x
        </span>
        <span>
          <i className={`${styles.swatch} ${styles.swatchLine}`} />△OAC：面积 ½ tan x
        </span>
      </div>
    </div>
  );
}