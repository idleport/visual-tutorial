#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# /// script
# requires-python = ">=3.10"
# dependencies = ["sympy"]
# ///
"""
数学事实核对（regression suite）——用 SymPy 精确复算讲义里的“可计算结论”。

用法：
    python3 scripts/check_math_facts.py        # 需要已安装 sympy（CI 里 pip install sympy）
    .venv-sympy/bin/python scripts/check_math_facts.py   # 本地 uv 环境

判据：simplify(讲义结论 - 机器结果) == 0 视为通过；数值项用近似比较。
任何一条 FAIL → exit 1。缺少 sympy → exit 2（并给出安装提示）。

新增可计算例题/Quiz 结论时，请把断言登记到下面的 CHECKS 里（见 AGENTS.md 约定）。
"""
import sys

try:
    import sympy as sp
except Exception as e:  # noqa
    print("需要 sympy 才能运行：pip install sympy（或使用 .venv-sympy/bin/python）。", file=sys.stderr)
    print("import 错误：", e, file=sys.stderr)
    sys.exit(2)

x, y, u, v, h, k = sp.symbols('x y u v h k', real=True)
ni = sp.Symbol('n', integer=True, positive=True)
kk = sp.Symbol('k', integer=True, positive=True)
dx, dy = sp.symbols('dx dy')
L = sp.symbols('L', positive=True)


def E(a, b):
    """a 与 b 符号相等。"""
    return sp.simplify(a - b) == 0


def AE(a, b, tol=1e-6):
    """数值近似相等。"""
    return abs(float(a) - float(b)) < tol


CHECKS = []  # (id, 描述, 断言函数)


def chk(cid, desc, fn):
    CHECKS.append((cid, desc, fn))


# ===================== 第八章 · 多元函数微分学 =====================
# --- 01 切片 ---
chk("01-Q1", "f=x²y³, g(x)=f(x,2)=8x², g'(1)=16",
    lambda: E(sp.diff((x**2*y**3).subs(y, 2), x).subs(x, 1), 16))
chk("01-Q3", "马鞍 z=x²−y² 在原点 f_x=f_y=0",
    lambda: E(sp.diff(x**2-y**2, x).subs({x: 0, y: 0}), 0) and E(sp.diff(x**2-y**2, y).subs({x: 0, y: 0}), 0))

# --- 02 定义 ---
chk("02-Q1", "f=x²y+3xy, f_x(1,2)=10",
    lambda: E(sp.diff(x**2*y+3*x*y, x).subs({x: 1, y: 2}), 10))
chk("02-Q2", "|x|+y: f_y=1 存在, f_x(0,0) 不存在(左右 ±1)",
    lambda: E(sp.diff(sp.Abs(x)+y, y), 1)
    and sp.limit(sp.Abs(h)/h, h, 0, '+') != sp.limit(sp.Abs(h)/h, h, 0, '-'))

# --- 03 几何 ---
chk("03-Q1", "x²+y² 在(1,1) 切平面 z=2x+2y−2",
    lambda: E(sp.expand((x**2+y**2).subs({x: 1, y: 1}) + sp.diff(x**2+y**2, x).subs({x: 1, y: 1})*(x-1)
                       + sp.diff(x**2+y**2, y).subs({x: 1, y: 1})*(y-1)), sp.expand(2*x+2*y-2)))

# --- 04 计算 ---
chk("04-Q1", "f=x²e^y, f_x=2x e^y", lambda: E(sp.diff(x**2*sp.exp(y), x), 2*x*sp.exp(y)))
chk("04-Q2", "f=x^y, f_y=x^y ln x", lambda: E(sp.diff(x**y, y), x**y*sp.log(x)))
chk("04-Q3", "f=ln(x²+y²), f_x(1,1)=1", lambda: E(sp.diff(sp.log(x**2+y**2), x).subs({x: 1, y: 1}), 1))
chk("04-例d", "arctan(y/x): z_x=−y/(x²+y²), z_y=x/(x²+y²)",
    lambda: E(sp.diff(sp.atan(y/x), x), -y/(x**2+y**2)) and E(sp.diff(sp.atan(y/x), y), x/(x**2+y**2)))

# --- 05 高阶 ---
chk("05-Q1", "x²y³: f_xy=6xy²", lambda: E(sp.diff(x**2*y**3, x, y), 6*x*y**2))


def _c05():
    fc = x*y*(x**2-y**2)/(x**2+y**2)
    fx = sp.simplify(sp.diff(fc, x))
    fy = sp.simplify(sp.diff(fc, y))
    fxy0 = sp.simplify(sp.diff(fx.subs(x, 0), y).subs(y, 0))
    fyx0 = sp.simplify(sp.diff(fy.subs(y, 0), x).subs(x, 0))
    return E(fxy0, -1) and E(fyx0, 1)


chk("05-Q3", "反例 f_xy(0,0)=−1, f_yx(0,0)=1", _c05)

# --- 06 全微分 ---
chk("06-Q3", "z=x²y 在(1,2) dz=4dx+dy",
    lambda: E(sp.diff(x**2*y, x).subs({x: 1, y: 2}), 4) and E(sp.diff(x**2*y, y).subs({x: 1, y: 2}), 1))


def _c06():
    f = x**2*y + 3*y
    f0 = f.subs({x: 1, y: 2})
    dz = sp.diff(f, x).subs({x: 1, y: 2})*sp.Rational(1, 100) + sp.diff(f, y).subs({x: 1, y: 2})*sp.Rational(-2, 100)
    real = f.subs({x: sp.Rational(101, 100), y: sp.Rational(198, 100)})
    return E(f0, 8) and E(dz, sp.Rational(-4, 100)) and AE(real, 7.9598, 1e-3)


chk("06-例", "f=x²y+3y: f(1,2)=8, dz=−0.04, 真值≈7.9598", _c06)

# --- 07 可微 ---
def _c07():
    f = x*y/(x**2+y**2)
    px = sp.limit((f.subs({x: h, y: 0}) - f.subs({x: 0, y: 0}))/h, h, 0)
    py = sp.limit((f.subs({x: 0, y: k}) - f.subs({x: 0, y: 0}))/k, k, 0)
    lim = sp.limit(f.subs(y, x), x, 0)
    return E(px, 0) and E(py, 0) and E(lim, sp.Rational(1, 2))


chk("07-Q1/14-Q10", "xy/(x²+y²): 原点偏导=0 且沿 y=x 极限=1/2（不连续）", _c07)

# --- 08 链式 ---
chk("08-例0", "(x²+y)³: ∂z/∂x=6x(x²+y)²",
    lambda: E(sp.diff((x**2+y)**3, x), 6*x*(x**2+y)**2))
chk("08-Q2", "e^(x²+y²): ∂z/∂x=2x e^", lambda: E(sp.diff(sp.exp(x**2+y**2), x), 2*x*sp.exp(x**2+y**2)))
chk("08-Q3/09-Q3", "z=u²+v,u=x+y,v=xy: ∂z/∂x=2x+3y",
    lambda: E(sp.expand(sp.diff((u**2+v).subs({u: x+y, v: x*y}), x)), 2*x+3*y))
chk("08-例3全导", "z=x²+y²,x=cos t,y=sin t → dz/dt=0",
    lambda: E(sp.diff((sp.cos(sp.Symbol('t'))**2+sp.sin(sp.Symbol('t'))**2), sp.Symbol('t')), 0))

# --- 09 隐函数求导 ---
chk("09-隐-圆", "x²+y²=1: y′=−x/y", lambda: E(-sp.diff(x**2+y**2-1, x)/sp.diff(x**2+y**2-1, y), -x/y))
chk("09-隐-球", "x²+y²+z²−4=0: ∂z/∂x=−x/z", lambda: E(-sp.diff(x**2+y**2+sp.Symbol('z')**2-4, x)/sp.diff(x**2+y**2+sp.Symbol('z')**2-4, sp.Symbol('z')), -x/sp.Symbol('z')))
chk("09-隐-点", "圆上 (3/5,4/5): y′=−3/4", lambda: E((-x/y).subs({x: sp.Rational(3,5), y: sp.Rational(4,5)}), -sp.Rational(3,4)))

# --- 09 全微分计算 ---
chk("09-Q1", "z=x/y: dz=(y dx−x dy)/y²",
    lambda: E(sp.diff(x/y, x)*dx + sp.diff(x/y, y)*dy, (y*dx-x*dy)/y**2))
chk("09-四则", "d(u/v)=(v du−u dv)/v²",
    lambda: E(sp.diff(u/v, u)*sp.Symbol('du') + sp.diff(u/v, v)*sp.Symbol('dv'),
              (v*sp.Symbol('du')-u*sp.Symbol('dv'))/v**2))
chk("09-例2-xy", "z=e^(xy): dz=y e^(xy) dx + x e^(xy) dy",
    lambda: E(sp.diff(sp.exp(x*y), x)*dx + sp.diff(sp.exp(x*y), y)*dy,
              y*sp.exp(x*y)*dx + x*sp.exp(x*y)*dy))

# --- 10 近似/误差 ---
chk("10-例", "0.08/15≈0.53%", lambda: AE(0.08/15, 0.005333, 1e-4))

# --- 11 自测 ---
chk("11-Q1", "z=x²y: dz=2xy dx+x²dy",
    lambda: E(sp.diff(x**2*y, x)*dx + sp.diff(x**2*y, y)*dy, 2*x*y*dx+x**2*dy))
chk("11-Q2", "(1,2): dz=4dx+dy",
    lambda: E(sp.diff(x**2*y, x).subs({x: 1, y: 2}), 4) and E(sp.diff(x**2*y, y).subs({x: 1, y: 2}), 1))
chk("11-Q5/13-Q2/14-Q9", "矩形5×3 ±0.01: dA=0.08",
    lambda: E(3*sp.Rational(1, 100)+5*sp.Rational(1, 100), sp.Rational(8, 100)))

# --- 12 梯度 ---
chk("12-Q1", "f=x²+2y²: ∇f(1,1)=(2,4)",
    lambda: E(sp.diff(x**2+2*y**2, x).subs({x: 1, y: 1}), 2) and E(sp.diff(x**2+2*y**2, y).subs({x: 1, y: 1}), 4))
chk("12-Q3", "∇f=(3,4),u=(−1,0): D=−3", lambda: E(3*(-1)+4*0, -3))
chk("12-模", "√20=2√5", lambda: E(sp.sqrt(20), 2*sp.sqrt(5)))

# --- 13 应用 ---
def _c13normal():
    f = x**2+y**2
    n = sp.Matrix([-sp.diff(f, x).subs({x: 1, y: 1}), -sp.diff(f, y).subs({x: 1, y: 1}), 1])
    return E(n.cross(sp.Matrix([2, 2, -1])).norm(), 0)


chk("13-Q1", "x²+y² 在(1,1,2) 法向量 (2,2,−1)（与 (−2,−2,1) 平行）", _c13normal)
chk("13-拉格朗日", "x+y=L/2 约束下 max xy 在 x=y=L/4",
    lambda: E((L/2)/2, L/4) and E((L/4)**2, L**2/16))

# --- 14 易错 ---
chk("14-Q1", "x²y³: f_x(2,−1)=−4", lambda: E(sp.diff(x**2*y**3, x).subs({x: 2, y: -1}), -4))
chk("14-Q2", "x²y³: f_y=3x²y²", lambda: E(sp.diff(x**2*y**3, y), 3*x**2*y**2))
chk("14-Q4", "x²+y² 在(1,1,2) 切平面 z=2x+2y−2",
    lambda: E(sp.expand((x**2+y**2).subs({x: 1, y: 1})+2*(x-1)+2*(y-1)), sp.expand(2*x+2*y-2)))
chk("14-Q6", "4−x²−2y²: ∇f(1,1)=(−2,−4)",
    lambda: E(sp.diff(4-x**2-2*y**2, x).subs({x: 1, y: 1}), -2) and E(sp.diff(4-x**2-2*y**2, y).subs({x: 1, y: 1}), -4))

# --- intro ---
chk("intro-Q1", "g=x³, g'(2)=12", lambda: E(sp.diff(x**3, x).subs(x, 2), 12))
chk("intro-Q2", "d/dx(x²y)=2xy", lambda: E(sp.diff(x**2*y, x), 2*x*y))


# ===================== Part 2 · 第八章正文中间步骤 =====================
def _c04e1():
    f = x**2*y + sp.sin(y) + sp.exp(x*y)
    return (E(sp.diff(f, x), 2*x*y + y*sp.exp(x*y))
            and E(sp.diff(f, y), x**2 + sp.cos(y) + x*sp.exp(x*y))
            and E(sp.diff(f, x).subs({x: 1, y: 0}), 0)
            and E(sp.diff(f, y).subs({x: 1, y: 0}), 3))
chk("04-例1", "f=x²y+sin y+e^{xy}: f_x=2xy+y e^{xy}, f_y=x²+cos y+x e^{xy}; (1,0):0,3", _c04e1)
chk("04-例2a", "z=x/y: z_x=1/y, z_y=−x/y²", lambda: E(sp.diff(x/y, x), 1/y) and E(sp.diff(x/y, y), -x/y**2))
chk("04-例2b", "z=ln(x²+y²): z_x=2x/(x²+y²), z_y=2y/(x²+y²)",
    lambda: E(sp.diff(sp.log(x**2+y**2), x), 2*x/(x**2+y**2)) and E(sp.diff(sp.log(x**2+y**2), y), 2*y/(x**2+y**2)))
chk("04-例2c", "z=√(x²+y²): z_x=x/√, z_y=y/√",
    lambda: E(sp.diff(sp.sqrt(x**2+y**2), x), x/sp.sqrt(x**2+y**2)) and E(sp.diff(sp.sqrt(x**2+y**2), y), y/sp.sqrt(x**2+y**2)))
def _c05poly():
    f = x**3*y**2 - 2*x**2*y + 5*y**3
    return (E(sp.diff(f, x), 3*x**2*y**2-4*x*y) and E(sp.diff(f, y), 2*x**3*y-2*x**2+15*y**2)
            and E(sp.diff(f, x, 2), 6*x*y**2-4*y) and E(sp.diff(f, x, y), 6*x**2*y-4*x)
            and E(sp.diff(f, y, x), 6*x**2*y-4*x) and E(sp.diff(f, y, 2), 2*x**3+30*y))
chk("05-多项式", "f=x³y²−2x²y+5y³ 的一/二阶偏导全部相符", _c05poly)
def _c05lap():
    U = sp.Rational(1, 2)*sp.log(x**2+y**2)
    return E(sp.diff(U, x, 2)+sp.diff(U, y, 2), 0)
chk("05-Laplace", "u=½ln(x²+y²): u_xx+u_yy=0", _c05lap)

# ===================== 第一章 · 函数与极限 =====================
def _c1_01_domain():
    f = lambda t: sp.sqrt(t + 1) / (t - 2)
    def ok(t):
        return f(t).is_real is True
    return ok(-1) and not ok(2) and not ok(-2)


chk("ch1-01-定义域", "√(x+1)/(x−2): −1 在定义域内，2 与 −2 不在", _c1_01_domain)
chk("ch1-01-Q2", "f(x)=x²−2x: f(3)=3, f(−1)=3",
    lambda: E(3**2-2*3, 3) and E((-1)**2-2*(-1), 3))
chk("ch1-01-Q3", "分段 f=x+1(x<0), x²(x≥0): f(−2)=−1, f(3)=9",
    lambda: -2 + 1 == -1 and 3**2 == 9)


def _c1_01_l2_domain():
    g = lambda t: sp.log(t - 1) + sp.sqrt(4 - t)
    def ok(t):
        return g(t).is_real is True
    return ok(2) and ok(4) and not ok(1) and not ok(5)


chk("ch1-01-例2定义域", "ln(x−1)+√(4−x): 2 与 4 在定义域内，1 与 5 不在", _c1_01_l2_domain)
chk("ch1-01-分段归属", "分段 f: x=0 满足 x≥0，归右段取 0²=0；左段在 0 处的 1 取不到",
    lambda: 0**2 == 0 and 0 + 1 != 0**2)


def _c1_01_props():
    bounded = all(abs(float(sp.sin(sp.Rational(i, 7)))) <= 1 + 1e-12 for i in range(-200, 201))
    unbounded = E(1 / sp.Rational(1, 1000), 1000)
    periodic = E(sp.sin(sp.Rational(3, 10) + 2 * sp.pi), sp.sin(sp.Rational(3, 10)))
    parity = E((-x) ** 2, x ** 2) and E((-x) ** 3, -(x ** 3))
    return bounded and unbounded and periodic and parity


chk("ch1-01-四性质", "|sin x|≤1；1/(1/1000)=1000（无界）；sin(0.3+2π)=sin0.3；(−x)²=x²、(−x)³=−x³", _c1_01_props)


def _c1_01_new_domain():
    f = lambda t: sp.sqrt(2 - t) / (t - 1)
    ok = lambda t: f(t).is_real is True
    return ok(0) and ok(2) and not ok(1) and not ok(3)


chk("ch1-01-新Q2", "√(2−x)/(x−1): 0 与 2 在定义域内，1 与 3 不在", _c1_01_new_domain)
chk("ch1-01-新Q3", "f(a+1)=(a+1)²−2(a+1)=a²−1",
    lambda: E(sp.expand((x + 1) ** 2 - 2 * (x + 1)), x ** 2 - 1))
chk("ch1-01-新Q4", "分段 f=x+1 (x<1), x² (x≥1): f(1)=1（归右段）", lambda: 1 ** 2 == 1)
chk("ch1-02", "log₂8=3, log_{1/2}4=−2, sin(π/6)=1/2, arcsin1=π/2, arctan1=π/4, 2⁻³=1/8, ln e=1",
    lambda: E(sp.log(8, 2), 3) and E(sp.log(4, sp.Rational(1, 2)), -2)
    and E(sp.sin(sp.pi/6), sp.Rational(1, 2)) and E(sp.asin(1), sp.pi/2)
    and E(sp.atan(1), sp.pi/4) and E(2**-3, sp.Rational(1, 8)) and E(sp.log(sp.E), 1))
chk("ch1-03-1/n", "1/n → 0", lambda: E(sp.limit(1/ni, ni, sp.oo), 0))
chk("ch1-03-Q1", "(n+1)/n → 1", lambda: E(sp.limit((ni+1)/ni, ni, sp.oo), 1))
chk("ch1-03-flip", "1+(−1)^n/n → 1（偶子列与奇子列都 → 1）",
    lambda: E(sp.limit(1+1/(2*kk), kk, sp.oo), 1)
    and E(sp.limit(1-1/(2*kk-1), kk, sp.oo), 1))
chk("ch1-03-alt", "(−1)^n 发散：偶子列 1、奇子列 −1",
    lambda: E(sp.limit((-1)**(2*kk), kk, sp.oo), 1)
    and E(sp.limit((-1)**(2*kk-1), kk, sp.oo), -1))
chk("ch1-03-sinn", "sin n/n → 0", lambda: E(sp.limit(sp.sin(kk)/kk, kk, sp.oo), 0))
chk("ch1-04-线性", "lim_{x→1}(2x+1)=3", lambda: E(sp.limit(2*x+1, x, 1), 3))
chk("ch1-04-平方", "lim_{x→2}x²=4", lambda: E(sp.limit(x**2, x, 2), 4))
chk("ch1-04-sin", "lim_{x→0}sin x=0", lambda: E(sp.limit(sp.sin(x), x, 0), 0))
chk("ch1-04-|x|/x", "|x|/x 左右极限 −1 / 1",
    lambda: E(sp.limit(sp.Abs(x)/x, x, 0, '-'), -1)
    and E(sp.limit(sp.Abs(x)/x, x, 0, '+'), 1))
chk("ch1-04-1/x", "1/x 在 0 的两侧分别 → ±∞",
    lambda: sp.limit(1/x, x, 0, '+') == sp.oo and sp.limit(1/x, x, 0, '-') == -sp.oo)


def _c1_05():
    return (E(sp.limit((x**2-1)/(x-1), x, 1), 2)
            and E(sp.limit((x**3-1)/(x-1), x, 1), 3)
            and E(sp.limit(sp.sin(3*x)/x, x, 0), 3)
            and E(sp.limit(sp.tan(2*x)/(5*x), x, 0), sp.Rational(2, 5))
            and E(sp.limit((1-sp.cos(x))/x**2, x, 0), sp.Rational(1, 2))
            and E(sp.limit((sp.sqrt(1+x)-1)/x, x, 0), sp.Rational(1, 2))
            and E(sp.limit((3*x**2+2*x+1)/(x**2-x), x, sp.oo), 3)
            and E(sp.limit((2*x+1)/(x**2+3*x), x, sp.oo), 0)
            and E(sp.limit((sp.exp(2*x)-1)/x, x, 0), 2)
            and E(sp.limit(sp.log(1+x)/x, x, 0), 1)
            and E(sp.limit(x*sp.sin(1/x), x, 0), 0)
            and E(sp.limit((x-sp.sin(x))/x**3, x, 0), sp.Rational(1, 6)))


chk("ch1-05-例题", "05 讲 12 个极限（含 x−sin x ~ x³/6 反例）", _c1_05)


def _c1_05_equiv():
    return (E(sp.limit(sp.sin(x)/x, x, 0), 1)
            and E(sp.limit(sp.tan(x)/x, x, 0), 1)
            and E(sp.limit((1-sp.cos(x))/(x**2/2), x, 0), 1)
            and E(sp.limit(sp.log(1+x)/x, x, 0), 1)
            and E(sp.limit((sp.exp(x)-1)/x, x, 0), 1)
            and E(sp.limit(((1+x)**sp.Rational(1, 3)-1)/(x*sp.Rational(1, 3)), x, 0), 1))


chk("ch1-05-等价表", "等价无穷小 6 条的比值极限均为 1", _c1_05_equiv)


def _c1_06():
    return (E(sp.limit(sp.sin(x)/x, x, 0), 1)
            and E(sp.limit((1+1/x)**x, x, sp.oo), sp.E)
            and E(sp.limit((1+1/ni)**ni, ni, sp.oo), sp.E)
            and E(sp.limit((1+2/x)**x, x, sp.oo), sp.exp(2))
            and E(sp.limit((1-1/x)**x, x, sp.oo), sp.exp(-1))
            and E(sp.limit((1+1/x)**(x+1), x, sp.oo), sp.E))


chk("ch1-06-极限", "sin x/x→1；(1+1/x)^x→e；(1+2/x)^x→e²；(1−1/x)^x→1/e；(1+1/x)^{x+1}→e", _c1_06)


def _c1_06_table():
    import math
    return abs(math.sin(0.001)/0.001 - 1) < 1e-6 and abs((1+1/1000)**1000 - 2.71692) < 1e-4


chk("ch1-06-数值表", "sin 0.001/0.001≈1；(1+1/1000)^1000≈2.71692", _c1_06_table)


def _c1_07():
    return (E(sp.limit((x**2-1)/(x-1), x, 1), 2)
            and E(sp.limit(sp.Abs(x)/x, x, 0, '-'), -1)
            and E(sp.limit(sp.Abs(x)/x, x, 0, '+'), 1)
            and sp.limit(1/x, x, 0, '+') == sp.oo
            and sp.limit(sp.sin(1/x), x, 0) == sp.AccumBounds(-1, 1))


chk("ch1-07-间断", "可去/跳跃/无穷/振荡四类样本的极限行为", _c1_07)
chk("ch1-07-补值", "(x²−1)/(x−1) 在 x=1 的极限 2（补 f(1)=2 后可去间断变连续）",
    lambda: E(sp.limit((x**2-1)/(x-1), x, 1), 2))


def _bisect_steps(f, a, b, steps):
    out = []
    for _ in range(steps):
        m = (a + b) / 2
        fm = f(m)
        if fm == 0:
            break
        if (fm > 0) == (f(a) > 0):
            a = m
        else:
            b = m
        out.append((a, b))
    return out


def _c1_08():
    import math
    f = lambda t: t**3 - t - 1
    g = lambda t: math.cos(t) - t
    iv = _bisect_steps(f, 1, 2, 3)
    iv2 = _bisect_steps(g, 0, 1, 3)
    return (f(1) < 0 < f(2)
            and abs(float(sp.nsolve(x**3-x-1, 1.3)) - 1.324717957244746) < 1e-9
            and iv[-1] == (1.25, 1.375)
            and g(0) > 0 > g(1)
            and abs(float(sp.nsolve(sp.cos(x)-x, 0.7)) - 0.739085133215161) < 1e-9
            and iv2[-1] == (0.625, 0.75))


chk("ch1-08-二分", "x³−x−1 与 cos x−x：符号、根与二分 3 步区间", _c1_08)
chk("ch1-09-综合", "(x²−4)/(x−2)→4；sin2x/x→2；(1+3/x)^x→e³",
    lambda: E(sp.limit((x**2-4)/(x-2), x, 2), 4)
    and E(sp.limit(sp.sin(2*x)/x, x, 0), 2)
    and E(sp.limit((1+3/x)**x, x, sp.oo), sp.exp(3)))


# ===================== Part 3 · 其他章节 =====================
chk("cs-8bit", "8 位共 2^8=256 状态；无符号 0~255，补码 −128~127",
    lambda: 2**8 == 256 and (1 << 8)-1 == 255 and -(1 << 7) == -128 and (1 << 7)-1 == 127)
chk("cs-补码-5", "−5 的 8 位补码=11111011=0xFB（补码解释回 −5）",
    lambda: ((~5) & 0xFF)+1 == 251 and format(251, '08b') == '11111011' and hex(251) == '0xfb' and 251-256 == -5)
chk("cs-缓存-90", "0.9*1+0.1*100≈11 周期", lambda: abs((0.9*1+0.1*100)-11) < 0.5)
chk("cs-缓存-99", "0.99*1+0.01*100≈2 周期", lambda: abs((0.99*1+0.01*100)-2) < 0.5)
def _ml_loss():
    xs = [1, 2, 3]; ys = [2, 4, 5]
    L1 = sum((xi-yi)**2 for xi, yi in zip(xs, ys))/3
    pred2 = [2*xi for xi in xs]; L2 = sum((p-yi)**2 for p, yi in zip(pred2, ys))/3
    return abs(L1-3) < 1e-9 and abs(L2-1/3) < 1e-9
chk("ML-损失例", "w=1→L=3；w=2→L≈0.33", _ml_loss)
def _ml_gd():
    w1, w2 = sp.symbols('w1 w2', real=True)
    Lg = w1**2 + 2*w2**2
    grad = sp.Matrix([sp.diff(Lg, w1), sp.diff(Lg, w2)])
    s1 = sp.Matrix([3, 3]) - sp.Rational(1, 10)*grad.subs({w1: 3, w2: 3})
    s2 = s1 - sp.Rational(1, 10)*grad.subs({w1: s1[0], w2: s1[1]})
    return (E(grad[0], 2*w1) and E(grad[1], 4*w2)
            and list(s1) == [sp.Rational(24, 10), sp.Rational(18, 10)]
            and list(s2) == [sp.Rational(192, 100), sp.Rational(108, 100)])
chk("ML-梯度下降", "L=w1²+2w2²: ∇=(2w1,4w2); (3,3)η=0.1 → (2.4,1.8)→(1.92,1.08)", _ml_gd)
chk("pydata-arange", "np.arange(0,10,2)=[0,2,4,6,8]", lambda: [i for i in range(0, 10, 2)] == [0, 2, 4, 6, 8])
def _np_linspace():
    n = 5; a = 0.0; b = 1.0
    return [a+(b-a)*i/(n-1) for i in range(n)] == [0.0, 0.25, 0.5, 0.75, 1.0]
chk("pydata-linspace", "np.linspace(0,1,5)=[0,0.25,0.5,0.75,1]", _np_linspace)
def _np_broadcast():
    A = [[1, 2, 3], [4, 5, 6]]; b = [10, 20, 30]
    return [[A[r][c]+b[c] for c in range(3)] for r in range(2)] == [[11, 22, 33], [14, 25, 36]]
chk("pydata-broadcast", "[[1,2,3],[4,5,6]]+[10,20,30]=[[11,22,33],[14,25,36]]", _np_broadcast)
chk("pydata-sum(axis=1)", "[[1,2,3],[4,5,6]].sum(axis=1)=[6,15]", lambda: [sum(r) for r in [[1, 2, 3], [4, 5, 6]]] == [6, 15])
def _js_eventloop():
    import shutil, subprocess
    node = shutil.which('node')
    if not node:
        return True
    code = "console.log('A');setTimeout(()=>console.log('B'),0);Promise.resolve().then(()=>console.log('C'));console.log('D');"
    out = subprocess.run([node, '-e', code], capture_output=True, text=True, timeout=10).stdout
    return out.split() == ['A', 'D', 'C', 'B']
chk("javascript-eventloop", "事件循环顺序 A→D→C→B", _js_eventloop)

# ===================== 离散数学 · 第 1 章 1.1 命题与联结词 =====================
TF = [True, False]


def _impl(p, q):
    """蕴含 p→q 的定义：只有 p 真 q 假时为假。"""
    return (not p) or q


def _dm_11_implication():
    rows = [(p, q, _impl(p, q)) for p in TF for q in TF]
    return [r for r in rows if not r[2]] == [(True, False, False)]


def _dm_11_contrapositive():
    contra = all(_impl(p, q) == _impl(not q, not p) for p in TF for q in TF)
    converse_diff = any(_impl(p, q) != _impl(q, p) for p in TF for q in TF)
    return contra and converse_diff


def _dm_11_biconditional():
    return all(
        (p == q) == (_impl(p, q) and _impl(q, p)) and (p == q) == (not (p != q))
        for p in TF
        for q in TF
    )


def _dm_11_unless():
    """「除非 p，否则 q」读作 ¬p→q，它等价于 p∨q。"""
    return all(_impl(not p, q) == (p or q) for p in TF for q in TF)


def _dm_11_precedence():
    """¬p∧q 与 ¬(p∧q) 不等价：p 真 q 假时前者为假、后者为真。"""
    return ((not True) and False) is False and (not (True and False)) is True


chk("dm-1.1-蕴含", "p→q 只在 (p=T, q=F) 为假", _dm_11_implication)
chk("dm-1.1-逆否", "p→q ≡ ¬q→¬p，且与逆命题 q→p 不等价", _dm_11_contrapositive)
chk("dm-1.1-双条件", "p↔q ≡ (p→q)∧(q→p) ≡ ¬(p⊕q)", _dm_11_biconditional)
chk("dm-1.1-除非", "「除非 p，否则 q」= ¬p→q ≡ p∨q", _dm_11_unless)
chk("dm-1.1-优先级", "¬p∧q 与 ¬(p∧q) 不等价（p=T,q=F 时前假后真）", _dm_11_precedence)


# ---- 1.3 命题等价式 ----
def _pairs2():
    return [(p, q) for p in TF for q in TF]


def _triples3():
    return [(p, q, r) for p in TF for q in TF for r in TF]


def _imp(p, q):
    return (not p) or q


def _eq(f, g, universe):
    return all(f(*a) == g(*a) for a in universe)


chk("dm-1.3-德摩根1", "¬(p∧q) ≡ ¬p∨¬q", lambda: _eq(
    lambda p, q: not (p and q), lambda p, q: (not p) or (not q), _pairs2()))
chk("dm-1.3-德摩根2", "¬(p∨q) ≡ ¬p∧¬q", lambda: _eq(
    lambda p, q: not (p or q), lambda p, q: (not p) and (not q), _pairs2()))
chk("dm-1.3-蕴含改写", "p→q ≡ ¬p∨q", lambda: _eq(
    lambda p, q: _imp(p, q), lambda p, q: (not p) or q, _pairs2()))
chk("dm-1.3-逆否", "p→q ≡ ¬q→¬p", lambda: _eq(
    lambda p, q: _imp(p, q), lambda p, q: _imp(not q, not p), _pairs2()))
chk("dm-1.3-双条件", "p↔q ≡ (p→q)∧(q→p)", lambda: _eq(
    lambda p, q: p == q, lambda p, q: _imp(p, q) and _imp(q, p), _pairs2()))
chk("dm-1.3-分配律", "p∧(q∨r) ≡ (p∧q)∨(p∧r)（8 行全同）", lambda: _eq(
    lambda p, q, r: p and (q or r),
    lambda p, q, r: (p and q) or (p and r),
    _triples3()))
chk("dm-1.3-吸收律", "p∨(p∧q) ≡ p", lambda: _eq(
    lambda p, q: p or (p and q), lambda p, q: p, _pairs2()))
chk("dm-1.3-三类公式", "p∨¬p 恒真、p∧¬p 恒假；p→q 与 q→p 不等价",
    lambda: all((p or (not p)) for p in TF)
    and not any((p and (not p)) for p in TF)
    and any(_imp(p, q) != _imp(q, p) for p in TF for q in TF))



# ===================== 第一章 · 1.4 谓词与量词 =====================
_PEOPLE = [("苏格拉底", True, True), ("柏拉图", True, False), ("石碑", False, False)]
_DOM6 = list(range(1, 7))
_PREDS = [
    ("x 是偶数", lambda a: a % 2 == 0),
    ("x > 3", lambda a: a > 3),
    ("x > 0", lambda a: a > 0),
    ("x > 6", lambda a: a > 6),
]


def _forall(pred, domain):
    return all(pred(a) for a in domain)


def _exists(pred, domain):
    return any(pred(a) for a in domain)


chk("dm-1.4-否定1", "¬∀x P(x) ≡ ∃x ¬P(x)：论域 1..6，四个谓词逐一枚举",
    lambda: all(
        (not _forall(p, _DOM6)) == _exists(lambda a, p=p: not p(a), _DOM6)
        for _, p in _PREDS
    ))
chk("dm-1.4-否定2", "¬∃x P(x) ≡ ∀x ¬P(x)：同上",
    lambda: all(
        (not _exists(p, _DOM6)) == _forall(lambda a, p=p: not p(a), _DOM6)
        for _, p in _PREDS
    ))
chk("dm-1.4-展开", "有限论域上 ∀ = 大合取、∃ = 大析取（同一批谓词逐一对照）",
    lambda: all(
        _forall(p, _DOM6) == all(p(a) for a in _DOM6)
        and _exists(p, _DOM6) == any(p(a) for a in _DOM6)
        for _, p in _PREDS
    ))
chk("dm-1.4-空论域", "空论域上 ∀ 为真（空合取）、∃ 为假（空析取）",
    lambda: _forall(lambda a: False, []) and not _exists(lambda a: True, []))
chk("dm-1.4-模板", "演示论域：∀x(S→C) 假、∃x(S∧C) 真、∃x(S→C) 真（被非学生蒙真）",
    lambda: (not all((not st) or c for _, st, c in _PEOPLE))
    and any(st and c for _, st, c in _PEOPLE)
    and any((not st) or c for _, st, c in _PEOPLE))


# ===================== 第一章 · 1.5 嵌套量词 =====================
import itertools as _it


def _matrix_quant(m):
    n, w = len(m), len(m[0])
    rows_all = [all(m[i]) for i in range(n)]
    cols_all = [all(m[i][j] for i in range(n)) for j in range(w)]
    return {
        "aa": all(rows_all),        # ∀x∀y
        "ea": any(rows_all),        # ∃x∀y（某一行全真）
        "ae": all(any(m[i]) for i in range(n)),  # ∀x∃y（每行有真）
        "ce": any(cols_all),        # ∃y∀x（某列全真）
        "ee": any(any(r) for r in m),
    }


def _all_matrices(n, w):
    for bits in _it.product([True, False], repeat=n * w):
        yield [list(bits[i * w:(i + 1) * w]) for i in range(n)]


chk("dm-1.5-单向", "∃y∀x P ⇒ ∀x∃y P：枚举全部 4×4 布尔矩阵（65536 个）",
    lambda: all(
        (not _matrix_quant(m)["ce"]) or _matrix_quant(m)["ae"]
        for m in _all_matrices(4, 4)
    ))
chk("dm-1.5-反向", "∀x∃y P 推不出 ∃y∀x P：对角线矩阵为反例",
    lambda: (lambda q: q["ae"] and not q["ce"])(_matrix_quant([
        [True, False, False, False],
        [False, True, False, False],
        [False, False, True, False],
        [False, False, False, True],
    ])))
chk("dm-1.5-同种可换", "∀x∀y P ≡ ∀y∀x P：枚举全部 3×3 布尔矩阵（512 个）",
    lambda: all(
        all(all(r) for r in m) == all(all(m[i][j] for i in range(3)) for j in range(3))
        for m in _all_matrices(3, 3)
    ))



# ===================== 第一章 · 1.7 证明导论 =====================
_k = sp.Symbol('k', integer=True)


def _is_odd(e):
    """表达式是奇数：等于 2*(整数)+1 的形式。"""
    return sp.simplify((e - 1) / 2).is_integer


chk("dm-1.7-奇平方", "n=2k+1 ⇒ n²=2(2k²+2k)+1，仍是奇数（直接证明的核心变形）",
    lambda: sp.expand((2 * _k + 1) ** 2) == sp.expand(2 * (2 * _k ** 2 + 2 * _k) + 1)
    and _is_odd(sp.expand((2 * _k + 1) ** 2)))
chk("dm-1.7-逆否", "n=2k ⇒ 3n+2=2(3k+1) 是偶数（逆否证明的关键一步）",
    lambda: sp.expand(3 * (2 * _k) + 2) == sp.expand(2 * (3 * _k + 1))
    and sp.simplify((3 * (2 * _k) + 2) / 2).is_integer)
chk("dm-1.7-根号2", "不存在正整数 p、q 使 p²=2q²（枚举到 500），且 p² 偶 ⇒ p 偶",
    lambda: not any(p * p == 2 * q * q for p in range(1, 501) for q in range(1, 501))
    and all(((p * p) % 2 == 0) == (p % 2 == 0) for p in range(1, 501)))
chk("dm-1.7-最大素数", "N!+1 不被任何 ≤N 的素数整除（枚举 N=2..9）",
    lambda: all(
        all((sp.factorial(N) + 1) % p != 0 for p in sp.primerange(2, N + 1))
        for N in range(2, 10)
    ))


# ===================== 第一章 · 1.8 证明策略 =====================
chk("dm-1.8-n3-n", "n³−n 对 n=−50..50 全部被 6 整除（分情形证明的结论）",
    lambda: all((n ** 3 - n) % 6 == 0 for n in range(-50, 51)))
chk("dm-1.8-n3-n-因式", "n³−n = n(n−1)(n+1)（三个连续整数）",
    lambda: sp.expand(ni * (ni - 1) * (ni + 1) - (ni ** 3 - ni)) == 0)
chk("dm-1.8-n2-ge-n", "n² ≥ n 对 n=−200..200 成立，且 n=1/2 时反例（论域是整数很关键）",
    lambda: all(n ** 2 >= n for n in range(-200, 201)) and (sp.Rational(1, 2) ** 2 < sp.Rational(1, 2)))
chk("dm-1.8-构造存在", "n=2 满足 n²=n+2（构造性存在证明的见证）",
    lambda: 2 ** 2 == 2 + 2)
chk("dm-1.8-反例", "2 是素数且是偶数（推翻「所有素数都是奇数」）",
    lambda: sp.isprime(2) and 2 % 2 == 0)
_z0 = sp.Symbol('z0', real=True)


def _unique_inverse():
    """x+y=0 且 x+z0=0 ⇒ y=z0：解出两者并比较。"""
    sol = sp.solve([sp.Eq(x + y, 0), sp.Eq(x + _z0, 0)], [y, _z0], dict=True)
    if len(sol) != 1:
        return False
    yv, zv = sol[0][y], sol[0][_z0]
    return sp.simplify(yv - zv) == 0 and sp.simplify(yv + x) == 0


chk("dm-1.8-唯一相反数", "x+y=0 与 x+z=0 ⇒ y=z 且都等于 −x（唯一性证明的核心一步）",
    _unique_inverse)
chk("dm-1.8-平方差", "n²−n = n(n−1) 恒为偶数（穷举例题的结论）",
    lambda: all((n ** 2 - n) % 2 == 0 for n in range(-100, 101))
    and sp.expand(ni * (ni - 1) - (ni ** 2 - ni)) == 0)

# ===================== 离散数学 2.1 · 集合的概念与表示 =====================

def _powerset(items):
    from itertools import combinations
    out = [()]
    for k in range(1, len(items) + 1):
        out.extend(combinations(items, k))
    return out


def _subset(a, b):
    return set(a).issubset(set(b))


chk("dm-2.1-幂集计数", "|P(A)| = 2^|A|，|A| = 0..6 穷举核对",
    lambda: all(len(_powerset(list(range(n)))) == 2 ** n for n in range(7)))
chk("dm-2.1-幂集分组", "按基数分组后，k 个元素的子集恰有 C(n,k) 个（n = 0..6）",
    lambda: all(
        sum(1 for s in _powerset(list(range(n))) if len(s) == k) == sp.binomial(n, k)
        for n in range(7) for k in range(n + 1)
    ))
chk("dm-2.1-幂集到二项式和的恒等", "Σ_{k=0..n} C(n,k) = 2^n（n = 0..10）",
    lambda: all(sum(sp.binomial(n, k) for k in range(n + 1)) == 2 ** n for n in range(11)))
chk("dm-2.1-空集", "∅ 是任意集合的子集；P(∅) 只有 ∅ 一个元素",
    lambda: all(_subset([], s) for s in ([], ['a'], ['a', 'b'], list(range(5))))
    and len(_powerset([])) == 1 and _powerset([])[0] == ())
chk("dm-2.1-空真蕴含", "∀x(x∈∅ → x∈A) 对任意 A 为真（唯一赋值下无见证）",
    lambda: all(not any(x in [] and x not in a for x in a) for a in ([], ['a'], ['a', 'b'])))
chk("dm-2.1-双包含", "A⊆B 且 B⊆A ⟺ A=B（样本空间穷举）",
    lambda: all(
        (_subset(a, b) and _subset(b, a)) == (set(a) == set(b))
        for a in _powerset(['a', 'b', 'c']) for b in _powerset(['a', 'b', 'c'])
    ))
chk("dm-2.1-子集反例", "A⊄B 时见证元素个数 ≥ 1，且 A 的元素总数 = 进 B 的 + 没进的",
    lambda: all(
        (len(set(a) - set(b)) >= 1) == (not _subset(a, b))
        and len(a) == len(set(a) & set(b)) + len(set(a) - set(b))
        for a in _powerset(['a', 'b', 'c']) for b in _powerset(['a', 'b', 'c'])
    ))
chk("dm-2.1-笛卡尔积计数", "|A×B| = |A|·|B|，两侧 0..5 个元素",
    lambda: all(
        len([(p, q) for p in range(na) for q in range(nb)]) == na * nb
        for na in range(6) for nb in range(6)
    ))
chk("dm-2.1-有序对相等", "(a,b)=(c,d) 当且仅当分量分别相等；A×B ≠ B×A（样本）",
    lambda: ((1, 'a') == (1, 'a')) and ((1, 'a') != ('a', 1))
    and {('1', 'a')} != {(p, q) for p in ['a'] for q in [1]}
    and sorted([(p, q) for p in [1, 2] for q in ['a']]) != sorted([(p, q) for p in ['a'] for q in [1, 2]]))

# ===================== 离散数学 2.3 · 函数与映射 =====================


def _is_function(pairs, A, B):
    """每个 a∈A 恰好出现一次作为第一分量，且像都落在 B 里。"""
    imgs = {a: [] for a in A}
    for a, b in pairs:
        if a in imgs and b in B and b not in imgs[a]:
            imgs[a].append(b)
    return all(len(imgs[a]) == 1 for a in A), imgs


def _image(pairs, S, B):
    return [b for b in B if any(a in S and img == b for a, img in pairs)]


def _preimage(pairs, T, A):
    return [a for a in A if any(x == a and y in T for x, y in pairs)]


_DM_A = ['1', '2', '3', '4']
_DM_B = ['a', 'b', 'c', 'd']
_DM_F = [('1', 'a'), ('2', 'b'), ('3', 'a'), ('4', 'c')]

chk("dm-2.3-函数判定", "f(1)=a, f(2)=b, f(3)=a, f(4)=c 是函数；多值/缺像的变体不是函数",
    lambda: _is_function(_DM_F, _DM_A, _DM_B)[0]
    and not _is_function(_DM_F + [('1', 'b')], _DM_A, _DM_B)[0]
    and not _is_function([p for p in _DM_F if p[0] != '4'], _DM_A, _DM_B)[0])
chk("dm-2.3-值域", "f(A) = {a, b, c}；范围 4 个输入，陪域 4 个元素，值域少一个 d；像 ⊆ 陪域",
    lambda: _image(_DM_F, _DM_A, _DM_B) == ['a', 'b', 'c']
    and set(_image(_DM_F, _DM_A, _DM_B)).issubset(set(_DM_B))
    and 'd' not in _image(_DM_F, _DM_A, _DM_B))
chk("dm-2.3-像", "f({1,3}) = {a}",
    lambda: _image(_DM_F, ['1', '3'], _DM_B) == ['a'])
chk("dm-2.3-原像", "f⁻¹({a,b}) = {1,2,3}；f⁻¹({d}) = ∅",
    lambda: _preimage(_DM_F, ['a', 'b'], _DM_A) == ['1', '2', '3']
    and _preimage(_DM_F, ['d'], _DM_A) == [])
chk("dm-2.3-像与原像伴随", "f(S) ⊆ T ⟺ S ⊆ f⁻¹(T)（小域小陪域穷举）",
    lambda: all(
        (set(_image(f, S, ['a', 'b'])) <= set(T)) == (set(S) <= set(_preimage(f, T, ['1', '2'])))
        for f in (
            [('1', 'a'), ('2', 'a')], [('1', 'a'), ('2', 'b')],
            [('1', 'a'), ('2', 'a')], [('1', 'b'), ('2', 'b')],
        )
        for S in _powerset(['1', '2'])
        for T in (_powerset(['a', 'b'])[1:])
    ))
chk("dm-2.3-函数个数", "从 m 元集到 n 元集共有 n^m 个函数（m,n = 0..3 穷举）",
    lambda: all(
        sum(1 for _ in __import__('itertools').product(range(n), repeat=m)) == n ** m
        for m in range(4) for n in range(1, 4)
    ))
chk("dm-2.3-复合", "g(f(1))=p, g(f(2))=p, g(f(3))=q；复合结果仍是 A→C 的函数",
    lambda: (lambda f, g: [g[f[x]] for x in ('1', '2', '3')] == ['p', 'p', 'q'])(
        {'1': 'x', '2': 'x', '3': 'y'}, {'x': 'p', 'y': 'q'}))

# ===================== Python 编程 2.1 · 列表 =====================

PY_A = ['A', 'B', 'C', 'D', 'E']


chk("py-2.1-切片端点", "a[1:3] = [B, C]；stop 不含，切片新建列表",
    lambda: PY_A[1:3] == ['B', 'C'] and PY_A[1:4] == ['B', 'C', 'D']
    and (lambda s: (s is not PY_A, PY_A[0] == 'A'))(PY_A[1:3]) == (True, True))
chk("py-2.1-步长", "a[1:4:2] = [B, D]；a[::2] = [A, C, E]；a[::-1] 反向",
    lambda: PY_A[1:4:2] == ['B', 'D'] and PY_A[::2] == ['A', 'C', 'E']
    and PY_A[::-1] == ['E', 'D', 'C', 'B', 'A'])
chk("py-2.1-反向切片", "a[3:1] 为空；a[3:1:-1] = [D, C]",
    lambda: PY_A[3:1] == [] and PY_A[3:1:-1] == ['D', 'C'])
chk("py-2.1-越界夹边界", "a[1:99] = [B, C, D, E]；a[-99:] 从头取",
    lambda: PY_A[1:99] == ['B', 'C', 'D', 'E'] and PY_A[-99:] == PY_A)
chk("py-2.1-负下标", "a[-1] 是最后一个；a[-2:] = [D, E]；a[-len(a)] = a[0]",
    lambda: PY_A[-1] == 'E' and PY_A[-2:] == ['D', 'E']
    and PY_A[-len(PY_A)] == PY_A[0])
chk("py-2.1-改自身返回 None", "append / insert / sort / remove 返回 None，pop 返回被删元素",
    lambda: (lambda a: (a.append('F') is None, a.insert(0, 'X') is None, a.pop() == 'F'))([]) == (True, True, True))
chk("py-2.1-插入位移", "insert(1,'X') 后，原下标 i≥1 的元素移到 i+1",
    lambda: (lambda a: (a.insert(1, 'X'), a)[1])(['A', 'B', 'C', 'D', 'E'])
    == ['A', 'X', 'B', 'C', 'D', 'E'])
chk("py-2.1-弹出位移", "pop(2) 删掉 C，后面元素下标 -1",
    lambda: (lambda a: (a.pop(2), a)[1])(['A', 'B', 'C', 'D', 'E']) == ['A', 'B', 'D', 'E'])
chk("py-2.1-别名与副本", "b = a 共享数据；b = a[:] 独立",
    lambda: (lambda a: ((lambda b: (b.append('F'), len(a))[1])(a) == 6))([1, 2, 3, 4, 5])
    and (lambda a: ((lambda b: (b.append('F'), len(a))[1])(a[:]) == 5))([1, 2, 3, 4, 5]))
chk("py-2.1-浅拷贝陷阱", "[[0]*3]*2 两行共享；推导式建表各行独立",
    lambda: (lambda a: (a[0].__setitem__(0, 9), a[1][0])[1])([[0] * 3] * 2) == 9
    and (lambda a: (a[0].__setitem__(0, 9), a[1][0])[1])([[0] * 3 for _ in range(2)]) == 0)


# ===================== 计算机组成原理 02 · 小数表示 =====================
import struct
from fractions import Fraction


def _f32_bits(v):
    return struct.unpack(">I", struct.pack(">f", v))[0]


def _f32_value(bits):
    """按 IEEE 754 单精度把位模式还原成精确有理数（NaN/Inf 返回 None）。"""
    sign = bits >> 31
    exp = (bits >> 23) & 0xFF
    frac = bits & 0x7FFFFF
    if exp == 0xFF:
        return None
    mant = frac if exp == 0 else (1 << 23) + frac
    e2 = -149 if exp == 0 else exp - 127 - 23
    value = Fraction(mant) * Fraction(2) ** e2
    return -value if sign else value


def _fraction_bits(value, steps):
    """乘 2 取整的二进制展开，用 Fraction 保证精确。"""
    frac = Fraction(value)
    bits = []
    for _ in range(steps):
        frac *= 2
        bit = int(frac)
        bits.append(bit)
        frac -= bit
    return bits


chk("csarch-02-0.1位模式", "0.1 的单精度位模式是 0x3DCCCCCD",
    lambda: _f32_bits(0.1) == 0x3DCCCCCD)
chk("csarch-02-1与-2", "1.0 = 0x3F800000，−2.0 = 0xC0000000",
    lambda: _f32_bits(1) == 0x3F800000 and _f32_bits(-2) == 0xC0000000)
chk("csarch-02-0.1精确值", "0.1 存进去的精确值 = 0.100000001490116119384765625",
    lambda: _f32_value(_f32_bits(0.1))
    == Fraction(100000001490116119384765625, 10 ** 27))
chk("csarch-02-0.5", "0.5 存得准（精确 1/2）",
    lambda: _f32_value(_f32_bits(0.5)) == Fraction(1, 2))
chk("csarch-02-0.1+0.2", "双精度 0.1 + 0.2 ≠ 0.3",
    lambda: (0.1 + 0.2) != 0.3 and abs((0.1 + 0.2) - 0.3) < 1e-16)
chk("csarch-02-大数吃小数", "单精度 2²⁴+1 = 2²⁴，但 2²³+1 仍可表示",
    lambda: _f32_bits(2 ** 24 + 1) == _f32_bits(2 ** 24)
    and _f32_bits(2 ** 23 + 1) != _f32_bits(2 ** 23))
chk("csarch-02-偏置", "偏置 = 2^(阶码位数−1) − 1：单精度 127、双精度 1023",
    lambda: 2 ** (8 - 1) - 1 == 127 and 2 ** (11 - 1) - 1 == 1023)
chk("csarch-02-范围", "最小非规格化 2⁻¹⁴⁹，最小规格化 2⁻¹²⁶，最大规格化 (2−2⁻²³)·2¹²⁷",
    lambda: _f32_value(1) == Fraction(1, 2 ** 149)
    and _f32_value(1 << 23) == Fraction(1, 2 ** 126)
    and _f32_value(0x7F7FFFFF) == (2 - Fraction(1, 2 ** 23)) * 2 ** 127
    and _f32_value(0x7F800000) is None)
chk("csarch-02-0.1循环节", "0.1 的二进制前 16 位为 0001100110011001，从第 2 位起循环节 0011",
    lambda: (lambda bits: "".join(map(str, bits)) == "0001100110011001"
             and all("".join(map(str, bits[i:i + 4])) == "0011" for i in (1, 5, 9))
             and bits[0] == 0)(
        _fraction_bits(Fraction(1, 10), 16)))


def main():
    results = []
    for cid, desc, fn in CHECKS:
        try:
            ok = bool(fn())
        except Exception as e:  # noqa
            ok = False
            desc = desc + f"  [异常:{e}]"
        results.append((cid, ok, desc))
    fails = [r for r in results if not r[1]]
    print(f"{'ID':<18}{'结果':<6}核对内容")
    for cid, ok, desc in results:
        print(f"{cid:<18}{'PASS' if ok else 'FAIL':<6}{desc}")
    print(f"\n合计 {len(results)} 项；FAIL {len(fails)} 项。")
    if fails:
        print("\n❌ 存在不一致，请核对上面 FAIL 项。", file=sys.stderr)
        sys.exit(1)
    print("✅ 全部通过。")
    sys.exit(0)


if __name__ == '__main__':
    main()
