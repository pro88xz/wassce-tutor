"""Mathematics practice set 3 (part 1): 50 more original Paper 1 questions on Indices, Number Bases, Surds, Sequences and Series, Quadratic Equations, Variation, Bearings, Angles of Elevation and Depression, Graphs of Linear and Quadratic Functions, and Construction.

These are the ten topics whose question pages students already find in Google search.

Written by WASSCE Tutor in the style of WASSCE Paper 1 (four options, A-D). Nothing
here is copied from a WAEC paper. Each topic's first ten questions are in practice
sets 1 and 2; these five per topic test other skills and other mistakes. Every
answer is worked out by code, and every wrong option is a mistake a candidate
really makes. See SCOPE.md.

Run `python3 scripts/questions/build.py` to check every answer and rebuild.
"""

import math
import sys
from pathlib import Path

import sympy as sp

sys.path.insert(0, str(Path(__file__).resolve().parent))

from maths_common import in_base, make, to_base  # noqa: E402
from qbank import R, Rounded  # noqa: E402

TOPICS = {
    "Indices": "A(d) Indices: laws of indices; negative and fractional indices; standard form",
    "Number Bases": "A(a) Number bases: conversion between bases; operations in a base",
    "Surds": "A(j) Surds: simplification and rationalisation of simple surds",
    "Sequences and Series": "A(f) Sequences and series: nth term; A.P. (with sum); G.P. (no sum)",
    "Quadratic Equations": "B(e) Quadratic equations: factorisation, formula, forming from roots, word problems",
    "Variation": "A(o) Variation: direct, inverse, partial and joint",
    "Bearings": "F(c) Bearings: three-figure bearings, distances and angles",
    "Angles of Elevation and Depression": "F(b) Angles of elevation and depression: heights and distances",
    "Graphs of Linear and Quadratic Functions": "B(f) Graphs: reading roots, minimum points, axis of symmetry; intersections",
    "Construction": "D(e) Constructions with ruler and compasses: bisectors, angles, triangles",
}

mq = make(TOPICS)
x = sp.Symbol("x")
n = sp.Symbol("n")


def base_value(digits: str, base: int) -> int:
    return int(digits, base)


def sind(d: float) -> float:
    return math.sin(math.radians(d))


def cosd(d: float) -> float:
    return math.cos(math.radians(d))


def tand(d: float) -> float:
    return math.tan(math.radians(d))


def atand(v: float) -> float:
    return math.degrees(math.atan(v))


def bearing_of(dx: float, dy: float) -> float:
    """Three-figure bearing of a displacement (east dx, north dy)."""
    return math.degrees(math.atan2(dx, dy)) % 360


def roots(expr) -> set:
    return set(sp.solve(expr, x))


def compass(b: float) -> str:
    """Compass bearing such as 'S 70 W' (degree sign left out, as option values are compared without it)."""
    b = b % 360
    if b <= 90:
        return f"N {b:g} E"
    if b <= 180:
        return f"S {180 - b:g} E"
    if b <= 270:
        return f"S {b - 180:g} W"
    return f"N {360 - b:g} W"


QUESTIONS = [
    # ── Indices ──────────────────────────────────────────────────────────
    mq("maths-indices-11", "Indices",
       r"Evaluate $\left(\dfrac{1}{27}\right)^{-\frac{2}{3}}$.",
       (r"$9$", 9),
       [(r"$-9$", -9, r"A negative index does not make the answer negative. It means take the reciprocal.", lambda: -(27 ** R(2, 3))),
        (r"$\frac{1}{9}$", R(1, 9), r"You ignored the minus sign in the index. $\left(\frac{1}{27}\right)^{-\frac{2}{3}} = 27^{\frac{2}{3}}$.", lambda: R(1, 27) ** R(2, 3)),
        (r"$18$", 18, r"You multiplied 27 by $\frac{2}{3}$. A fractional index means a root and a power, not a product.", lambda: 27 * R(2, 3))],
       lambda: R(1, 27) ** R(-2, 3),
       r"""A negative index means the reciprocal: $\left(\dfrac{1}{27}\right)^{-\frac{2}{3}} = 27^{\frac{2}{3}}$.

$27^{\frac{2}{3}} = \left(\sqrt[3]{27}\right)^{2} = 3^{2} = 9$"""),
    mq("maths-indices-12", "Indices",
       r"Solve $2^{x} \times 4^{x+1} = 32$.",
       (r"$x = 1$", "x=1"),
       [(r"$x = \frac{4}{3}$", "x=\\frac{4}{3}", r"You wrote $4^{x+1}$ as $2^{2x+1}$. Every term in the index doubles: $2^{2(x+1)} = 2^{2x+2}$."),
        (r"$x = \frac{3}{2}$", "x=\\frac{3}{2}", r"You wrote $4^{x+1}$ as $2^{x+2}$. Changing the base from 4 to 2 doubles the whole index."),
        (r"$x = 2$", "x=2", r"You added the indices $x + (x + 1) = 5$ without first writing 4 as $2^{2}$. Indices can be added only when the bases are the same.")],
       lambda: f"x={sp.solve(sp.Eq(x + 2 * (x + 1), 5), x)[0]}",
       r"""Write everything as a power of 2: $4^{x+1} = 2^{2x+2}$ and $32 = 2^{5}$.

$2^{x} \times 2^{2x+2} = 2^{3x+2} = 2^{5}$, so $3x + 2 = 5$ and $x = 1$.

Check: $2^{1} \times 4^{2} = 2 \times 16 = 32$. ✓"""),
    mq("maths-indices-13", "Indices",
       r"Without using a calculator, evaluate $\dfrac{6.4 \times 10^{5}}{1.6 \times 10^{-2}}$, giving your answer in standard form.",
       (r"$4 \times 10^{7}$", R(4 * 10 ** 7)),
       [(r"$4 \times 10^{3}$", R(4 * 10 ** 3), r"You worked out $5 + (-2) = 3$. When dividing, subtract the indices: $5 - (-2) = 7$.", lambda: 4 * R(10) ** (5 + (-2))),
        (r"$4 \times 10^{-7}$", R(4, 10 ** 7), r"You subtracted the wrong way round, $-2 - 5$. Take the bottom index from the top one.", lambda: 4 * R(10) ** (-2 - 5)),
        (r"$2.5 \times 10^{6}$", R(25 * 10 ** 5), r"You divided 1.6 by 6.4. Divide the top number by the bottom one: $6.4 \div 1.6 = 4$.", lambda: R(16, 64) * R(10) ** 7)],
       lambda: R(64, 10) * R(10) ** 5 / (R(16, 10) * R(10) ** -2),
       r"""Divide the numbers and the powers of ten separately:

$6.4 \div 1.6 = 4$ and $10^{5} \div 10^{-2} = 10^{5 - (-2)} = 10^{7}$

Answer: $4 \times 10^{7}$"""),
    mq("maths-indices-14", "Indices",
       r"Simplify $\dfrac{5^{n+1} - 5^{n}}{5^{n-1}}$.",
       (r"$20$", 20),
       [(r"$4$", 4, r"You took out $5^{n}$ to get $5^{n}(5 - 1)$, then cancelled $5^{n}$ against $5^{n-1}$ as if they were equal. $\frac{5^{n}}{5^{n-1}} = 5$, so the answer is $4 \times 5$."),
        (r"$25$", 25, r"You divided only $5^{n+1}$ by $5^{n-1}$ and dropped the $-5^{n}$ term.", lambda: R(5) ** 2),
        (r"$30$", 30, r"You added the two terms. The numerator is $5^{n+1} - 5^{n}$, so $25 - 5$.", lambda: R(5) ** 2 + 5)],
       lambda: sp.simplify((5 ** (n + 1) - 5 ** n) / 5 ** (n - 1)),
       r"""Divide each term of the numerator by $5^{n-1}$:

$\dfrac{5^{n+1}}{5^{n-1}} = 5^{2} = 25$ and $\dfrac{5^{n}}{5^{n-1}} = 5^{1} = 5$

So the expression is $25 - 5 = 20$, whatever the value of $n$."""),
    mq("maths-indices-15", "Indices",
       r"If $9^{x} = \dfrac{1}{27}$, find $x$.",
       (r"$x = -\frac{3}{2}$", "x=-\\frac{3}{2}"),
       [(r"$x = \frac{3}{2}$", "x=\\frac{3}{2}", r"$\frac{1}{27} = 3^{-3}$, with a negative index. You lost the minus sign."),
        (r"$x = -3$", "x=-3", r"You compared $x$ with $-3$ without writing 9 as $3^{2}$. Both sides must have the same base: $3^{2x} = 3^{-3}$."),
        (r"$x = -\frac{2}{3}$", "x=-\\frac{2}{3}", r"From $2x = -3$, divide by 2: $x = -\frac{3}{2}$, not $-\frac{2}{3}$.")],
       lambda: f"x=-\\frac{{{-sp.solve(sp.Eq(2 * x, -3), x)[0].p}}}{{{sp.solve(sp.Eq(2 * x, -3), x)[0].q}}}",
       r"""Write both sides as powers of 3: $9^{x} = 3^{2x}$ and $\dfrac{1}{27} = 3^{-3}$.

So $2x = -3$ and $x = -\dfrac{3}{2}$.

Check: $9^{-\frac{3}{2}} = \dfrac{1}{(\sqrt{9})^{3}} = \dfrac{1}{27}$. ✓"""),
    # ── Number bases ─────────────────────────────────────────────────────
    mq("maths-bases-11", "Number Bases",
       r"Convert $312_{\text{four}}$ to a number in base ten.",
       (r"$54$", 54),
       [(r"$39$", 39, r"You gave the place values the wrong way round, from left to right as $1, 4, 16$. The units digit is on the right.", lambda: 3 * 1 + 1 * 4 + 2 * 16),
        (r"$60$", 60, r"You multiplied the units digit by 4 as well. The units column is worth $4^{0} = 1$.", lambda: 3 * 16 + 1 * 4 + 2 * 4),
        (r"$24$", 24, r"You multiplied every digit by 4. The place values are powers of 4: 16, 4 and 1.", lambda: (3 + 1 + 2) * 4)],
       lambda: base_value("312", 4),
       r"""Place values in base four, from the right: $4^{0} = 1$, $4^{1} = 4$, $4^{2} = 16$.

$312_{\text{four}} = 3 \times 16 + 1 \times 4 + 2 \times 1 = 48 + 4 + 2 = 54$"""),
    mq("maths-bases-12", "Number Bases",
       r"Convert $100_{\text{ten}}$ to a number in base six.",
       (in_base("244", 6), "244"),
       [(in_base("442", 6), "442", r"You read the remainders from the top down. Read them from the last division upwards."),
        (in_base("164", 6), "164", r"You divided by 6 once and wrote the quotient 16 in front of the remainder 4. Keep dividing until the quotient is 0."),
        (in_base("400", 6), "400", r"400 is 100 written in base five ($4 \times 25$). Divide by 6, not 5.", lambda: to_base(100, 5))],
       lambda: to_base(100, 6),
       r"""Divide by 6 repeatedly and note the remainders:

$100 \div 6 = 16$ remainder $4$

$16 \div 6 = 2$ remainder $4$

$2 \div 6 = 0$ remainder $2$

Read the remainders upwards: $244_{\text{six}}$. Check: $2 \times 36 + 4 \times 6 + 4 = 100$. ✓"""),
    mq("maths-bases-13", "Number Bases",
       r"Evaluate $110_{\text{two}} \times 11_{\text{two}}$, leaving your answer in base two.",
       (in_base("10010", 2), "10010"),
       [(in_base("1210", 2), "1210", r"You multiplied as in base ten. The digit 2 cannot appear in base two: carry it."),
        (in_base("1001", 2), "1001", r"You added the numbers instead of multiplying them.", lambda: to_base(base_value("110", 2) + base_value("11", 2), 2)),
        (in_base("1100", 2), "1100", r"You did not shift the second row one place to the left, so you added $110 + 110$.", lambda: to_base(base_value("110", 2) * 2, 2))],
       lambda: to_base(base_value("110", 2) * base_value("11", 2), 2),
       r"""Multiply as in base ten, but carry in twos:

$110 \times 1 = 110$

$110 \times 1$, shifted one place: $1100$

$110 + 1100 = 10010_{\text{two}}$

Check in base ten: $6 \times 3 = 18 = 16 + 2$. ✓"""),
    mq("maths-bases-14", "Number Bases",
       r"Which of the following is the greatest?",
       (in_base("16", 8), "16_8"),
       [(in_base("1101", 2), "1101_2", r"$1101_{\text{two}} = 8 + 4 + 1 = 13$, less than $16_{\text{eight}} = 14$."),
        (in_base("22", 5), "22_5", r"$22_{\text{five}} = 2 \times 5 + 2 = 12$, less than 14."),
        (in_base("102", 3), "102_3", r"$102_{\text{three}} = 9 + 0 + 2 = 11$, less than 14.")],
       lambda: max(["16_8", "1101_2", "22_5", "102_3"], key=lambda s: base_value(s.split("_")[0], int(s.split("_")[1]))),
       r"""Convert each number to base ten:

$1101_{\text{two}} = 8 + 4 + 0 + 1 = 13$

$22_{\text{five}} = 10 + 2 = 12$

$16_{\text{eight}} = 8 + 6 = 14$

$102_{\text{three}} = 9 + 0 + 2 = 11$

The greatest is $16_{\text{eight}}$."""),
    mq("maths-bases-15", "Number Bases",
       r"Evaluate $1101_{\text{two}} - 111_{\text{two}}$, leaving your answer in base two.",
       (in_base("110", 2), "110"),
       [(in_base("990", 2), "990", r"You subtracted as in base ten. Only the digits 0 and 1 appear in base two."),
        (in_base("1010", 2), "1010", r"In the twos column you borrowed but did not reduce the fours column after lending, so it stayed 1."),
        (in_base("1110", 2), "1110", r"You borrowed from the eights column for the fours but did not reduce the eights to 0.")],
       lambda: to_base(base_value("1101", 2) - base_value("111", 2), 2),
       r"""Units: $1 - 1 = 0$.

Twos: $0 - 1$ is not possible, so borrow 2 from the fours (which drops to 0): $2 - 1 = 1$.

Fours: $0 - 1$ is not possible, so borrow 2 from the eights (which drops to 0): $2 - 1 = 1$.

Eights: $0 - 0 = 0$.

Answer: $0110 = 110_{\text{two}}$. Check in base ten: $13 - 7 = 6$. ✓"""),
    # ── Surds ────────────────────────────────────────────────────────────
    mq("maths-surds-11", "Surds",
       r"Simplify $\dfrac{\sqrt{50} + \sqrt{18}}{\sqrt{8}}$.",
       (r"$4$", 4),
       [(r"$4\sqrt{2}$", 4 * sp.sqrt(2), r"You took $\sqrt{8} = 2$. In fact $\sqrt{8} = 2\sqrt{2}$.", lambda: 8 * sp.sqrt(2) / 2),
        (r"$2$", 2, r"You took $\sqrt{8} = 4\sqrt{2}$. Only the square root of 4 comes out: $\sqrt{8} = \sqrt{4}\sqrt{2} = 2\sqrt{2}$.", lambda: 8 * sp.sqrt(2) / (4 * sp.sqrt(2))),
        (r"$\frac{\sqrt{34}}{2}$", sp.sqrt(34) / 2, r"You added under the root: $\sqrt{50} + \sqrt{18} \neq \sqrt{68}$. Simplify each surd first.", lambda: sp.sqrt(68) / sp.sqrt(8))],
       lambda: sp.simplify((sp.sqrt(50) + sp.sqrt(18)) / sp.sqrt(8)),
       r"""$\sqrt{50} = 5\sqrt{2}$, $\sqrt{18} = 3\sqrt{2}$, $\sqrt{8} = 2\sqrt{2}$.

$\dfrac{5\sqrt{2} + 3\sqrt{2}}{2\sqrt{2}} = \dfrac{8\sqrt{2}}{2\sqrt{2}} = 4$"""),
    mq("maths-surds-12", "Surds",
       r"Rationalise $\dfrac{\sqrt{3}}{\sqrt{3} - 1}$.",
       (r"$\frac{3 + \sqrt{3}}{2}$", (3 + sp.sqrt(3)) / 2),
       [(r"$\frac{3 + \sqrt{3}}{4}$", (3 + sp.sqrt(3)) / 4, r"The new denominator is $(\sqrt{3})^{2} - 1^{2} = 3 - 1$. You added instead of subtracting.", lambda: (3 + sp.sqrt(3)) / (3 + 1)),
        (r"$-\frac{3 + \sqrt{3}}{2}$", -(3 + sp.sqrt(3)) / 2, r"You worked out the denominator as $1 - 3$. It is $(\sqrt{3})^{2} - 1^{2} = 2$.", lambda: (3 + sp.sqrt(3)) / (1 - 3)),
        (r"$3 + \sqrt{3}$", 3 + sp.sqrt(3), r"You multiplied the top by $\sqrt{3} + 1$ but forgot to divide by the new denominator, 2.", lambda: sp.sqrt(3) * (sp.sqrt(3) + 1))],
       lambda: sp.radsimp(sp.sqrt(3) / (sp.sqrt(3) - 1)),
       r"""Multiply the top and bottom by the conjugate, $\sqrt{3} + 1$:

$\dfrac{\sqrt{3}(\sqrt{3} + 1)}{(\sqrt{3} - 1)(\sqrt{3} + 1)} = \dfrac{3 + \sqrt{3}}{3 - 1} = \dfrac{3 + \sqrt{3}}{2}$"""),
    mq("maths-surds-13", "Surds",
       r"Simplify $2\sqrt{3} \times 3\sqrt{6}$.",
       (r"$18\sqrt{2}$", 18 * sp.sqrt(2)),
       [(r"$15\sqrt{2}$", 15 * sp.sqrt(2), r"You added the whole numbers, $2 + 3$. Multiply them: $2 \times 3 = 6$.", lambda: (2 + 3) * sp.sqrt(18)),
        (r"$18$", 18, r"You added the numbers under the roots, $\sqrt{3 + 6} = \sqrt{9}$. Multiply them: $\sqrt{3 \times 6} = \sqrt{18}$.", lambda: 6 * sp.sqrt(3 + 6)),
        (r"$6\sqrt{2}$", 6 * sp.sqrt(2), r"You simplified $\sqrt{18}$ to $\sqrt{2}$ and dropped the 3. $\sqrt{18} = \sqrt{9}\sqrt{2} = 3\sqrt{2}$.")],
       lambda: 2 * sp.sqrt(3) * 3 * sp.sqrt(6),
       r"""Multiply the whole numbers and the surds separately:

$2 \times 3 = 6$ and $\sqrt{3} \times \sqrt{6} = \sqrt{18} = 3\sqrt{2}$

So $6 \times 3\sqrt{2} = 18\sqrt{2}$"""),
    mq("maths-surds-14", "Surds",
       r"Simplify $\sqrt{48} - \dfrac{6}{\sqrt{3}}$.",
       (r"$2\sqrt{3}$", 2 * sp.sqrt(3)),
       [(r"$-2\sqrt{3}$", -2 * sp.sqrt(3), r"You wrote $\frac{6}{\sqrt{3}} = 6\sqrt{3}$, forgetting to divide by 3 after rationalising.", lambda: 4 * sp.sqrt(3) - 6 * sp.sqrt(3)),
        (r"$6\sqrt{3}$", 6 * sp.sqrt(3), r"You added the two surds. The question subtracts them.", lambda: 4 * sp.sqrt(3) + 2 * sp.sqrt(3)),
        (r"$6$", 6, r"You subtracted under one root, $\sqrt{48 - 12} = \sqrt{36}$. Surds can be subtracted only once they are like terms.", lambda: sp.sqrt(48 - 12))],
       lambda: sp.simplify(sp.sqrt(48) - 6 / sp.sqrt(3)),
       r"""$\sqrt{48} = \sqrt{16 \times 3} = 4\sqrt{3}$

$\dfrac{6}{\sqrt{3}} = \dfrac{6\sqrt{3}}{3} = 2\sqrt{3}$

$4\sqrt{3} - 2\sqrt{3} = 2\sqrt{3}$"""),
    mq("maths-surds-15", "Surds",
       r"The two shorter sides of a right-angled triangle are $\sqrt{5}$ cm and $\sqrt{11}$ cm long. Find the length of the hypotenuse.",
       (r"$4$ cm", 4),
       [(r"$\sqrt{5} + \sqrt{11}$ cm", sp.sqrt(5) + sp.sqrt(11), r"You added the two sides. Use Pythagoras: add their squares.", lambda: sp.sqrt(5) + sp.sqrt(11)),
        (r"$16$ cm", 16, r"16 is the hypotenuse squared. Take its square root.", lambda: 5 + 11),
        (r"$\sqrt{55}$ cm", sp.sqrt(55), r"You multiplied the sides. Pythagoras adds their squares.", lambda: sp.sqrt(5) * sp.sqrt(11))],
       lambda: sp.sqrt(sp.sqrt(5) ** 2 + sp.sqrt(11) ** 2),
       r"""By Pythagoras, hypotenuse$^{2} = (\sqrt{5})^{2} + (\sqrt{11})^{2} = 5 + 11 = 16$.

Hypotenuse $= \sqrt{16} = 4$ cm"""),
    # ── Sequences and series ─────────────────────────────────────────────
    mq("maths-sequences-11", "Sequences and Series",
       r"The fifth term of an A.P. is 18 and the common difference is 4. Find the first term.",
       (r"$2$", 2),
       [(r"$14$", 14, r"You went back one step only, $18 - 4$. From the 5th term to the 1st is 4 steps.", lambda: 18 - 4),
        (r"$-2$", -2, r"You used $U_{5} = a + 5d$. The $n$th term is $a + (n - 1)d$, so $U_{5} = a + 4d$.", lambda: 18 - 5 * 4),
        (r"$22$", 22, r"You added the common difference. Going back towards the first term, subtract it.", lambda: 18 + 4)],
       lambda: sp.solve(sp.Eq(x + 4 * 4, 18), x)[0],
       r"""$U_{5} = a + 4d$, so $a + 4 \times 4 = 18$ and $a = 18 - 16 = 2$.

Check: $2, 6, 10, 14, 18$. ✓"""),
    mq("maths-sequences-12", "Sequences and Series",
       r"Find the sum of the A.P. $3 + 7 + 11 + \cdots + 79$.",
       (r"$820$", 820),
       [(r"$779$", 779, r"You counted 19 terms. From $3 + 4(n - 1) = 79$, $n = 20$.", lambda: R(19, 2) * (3 + 79)),
        (r"$1640$", 1640, r"You forgot to halve: $S_{n} = \frac{n}{2}(a + l)$.", lambda: 20 * (3 + 79)),
        (r"$760$", 760, r"You subtracted the first term from the last. The formula adds them: $\frac{n}{2}(a + l)$.", lambda: R(20, 2) * (79 - 3))],
       lambda: (lambda k: R(k, 2) * (3 + 79))(sp.solve(sp.Eq(3 + 4 * (x - 1), 79), x)[0]),
       r"""First find the number of terms: $3 + 4(n - 1) = 79 \Rightarrow 4(n - 1) = 76 \Rightarrow n = 20$.

$S_{20} = \dfrac{20}{2}(3 + 79) = 10 \times 82 = 820$"""),
    mq("maths-sequences-13", "Sequences and Series",
       r"Find the sixth term of the G.P. $81, 27, 9, \ldots$",
       (r"$\frac{1}{3}$", R(1, 3)),
       [(r"$1$", 1, r"1 is the fifth term. The $n$th term is $ar^{n-1}$, so the sixth term is $81 \times \left(\frac{1}{3}\right)^{5}$.", lambda: 81 * R(1, 3) ** 4),
        (r"$\frac{1}{9}$", R(1, 9), r"You used the power $n = 6$. The power is $n - 1 = 5$.", lambda: 81 * R(1, 3) ** 6),
        (r"$-189$", -189, r"You treated it as an A.P. with $d = -54$. Each term is a third of the one before, so it is a G.P.", lambda: 81 + 5 * (27 - 81))],
       lambda: 81 * R(27, 81) ** 5,
       r"""$a = 81$ and $r = \dfrac{27}{81} = \dfrac{1}{3}$.

$U_{6} = ar^{5} = 81 \times \dfrac{1}{243} = \dfrac{1}{3}$

Check by continuing: $81, 27, 9, 3, 1, \frac{1}{3}$. ✓"""),
    mq("maths-sequences-14", "Sequences and Series",
       r"The second and fifth terms of a G.P. are $-6$ and $48$. Find the first term.",
       (r"$3$", 3),
       [(r"$-3$", -3, r"You took $r = 2$. $r^{3} = \frac{48}{-6} = -8$, so $r = -2$.", lambda: R(-6, 2)),
        (r"$12$", 12, r"You multiplied the second term by $r$. To go back from the second term to the first, divide by $r$.", lambda: -6 * -2),
        (r"$\frac{9}{4}$", R(9, 4), r"From $r^{3} = -8$ you divided by 3. Take the cube root: $r = -2$.", lambda: R(-6) / R(-8, 3))],
       lambda: R(-6) / sp.real_root(R(48, -6), 3),
       r"""$ar = -6$ and $ar^{4} = 48$. Dividing, $r^{3} = \dfrac{48}{-6} = -8$, so $r = -2$.

$a = \dfrac{-6}{-2} = 3$

Check: $3, -6, 12, -24, 48$. ✓"""),
    mq("maths-sequences-15", "Sequences and Series",
       r"A clerk in Bo earns Le 3,000 a month in her first year. Her monthly pay rises by Le 250 every year. What is her monthly pay in her tenth year?",
       (r"Le 5,250", 5250),
       [(r"Le 5,500", 5500, r"You added 10 rises. By the tenth year there have been 9 rises: $a + 9d$.", lambda: 3000 + 10 * 250),
        (r"Le 41,250", 41250, r"You found the sum of the first ten terms. The question asks for one term, the tenth.", lambda: R(10, 2) * (2 * 3000 + 9 * 250)),
        (r"Le 5,000", 5000, r"You counted 8 rises. From year 1 to year 10 there are 9.", lambda: 3000 + 8 * 250)],
       lambda: 3000 + (10 - 1) * 250,
       r"""Her pay forms an A.P. with $a = 3000$ and $d = 250$.

$U_{10} = a + 9d = 3000 + 9 \times 250 = 3000 + 2250 = 5250$

Her monthly pay in the tenth year is Le 5,250."""),
    # ── Quadratic equations ──────────────────────────────────────────────
    mq("maths-quadratics-11", "Quadratic Equations",
       r"Find the value of $k$ for which $x^{2} - 8x + k = 0$ has equal roots.",
       (r"$16$", 16),
       [(r"$8$", 8, r"Equal roots need $b^{2} = 4ac$, not $k = b$. Here $64 = 4k$."),
        (r"$64$", 64, r"You found $b^{2} = 64$ but did not divide by $4a = 4$.", lambda: (-8) ** 2),
        (r"$-16$", -16, r"You wrote $b^{2} + 4ac = 0$. For equal roots, $b^{2} - 4ac = 0$.", lambda: sp.solve(sp.Eq(64 + 4 * x, 0), x)[0])],
       lambda: sp.solve(sp.Eq((-8) ** 2 - 4 * 1 * x, 0), x)[0],
       r"""Equal roots when $b^{2} - 4ac = 0$. Here $a = 1$, $b = -8$, $c = k$:

$(-8)^{2} - 4 \times 1 \times k = 0 \Rightarrow 64 = 4k \Rightarrow k = 16$

Check: $x^{2} - 8x + 16 = (x - 4)^{2}$. ✓"""),
    mq("maths-quadratics-12", "Quadratic Equations",
       r"Which value of $x$ satisfies both $x^{2} - 5x + 6 = 0$ and $x^{2} - 9 = 0$?",
       (r"$3$", 3),
       [(r"$2$", 2, r"$x = 2$ solves the first equation only: $2^{2} - 9 = -5 \neq 0$."),
        (r"$-3$", -3, r"$x = -3$ solves the second equation only: $9 + 15 + 6 = 30 \neq 0$."),
        (r"$-2$", -2, r"You factorised the first equation as $(x + 2)(x + 3)$. The signs must give $-5x$: $(x - 2)(x - 3)$.")],
       lambda: list(roots(x ** 2 - 5 * x + 6) & roots(x ** 2 - 9))[0],
       r"""$x^{2} - 5x + 6 = (x - 2)(x - 3) = 0$ gives $x = 2$ or $3$.

$x^{2} - 9 = (x - 3)(x + 3) = 0$ gives $x = 3$ or $-3$.

The value in both lists is $x = 3$."""),
    mq("maths-quadratics-13", "Quadratic Equations",
       r"Solve $x^{2} - 4x - 1 = 0$, leaving your answer in surd form.",
       (r"$x = 2 \pm \sqrt{5}$", {2 + sp.sqrt(5), 2 - sp.sqrt(5)}),
       [(r"$x = -2 \pm \sqrt{5}$", {-2 + sp.sqrt(5), -2 - sp.sqrt(5)}, r"The formula starts with $-b$. Here $b = -4$, so $-b = 4$."),
        (r"$x = 2 \pm \sqrt{3}$", {2 + sp.sqrt(3), 2 - sp.sqrt(3)}, r"You worked out $b^{2} - 4ac$ as $16 - 4$. With $c = -1$, $-4ac = +4$, so it is $16 + 4 = 20$.",
         lambda: roots(x ** 2 - 4 * x + 1)),
        (r"$x = 2 \pm 2\sqrt{5}$", {2 + 2 * sp.sqrt(5), 2 - 2 * sp.sqrt(5)}, r"In $\frac{4 \pm 2\sqrt{5}}{2}$ you divided only the 4 by 2. Divide both terms.")],
       lambda: roots(x ** 2 - 4 * x - 1),
       r"""Use the formula with $a = 1$, $b = -4$, $c = -1$:

$x = \dfrac{4 \pm \sqrt{16 + 4}}{2} = \dfrac{4 \pm \sqrt{20}}{2} = \dfrac{4 \pm 2\sqrt{5}}{2} = 2 \pm \sqrt{5}$"""),
    mq("maths-quadratics-14", "Quadratic Equations",
       r"The sum of a positive number and its square is 42. Find the number.",
       (r"$6$", 6),
       [(r"$7$", 7, r"From $(x + 7)(x - 6) = 0$ the roots are $-7$ and $6$. You took the sign of $x + 7$ as the root."),
        (r"$21$", 21, r"You treated $x^{2} + x$ as $2x$. The square of a number is not twice the number.", lambda: R(42, 2)),
        (r"$\sqrt{42}$", sp.sqrt(42), r"You left out the number itself and solved $x^{2} = 42$.", lambda: sp.sqrt(42))],
       lambda: [r for r in roots(x ** 2 + x - 42) if r > 0][0],
       r"""Let the number be $x$: $x^{2} + x = 42$, so $x^{2} + x - 42 = 0$.

$(x + 7)(x - 6) = 0$, so $x = -7$ or $x = 6$.

The number is positive, so $x = 6$. Check: $6 + 36 = 42$. ✓"""),
    mq("maths-quadratics-15", "Quadratic Equations",
       r"Solve $(x - 2)(x + 5) = 8$.",
       (r"$x = 3$ or $x = -6$", {3, -6}),
       [(r"$x = 2$ or $x = -5$", {2, -5}, r"You set each bracket to zero, but the right-hand side is 8, not 0. Expand and rearrange first.", lambda: roots((x - 2) * (x + 5))),
        (r"$x = 10$ or $x = 3$", {10, 3}, r"You set each bracket equal to 8. Only a product equal to zero lets you split it into brackets."),
        (r"$x = -3$ or $x = 6$", {-3, 6}, r"The signs are reversed. From $(x + 6)(x - 3) = 0$: $x = -6$ or $x = 3$.", lambda: roots(x ** 2 - 3 * x - 18))],
       lambda: roots((x - 2) * (x + 5) - 8),
       r"""Expand: $x^{2} + 3x - 10 = 8$, so $x^{2} + 3x - 18 = 0$.

$(x + 6)(x - 3) = 0$, so $x = -6$ or $x = 3$.

Check: $(3 - 2)(3 + 5) = 8$ ✓ and $(-6 - 2)(-6 + 5) = (-8)(-1) = 8$. ✓"""),
    # ── Variation ────────────────────────────────────────────────────────
    mq("maths-variation-11", "Variation",
       r"$P$ varies inversely as the square root of $Q$. If $P = 6$ when $Q = 4$, find $P$ when $Q = 9$.",
       (r"$4$", 4),
       [(r"$9$", 9, r"You used direct variation, $P = k\sqrt{Q}$. As $Q$ grows, $P$ must fall.", lambda: R(6, 2) * 3),
        (r"$\frac{8}{3}$", R(8, 3), r"You made $P$ vary inversely as $Q$, not $\sqrt{Q}$.", lambda: R(6 * 4, 9)),
        (r"$\frac{27}{2}$", R(27, 2), r"You used $P = kQ$, direct variation with $Q$ itself.", lambda: R(6, 4) * 9)],
       lambda: (6 * sp.sqrt(4)) / sp.sqrt(9),
       r"""$P = \dfrac{k}{\sqrt{Q}}$. When $Q = 4$, $6 = \dfrac{k}{2}$, so $k = 12$.

When $Q = 9$: $P = \dfrac{12}{\sqrt{9}} = \dfrac{12}{3} = 4$"""),
    mq("maths-variation-12", "Variation",
       r"$y$ varies directly as $x^{2}$. If $x$ is increased by 10%, by what percentage does $y$ increase?",
       (r"$21\%$", 21),
       [(r"$10\%$", 10, r"That would be true if $y$ varied as $x$. Here $y$ varies as $x^{2}$, so the factor is squared."),
        (r"$20\%$", 20, r"You doubled the 10%. The factor $1.1$ is squared: $1.1^{2} = 1.21$.", lambda: 2 * 10),
        (r"$1\%$", 1, r"You squared 10% on its own, $0.1^{2} = 0.01$. Square the whole factor, $1.1$.", lambda: R(1, 10) ** 2 * 100)],
       lambda: (R(11, 10) ** 2 - 1) * 100,
       r"""$y = kx^{2}$. If $x$ becomes $1.1x$, then $y$ becomes $k(1.1x)^{2} = 1.21kx^{2}$.

So $y$ is multiplied by 1.21, an increase of $21\%$."""),
    mq("maths-variation-13", "Variation",
       r"The table shows pairs of values of $x$ and $y$: when $x = 2$, $y = 24$; when $x = 4$, $y = 12$; when $x = 6$, $y = 8$. Which statement fits the table?",
       (r"$y$ varies inversely as $x$", "inversely as x"),
       [(r"$y$ varies directly as $x$", "directly as x", r"$y$ falls as $x$ rises, so the variation cannot be direct."),
        (r"$y$ varies inversely as $x^{2}$", "inversely as x^{2}", r"Test $x^{2}y$: $4 \times 24 = 96$ but $16 \times 12 = 192$. It is not constant."),
        (r"$y$ varies directly as $x^{2}$", "directly as x^{2}", r"$y$ falls as $x$ rises, so the variation cannot be direct.")],
       lambda: "inversely as x" if len({2 * 24, 4 * 12, 6 * 8}) == 1 else "other",
       r"""Test $xy$: $2 \times 24 = 48$, $4 \times 12 = 48$, $6 \times 8 = 48$.

The product is constant, so $y = \dfrac{48}{x}$: $y$ varies inversely as $x$."""),
    mq("maths-variation-14", "Variation",
       r"The time $T$ taken to dig a trench varies directly as its length $L$ and inversely as the number of workers $N$. 4 workers dig a 30 m trench in 6 hours. How long would 5 workers take to dig a 50 m trench?",
       (r"$8$ hours", 8),
       [(r"$12.5$ hours", R(25, 2), r"You made $T$ vary directly as $N$. More workers should take less time.", lambda: R(6, 30 * 4) * 50 * 5),
        (r"$10$ hours", 10, r"You ignored the change in the number of workers and scaled only by the length.", lambda: R(6, 30) * 50),
        (r"$4.5$ hours", R(9, 2), r"You made $T$ vary inversely as $L$ and directly as $N$, the wrong way round.", lambda: R(6 * 30, 4) * 5 / 50)],
       lambda: R(6 * 4, 30) * 50 / 5,
       r"""$T = \dfrac{kL}{N}$. From $6 = \dfrac{k \times 30}{4}$, $k = \dfrac{24}{30} = 0.8$.

$T = \dfrac{0.8 \times 50}{5} = \dfrac{40}{5} = 8$ hours"""),
    mq("maths-variation-15", "Variation",
       r"$y$ varies inversely as $x$, and $y = 4$ when $x = 5$. Find the equation connecting $y$ and $x$.",
       (r"$y = \dfrac{20}{x}$", "y=\\frac{20}{x}"),
       [(r"$y = \dfrac{4x}{5}$", "y=\\frac{4x}{5}", r"That is direct variation, $y = kx$. Inverse variation is $y = \frac{k}{x}$."),
        (r"$y = \dfrac{x}{20}$", "y=\\frac{x}{20}", r"You put $x$ on top. In inverse variation $x$ is in the denominator."),
        (r"$y = \dfrac{4}{5x}$", "y=\\frac{4}{5x}", r"You found $k = \frac{y}{x} = \frac{4}{5}$. For inverse variation $k = xy = 20$.")],
       lambda: f"y=\\frac{{{4 * 5}}}{{x}}",
       r"""$y = \dfrac{k}{x}$, so $k = xy = 5 \times 4 = 20$.

The equation is $y = \dfrac{20}{x}$. Check: $x = 5$ gives $y = 4$. ✓"""),
    # ── Bearings ─────────────────────────────────────────────────────────
    mq("maths-bearings-11", "Bearings",
       r"Express the three-figure bearing 250° as a compass bearing.",
       (r"S 70° W", "S 70 W"),
       [(r"S 20° W", "S 20 W", r"20° is the angle from due west. A compass bearing measures from north or south."),
        (r"S 70° E", "S 70 E", r"250° is past 180°, so it is on the west side, not the east."),
        (r"N 70° W", "N 70 W", r"Between 180° and 270° the direction is south-west, not north-west.")],
       lambda: compass(250),
       r"""250° lies between 180° (south) and 270° (west), so the direction is south-west.

The angle from south is $250° - 180° = 70°$, so the compass bearing is S 70° W."""),
    mq("maths-bearings-12", "Bearings",
       r"A ship sails 20 km from a port on a bearing of 060°. How far east of the port is it, correct to one decimal place?",
       (r"$17.3$ km", Rounded(20 * sind(60), dp=1)),
       [(r"$10.0$ km", Rounded(20 * cosd(60), dp=1), r"$20\cos 60°$ is the distance north. East uses $\sin$ of the bearing.", lambda: 20 * cosd(60)),
        (r"$34.6$ km", Rounded(20 * tand(60), dp=1), r"You used $\tan 60°$. The 20 km is the hypotenuse, so use $\sin$.", lambda: 20 * tand(60)),
        (r"$11.5$ km", Rounded(20 / tand(60), dp=1), r"You divided by $\tan 60°$. The east distance is $20 \sin 60°$.", lambda: 20 / tand(60))],
       lambda: 20 * sind(60),
       r"""The bearing is measured from north, so the angle between the ship's path and north is 60°.

East distance $= 20 \sin 60° = 20 \times 0.866 = 17.32 \approx 17.3$ km"""),
    mq("maths-bearings-13", "Bearings",
       r"From a point $P$, the bearing of $A$ is 320° and the bearing of $B$ is 050°. Find the smaller angle $APB$.",
       (r"$90°$", 90),
       [(r"$270°$", 270, r"$320° - 50° = 270°$ is the larger (reflex) angle, measured the long way round.", lambda: 320 - 50),
        (r"$10°$", 10, r"You found $360° - 320° = 40°$, then subtracted it from 50°. The two angles are on opposite sides of north, so add them.", lambda: 50 - (360 - 320)),
        (r"$50°$", 50, r"50° is only the angle between north and $PB$. Add the angle between $PA$ and north.")],
       lambda: min((320 - 50) % 360, (50 - 320) % 360),
       r"""$PA$ is $360° - 320° = 40°$ west of north, and $PB$ is $50°$ east of north.

Angle $APB = 40° + 50° = 90°$"""),
    mq("maths-bearings-14", "Bearings",
       r"Two boats leave a harbour at the same time. One sails due east at 12 km/h and the other due south at 16 km/h. How far apart are they after 2 hours?",
       (r"$40$ km", 40),
       [(r"$20$ km", 20, r"20 km is their distance apart after 1 hour. Use the distances after 2 hours: 24 km and 32 km.", lambda: sp.sqrt(12 ** 2 + 16 ** 2)),
        (r"$56$ km", 56, r"You added the distances. They sail at right angles, so use Pythagoras.", lambda: 24 + 32),
        (r"$8$ km", 8, r"You subtracted the distances. They sail at right angles, so use Pythagoras.", lambda: 32 - 24)],
       lambda: sp.sqrt((12 * 2) ** 2 + (16 * 2) ** 2),
       r"""After 2 hours: east $12 \times 2 = 24$ km and south $16 \times 2 = 32$ km.

East and south are at right angles: distance $= \sqrt{24^{2} + 32^{2}} = \sqrt{576 + 1024} = \sqrt{1600} = 40$ km"""),
    mq("maths-bearings-15", "Bearings",
       r"Village $Q$ is 8 km due west of village $P$. Village $R$ is 8 km due north of $Q$. Find the bearing of $R$ from $P$.",
       (r"$315°$", 315),
       [(r"$045°$", 45, r"045° points north-east. $R$ is north and west of $P$, so the direction is north-west."),
        (r"$135°$", 135, r"135° is the bearing of $P$ from $R$, the back bearing.", lambda: (315 + 180) % 360),
        (r"$225°$", 225, r"225° points south-west. $R$ is north of $P$, not south.")],
       lambda: round(bearing_of(-8, 8)),
       r"""From $P$, $R$ is 8 km west and 8 km north, so it is exactly north-west.

North-west is 45° short of north, measured clockwise: bearing $= 360° - 45° = 315°$"""),
    # ── Angles of elevation and depression ───────────────────────────────
    mq("maths-elevation-11", "Angles of Elevation and Depression",
       r"A tower is 50 m high. From a point on level ground, the angle of elevation of its top is 35°. How far is the point from the foot of the tower, to the nearest metre?",
       (r"$71$ m", Rounded(50 / tand(35), dp=0)),
       [(r"$35$ m", Rounded(50 * tand(35), dp=0), r"You multiplied by $\tan 35°$. The height is opposite the angle, so distance $= \frac{50}{\tan 35°}$.", lambda: 50 * tand(35)),
        (r"$87$ m", Rounded(50 / sind(35), dp=0), r"You used $\sin 35°$, which gives the line of sight from the point to the top.", lambda: 50 / sind(35)),
        (r"$61$ m", Rounded(50 / cosd(35), dp=0), r"You used $\cos 35°$. Height and ground distance are opposite and adjacent, so use $\tan$.", lambda: 50 / cosd(35))],
       lambda: 50 / tand(35),
       r"""$\tan 35° = \dfrac{\text{height}}{\text{distance}}$, so distance $= \dfrac{50}{\tan 35°} = \dfrac{50}{0.7002} = 71.4 \approx 71$ m"""),
    mq("maths-elevation-12", "Angles of Elevation and Depression",
       r"From the top of a building 24 m high, the angle of depression of a point on the level ground is 60°. How far is the point from the foot of the building, correct to one decimal place?",
       (r"$13.9$ m", Rounded(24 / tand(60), dp=1)),
       [(r"$41.6$ m", Rounded(24 * tand(60), dp=1), r"You multiplied by $\tan 60°$. Distance $= \frac{24}{\tan 60°}$.", lambda: 24 * tand(60)),
        (r"$27.7$ m", Rounded(24 / sind(60), dp=1), r"$\frac{24}{\sin 60°}$ is the line of sight from the top of the building to the point.", lambda: 24 / sind(60)),
        (r"$12.0$ m", Rounded(24 * cosd(60), dp=1), r"You used $24\cos 60°$. The 24 m is the height, opposite the angle at the point.", lambda: 24 * cosd(60))],
       lambda: 24 / tand(60),
       r"""The angle of depression from the top equals the angle of elevation from the point: 60°.

$\tan 60° = \dfrac{24}{d}$, so $d = \dfrac{24}{1.732} = 13.86 \approx 13.9$ m"""),
    mq("maths-elevation-13", "Angles of Elevation and Depression",
       r"$A$ and $B$ are on level ground on opposite sides of a vertical tower 30 m high, in line with its foot. The angles of elevation of the top of the tower from $A$ and $B$ are 30° and 45°. Find $|AB|$, correct to one decimal place.",
       (r"$82.0$ m", Rounded(30 / tand(30) + 30 / tand(45), dp=1)),
       [(r"$22.0$ m", Rounded(30 / tand(30) - 30 / tand(45), dp=1), r"You subtracted, as if $A$ and $B$ were on the same side. On opposite sides, add the distances.", lambda: 30 / tand(30) - 30 / tand(45)),
        (r"$52.0$ m", Rounded(30 / tand(30), dp=1), r"52.0 m is only the distance from $A$ to the tower. Add the distance from $B$.", lambda: 30 / tand(30)),
        (r"$47.3$ m", Rounded(30 * tand(30) + 30 * tand(45), dp=1), r"You multiplied by the tangents. Each distance is $\frac{30}{\tan\theta}$.", lambda: 30 * tand(30) + 30 * tand(45))],
       lambda: 30 / tand(30) + 30 / tand(45),
       r"""Distance from $A$: $\dfrac{30}{\tan 30°} = 51.96$ m. Distance from $B$: $\dfrac{30}{\tan 45°} = 30$ m.

They are on opposite sides, so $|AB| = 51.96 + 30 = 81.96 \approx 82.0$ m"""),
    mq("maths-elevation-14", "Angles of Elevation and Depression",
       r"A ramp rises 2.4 m over a horizontal distance of 7 m. Find the angle the ramp makes with the horizontal, correct to the nearest degree.",
       (r"$19°$", Rounded(atand(2.4 / 7), dp=0)),
       [(r"$20°$", Rounded(math.degrees(math.asin(2.4 / 7)), dp=0), r"You used $\sin$, treating 7 m as the sloping length. 7 m is the horizontal distance, so use $\tan$.", lambda: math.degrees(math.asin(2.4 / 7))),
        (r"$71°$", Rounded(atand(7 / 2.4), dp=0), r"You used $\tan\theta = \frac{7}{2.4}$, which gives the angle with the vertical.", lambda: atand(7 / 2.4)),
        (r"$70°$", Rounded(math.degrees(math.acos(2.4 / 7)), dp=0), r"You used $\cos\theta = \frac{2.4}{7}$. The rise is opposite the angle and the 7 m is adjacent.", lambda: math.degrees(math.acos(2.4 / 7)))],
       lambda: atand(2.4 / 7),
       r"""The rise is opposite the angle and the horizontal distance is adjacent:

$\tan\theta = \dfrac{2.4}{7} = 0.3429$, so $\theta = 18.9° \approx 19°$"""),
    mq("maths-elevation-15", "Angles of Elevation and Depression",
       r"From the top of a tower 20 m high, the angles of depression of the top and the foot of a shorter building on the same level ground are 30° and 60°. Find the height of the building, to the nearest metre.",
       (r"$13$ m", Rounded(20 - (20 / tand(60)) * tand(30), dp=0)),
       [(r"$7$ m", Rounded((20 / tand(60)) * tand(30), dp=0), r"6.7 m is how far the top of the building is below the top of the tower. Subtract it from 20 m.", lambda: (20 / tand(60)) * tand(30)),
        (r"$8$ m", Rounded(20 - 20 / tand(60), dp=0), r"You subtracted the horizontal distance (11.5 m) from the height. Use the distance to find the drop to the top of the building first.", lambda: 20 - 20 / tand(60)),
        (r"$27$ m", Rounded(20 + (20 / tand(60)) * tand(30), dp=0), r"You added the drop to the tower's height. The building is shorter, so subtract.", lambda: 20 + (20 / tand(60)) * tand(30))],
       lambda: 20 - (20 / tand(60)) * tand(30),
       r"""Horizontal distance: $d = \dfrac{20}{\tan 60°} = 11.55$ m.

The top of the building is below the top of the tower by $d \tan 30° = 11.55 \times 0.5774 = 6.67$ m.

Height of the building $= 20 - 6.67 = 13.33 \approx 13$ m"""),
    # ── Graphs of linear and quadratic functions ─────────────────────────
    mq("maths-graphs-11", "Graphs of Linear and Quadratic Functions",
       r"Which of these lines is parallel to $y = 3x - 4$?",
       (r"$y = 3x + 2$", "y=3x+2"),
       [(r"$y = -3x + 2$", "y=-3x+2", r"Parallel lines have the same gradient, 3, not $-3$."),
        (r"$y = -\frac{1}{3}x - 4$", "y=-\\frac{1}{3}x-4", r"A gradient of $-\frac{1}{3}$ makes the line perpendicular to $y = 3x - 4$, not parallel."),
        (r"$y = 4x - 3$", "y=4x-3", r"Parallel lines share the gradient (the number in front of $x$), not the constant.")],
       lambda: next(e for e in ["y=-3x+2", "y=3x+2", "y=-\\frac{1}{3}x-4", "y=4x-3"] if e.startswith("y=3x")),
       r"""Lines are parallel when their gradients are equal. $y = 3x - 4$ has gradient 3.

Of the options, only $y = 3x + 2$ has gradient 3. It crosses the $y$-axis at 2 instead of $-4$."""),
    mq("maths-graphs-12", "Graphs of Linear and Quadratic Functions",
       r"In a table of values for $y = x^{2} - 3x$, what is the value of $y$ when $x = -2$?",
       (r"$10$", 10),
       [(r"$2$", 2, r"You took $(-2)^{2}$ as $-4$. The square of a negative number is positive.", lambda: -4 + 6),
        (r"$-2$", -2, r"You took $-3 \times (-2)$ as $-6$. A negative times a negative is positive.", lambda: 4 - 6),
        (r"$-10$", -10, r"You made both sign slips: $(-2)^{2} = 4$ and $-3 \times (-2) = +6$.", lambda: -4 - 6)],
       lambda: (x ** 2 - 3 * x).subs(x, -2),
       r"""$y = (-2)^{2} - 3(-2) = 4 + 6 = 10$"""),
    mq("maths-graphs-13", "Graphs of Linear and Quadratic Functions",
       r"For what values of $x$ is $x^{2} - 2x - 3$ negative?",
       (r"$-1 < x < 3$", sp.Interval.open(-1, 3)),
       [(r"$x < -1$ or $x > 3$", sp.Union(sp.Interval.open(-sp.oo, -1), sp.Interval.open(3, sp.oo)), r"Those are the values where the curve is above the $x$-axis (positive). The U-shaped curve dips below the axis between its roots."),
        (r"$-3 < x < 1$", sp.Interval.open(-3, 1), r"The roots are $-1$ and $3$, from $(x + 1)(x - 3) = 0$. You reversed the signs."),
        (r"$-1 \leq x \leq 3$", sp.Interval(-1, 3), r"At $x = -1$ and $x = 3$ the expression is 0, which is not negative, so the end points are left out.")],
       lambda: sp.solve_univariate_inequality(x ** 2 - 2 * x - 3 < 0, x, relational=False),
       r"""$x^{2} - 2x - 3 = (x + 1)(x - 3)$, so the curve $y = x^{2} - 2x - 3$ cuts the $x$-axis at $x = -1$ and $x = 3$.

The curve is U-shaped, so it is below the $x$-axis between its roots: $-1 < x < 3$.

Check with $x = 0$: $0 - 0 - 3 = -3$, negative. ✓"""),
    mq("maths-graphs-14", "Graphs of Linear and Quadratic Functions",
       r"Find the maximum value of $y = 5 + 4x - x^{2}$.",
       (r"$9$", 9),
       [(r"$2$", 2, r"$x = 2$ is where the maximum occurs. Substitute it to find the maximum value of $y$.", lambda: R(-4, 2 * -1)),
        (r"$5$", 5, r"5 is where the curve cuts the $y$-axis ($x = 0$), not its highest point.", lambda: 5 + 4 * 0 - 0),
        (r"$-7$", -7, r"You used $x = -2$. The turning point is at $x = -\frac{b}{2a} = -\frac{4}{2 \times (-1)} = 2$.", lambda: 5 + 4 * (-2) - (-2) ** 2)],
       lambda: sp.maximum(5 + 4 * x - x ** 2, x),
       r"""The turning point is at $x = -\dfrac{b}{2a} = -\dfrac{4}{2(-1)} = 2$.

$y = 5 + 4(2) - 2^{2} = 5 + 8 - 4 = 9$

The coefficient of $x^{2}$ is negative, so the curve is n-shaped and this is a maximum."""),
    mq("maths-graphs-15", "Graphs of Linear and Quadratic Functions",
       r"A straight line passes through the points $(0, 3)$ and $(2, 7)$. Find its equation.",
       (r"$y = 2x + 3$", "y=2x+3"),
       [(r"$y = 3x + 2$", "y=3x+2", r"You swapped the gradient and the intercept. The gradient is $\frac{7 - 3}{2 - 0} = 2$; the line cuts the $y$-axis at 3."),
        (r"$y = \frac{1}{2}x + 3$", "y=\\frac{1}{2}x+3", r"You divided the change in $x$ by the change in $y$. Gradient $= \frac{\text{change in } y}{\text{change in } x}$."),
        (r"$y = 2x + 7$", "y=2x+7", r"The intercept is the $y$-value when $x = 0$, which is 3, not 7.")],
       lambda: f"y={R(7 - 3, 2 - 0)}x+3",
       r"""Gradient $m = \dfrac{7 - 3}{2 - 0} = 2$. The line passes through $(0, 3)$, so $c = 3$.

$y = 2x + 3$. Check with $(2, 7)$: $2(2) + 3 = 7$. ✓"""),
    # ── Construction ─────────────────────────────────────────────────────
    mq("maths-construction-11", "Construction",
       r"Angles of 90° and 120° are constructed at the same point on the same line. Which angle is obtained by bisecting the angle between their arms and adding it to 90°?",
       (r"105°", 105),
       [(r"30°", 30, r"30° is the angle between the arms. Bisect it (15°) and add the result to 90°.", lambda: 120 - 90),
        (r"210°", 210, r"You added 90° and 120°. The construction bisects the gap between them.", lambda: 90 + 120),
        (r"15°", 15, r"15° is half the gap between the arms. Add it to 90°.", lambda: R(120 - 90, 2))],
       lambda: 90 + R(120 - 90, 2),
       r"""The gap between the 90° and 120° arms is 30°. Bisecting it gives 15°.

$90° + 15° = 105°$. This is how a 105° angle is usually constructed."""),
    mq("maths-construction-12", "Construction",
       r"A triangle $ABC$ is constructed with $|AB| = 8$ cm, $\angle ABC = 90°$ and $|BC| = 6$ cm. What length should $|AC|$ measure?",
       (r"$10$ cm", 10),
       [(r"$14$ cm", 14, r"You added the two sides. Use Pythagoras for the hypotenuse.", lambda: 8 + 6),
        (r"$2$ cm", 2, r"You subtracted the two sides. Use Pythagoras for the hypotenuse.", lambda: 8 - 6),
        (r"$5.3$ cm", Rounded(math.sqrt(8 ** 2 - 6 ** 2), dp=1), r"You subtracted the squares. $AC$ is the hypotenuse (opposite the right angle), so add them.", lambda: math.sqrt(8 ** 2 - 6 ** 2))],
       lambda: sp.sqrt(8 ** 2 + 6 ** 2),
       r"""The right angle is at $B$, so $AC$ is the hypotenuse.

$|AC| = \sqrt{8^{2} + 6^{2}} = \sqrt{100} = 10$ cm. Measuring your construction should give about 10 cm."""),
    mq("maths-construction-13", "Construction",
       r"To construct the perpendicular from a point $P$ to a line $AB$ (with $P$ not on the line), what is the first step?",
       (r"With centre $P$, draw an arc that cuts $AB$ at two points", "cuts AB at two points"),
       [(r"Draw a line from $P$ to the mid-point of $AB$", "to the mid-point of AB", r"The line to the mid-point is not perpendicular to $AB$ unless $P$ happens to be directly above it."),
        (r"Measure 90° at $P$ with a protractor", "protractor", r"A construction uses only a ruler and a pair of compasses. A protractor is not allowed."),
        (r"With centre $A$, draw an arc through $P$", "centre A, draw an arc through P", r"An arc centred at $A$ alone cannot fix the foot of the perpendicular. Start with an arc centred at $P$.")],
       lambda: "cuts AB at two points",
       r"""1. With centre $P$, draw an arc cutting $AB$ at two points, $X$ and $Y$.
2. With centres $X$ and $Y$ and equal radii, draw arcs that meet on the other side of $AB$, at $Q$.
3. Join $PQ$. It is perpendicular to $AB$."""),
    mq("maths-construction-14", "Construction",
       r"A regular hexagon is constructed inside a circle of radius 4 cm by stepping the compasses round the circle. What should the compasses be set to?",
       (r"$4$ cm", 4),
       [(r"$8$ cm", 8, r"8 cm is the diameter. The side of a regular hexagon in a circle equals the radius.", lambda: 2 * 4),
        (r"$2$ cm", 2, r"2 cm is half the radius. The side of the hexagon equals the radius.", lambda: R(4, 2)),
        (r"$6$ cm", 6, r"6 is the number of sides, not a length.")],
       lambda: 4,
       r"""A regular hexagon is made of six equilateral triangles meeting at the centre, so each side equals the radius.

Set the compasses to 4 cm and step them round the circle six times."""),
    mq("maths-construction-15", "Construction",
       r"Starting from a constructed angle of 60°, how many bisections are needed to obtain an angle of $7\frac{1}{2}°$?",
       (r"$3$", 3),
       [(r"$2$", 2, r"Two bisections give $60° \to 30° \to 15°$. One more is needed."),
        (r"$4$", 4, r"Four bisections give $3\frac{3}{4}°$, which is too small."),
        (r"$8$", 8, r"You divided 60 by 7.5. Each bisection halves the angle; it does not cut it into equal parts.", lambda: R(60, R(15, 2)))],
       lambda: next(k for k in range(1, 10) if R(60, 2 ** k) == R(15, 2)),
       r"""Each bisection halves the angle: $60° \to 30° \to 15° \to 7\frac{1}{2}°$.

That is 3 bisections."""),
]
