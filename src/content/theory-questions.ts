// Paper 2 (theory) practice questions with model answers, shown on the topic
// questions pages (/wassce/{subject}/{topic}/questions) under the objective
// questions. Students search for the theory questions they will write, so each
// one is in the page's HTML with its model answer folded under it.
//
// Original questions written by WASSCE Tutor in the style of WASSCE Paper 2,
// not taken from WAEC papers. Every number in a model answer was worked out
// again in code before it was written here. Keyed by "{subject slug}/{topic slug}",
// the same slugs as the page's address.

export type TheoryQuestion = {
  /** Stable id, used as the element id on the page */
  id: string
  /** Total marks, as a Paper 2 question would show them */
  marks: number
  /** The question, Markdown with $maths$; parts as (a), (b) on their own lines */
  question: string
  /** The model answer, Markdown with $maths$, with the working a marker looks for */
  answer: string
}

export const THEORY_QUESTIONS: Record<string, TheoryQuestion[]> = {
  // ── Mathematics ────────────────────────────────────────────────────────
  'mathematics/indices': [
    {
      id: 'maths-indices-t1',
      marks: 8,
      question: String.raw`(a) Without using a calculator, simplify $\left(\dfrac{8}{27}\right)^{-\frac{2}{3}} \times 16^{\frac{3}{4}}$.

(b) Solve $\left(\dfrac{1}{9}\right)^{x - 1} = 27^{x}$.`,
      answer: String.raw`**(a)** A negative index means the reciprocal: $\left(\dfrac{8}{27}\right)^{-\frac{2}{3}} = \left(\dfrac{27}{8}\right)^{\frac{2}{3}} = \left(\dfrac{3}{2}\right)^{2} = \dfrac{9}{4}$.

$16^{\frac{3}{4}} = \left(\sqrt[4]{16}\right)^{3} = 2^{3} = 8$.

So the expression is $\dfrac{9}{4} \times 8 = 18$.

**(b)** Write both sides as powers of 3: $\dfrac{1}{9} = 3^{-2}$ and $27 = 3^{3}$.

$3^{-2(x - 1)} = 3^{3x}$, so $-2x + 2 = 3x$, giving $5x = 2$ and $x = \dfrac{2}{5}$.

Marks are given for writing both sides with the same base, for equating the indices, and for the final value.`,
    },
    {
      id: 'maths-indices-t2',
      marks: 6,
      question: String.raw`The mass of the Earth is about $5.97 \times 10^{24}$ kg and the mass of the Moon is about $7.35 \times 10^{22}$ kg.

(a) How many times heavier than the Moon is the Earth? Give your answer correct to three significant figures.

(b) Find the sum of the two masses, in standard form, correct to three significant figures.`,
      answer: String.raw`**(a)** $\dfrac{5.97 \times 10^{24}}{7.35 \times 10^{22}} = \dfrac{5.97}{7.35} \times 10^{2} = 0.8122 \times 100 = 81.2$ (3 s.f.)

The Earth is about 81.2 times heavier than the Moon.

**(b)** Write both with the same power of ten before adding: $7.35 \times 10^{22} = 0.0735 \times 10^{24}$.

$5.97 \times 10^{24} + 0.0735 \times 10^{24} = 6.0435 \times 10^{24} \approx 6.04 \times 10^{24}$ kg (3 s.f.)

A common mistake in (b) is to add the numbers 5.97 and 7.35 directly. They can be added only when the powers of ten are the same.`,
    },
  ],
  'mathematics/number-bases': [
    {
      id: 'maths-bases-t1',
      marks: 6,
      question: String.raw`(a) Convert $1011011_{\text{two}}$ to a number in base eight.

(b) Find the value of $y$ if $2y4_{\text{six}} = 100_{\text{ten}}$.`,
      answer: String.raw`**(a)** First convert to base ten: $1011011_{\text{two}} = 64 + 16 + 8 + 2 + 1 = 91$.

Then divide by 8: $91 \div 8 = 11$ r $3$; $11 \div 8 = 1$ r $3$; $1 \div 8 = 0$ r $1$. Reading upwards: $133_{\text{eight}}$.

(A quicker method: group the binary digits in threes from the right, $1\ 011\ 011$, and write each group in base eight: $1, 3, 3$.)

**(b)** $2 \times 6^{2} + y \times 6 + 4 = 100$

$72 + 6y + 4 = 100$, so $6y = 24$ and $y = 4$.

Check: $244_{\text{six}} = 72 + 24 + 4 = 100$. ✓`,
    },
    {
      id: 'maths-bases-t2',
      marks: 6,
      question: String.raw`(a) Evaluate $213_{\text{four}} \times 3_{\text{four}} - 102_{\text{four}}$, giving your answer in base four.

(b) In which number base is $3 \times 4 = 13$?`,
      answer: String.raw`**(a)** Convert to base ten: $213_{\text{four}} = 32 + 4 + 3 = 39$, $3_{\text{four}} = 3$, $102_{\text{four}} = 16 + 0 + 2 = 18$.

$39 \times 3 - 18 = 117 - 18 = 99$.

Convert 99 to base four: $99 \div 4 = 24$ r $3$; $24 \div 4 = 6$ r $0$; $6 \div 4 = 1$ r $2$; $1 \div 4 = 0$ r $1$. Answer: $1203_{\text{four}}$.

Check: $1 \times 64 + 2 \times 16 + 0 \times 4 + 3 = 99$. ✓

**(b)** Let the base be $b$. Then $13_{b} = b + 3$, and $3 \times 4 = 12$ in base ten.

$b + 3 = 12$, so $b = 9$. The statement is true in base nine.`,
    },
  ],
  'mathematics/surds': [
    {
      id: 'maths-surds-t1',
      marks: 7,
      question: String.raw`(a) Simplify $\dfrac{\sqrt{3}}{\sqrt{3} + \sqrt{2}} + \dfrac{\sqrt{2}}{\sqrt{3} - \sqrt{2}}$.

(b) Given that $\sqrt{5} = 2.236$, evaluate $\dfrac{10}{\sqrt{5}}$ correct to two decimal places.`,
      answer: String.raw`**(a)** Rationalise each fraction with the conjugate of its denominator. Both denominators become $(\sqrt{3})^{2} - (\sqrt{2})^{2} = 3 - 2 = 1$.

$\dfrac{\sqrt{3}(\sqrt{3} - \sqrt{2})}{1} = 3 - \sqrt{6}$

$\dfrac{\sqrt{2}(\sqrt{3} + \sqrt{2})}{1} = \sqrt{6} + 2$

Sum: $3 - \sqrt{6} + \sqrt{6} + 2 = 5$.

**(b)** Rationalise first, so you multiply instead of dividing by a long decimal:

$\dfrac{10}{\sqrt{5}} = \dfrac{10\sqrt{5}}{5} = 2\sqrt{5} = 2 \times 2.236 = 4.472 \approx 4.47$`,
    },
    {
      id: 'maths-surds-t2',
      marks: 8,
      question: String.raw`A rectangular plot is $(3 + \sqrt{2})$ m long and $(3 - \sqrt{2})$ m wide.

(a) Find its area.

(b) Find its perimeter.

(c) Find the length of its diagonal, leaving your answer in surd form.`,
      answer: String.raw`**(a)** Area $= (3 + \sqrt{2})(3 - \sqrt{2}) = 9 - 2 = 7$ m²

**(b)** Perimeter $= 2\left[(3 + \sqrt{2}) + (3 - \sqrt{2})\right] = 2 \times 6 = 12$ m

**(c)** By Pythagoras, diagonal$^{2} = (3 + \sqrt{2})^{2} + (3 - \sqrt{2})^{2}$.

$(3 + \sqrt{2})^{2} = 9 + 6\sqrt{2} + 2 = 11 + 6\sqrt{2}$ and $(3 - \sqrt{2})^{2} = 11 - 6\sqrt{2}$.

Sum $= 22$, so the diagonal is $\sqrt{22}$ m.`,
    },
  ],
  'mathematics/sequences-and-series': [
    {
      id: 'maths-sequences-t1',
      marks: 7,
      question: String.raw`The third term of an arithmetic progression (A.P.) is 8 and the seventh term is 20.

(a) Find the common difference and the first term.

(b) Find the sum of the first 15 terms.`,
      answer: String.raw`**(a)** $U_{3} = a + 2d = 8$ and $U_{7} = a + 6d = 20$.

Subtract: $4d = 12$, so $d = 3$. Then $a = 8 - 2(3) = 2$.

**(b)** $S_{n} = \dfrac{n}{2}\left[2a + (n - 1)d\right]$

$S_{15} = \dfrac{15}{2}\left[2(2) + 14(3)\right] = \dfrac{15}{2} \times 46 = 345$`,
    },
    {
      id: 'maths-sequences-t2',
      marks: 8,
      question: String.raw`A trader in Kenema saves Le 200 in January. Each month after that she saves Le 50 more than in the month before.

(a) How much does she save in December?

(b) How much does she save altogether in the twelve months?

(c) In which month do her savings for the month first exceed Le 600?`,
      answer: String.raw`Her monthly savings form an A.P. with $a = 200$ and $d = 50$.

**(a)** December is the 12th month: $U_{12} = 200 + 11 \times 50 = 750$. She saves Le 750.

**(b)** $S_{12} = \dfrac{12}{2}(200 + 750) = 6 \times 950 = 5700$. She saves Le 5,700 in the year.

**(c)** $200 + (n - 1)50 > 600 \Rightarrow (n - 1)50 > 400 \Rightarrow n - 1 > 8 \Rightarrow n > 9$.

The first whole number is $n = 10$: October (Le 650). In September she saves exactly Le 600, which does not exceed it.`,
    },
  ],
  'mathematics/quadratic-equations': [
    {
      id: 'maths-quadratics-t1',
      marks: 6,
      question: String.raw`The length of a rectangular classroom is 4 m more than its width. The area of the floor is 96 m².

(a) Taking the width as $x$ metres, form an equation in $x$.

(b) Solve the equation and find the length and the width of the classroom.`,
      answer: String.raw`**(a)** Length $= x + 4$, so $x(x + 4) = 96$, that is $x^{2} + 4x - 96 = 0$.

**(b)** Factorise: $(x + 12)(x - 8) = 0$, so $x = -12$ or $x = 8$.

A width cannot be negative, so $x = 8$. The width is 8 m and the length is 12 m.

Check: $8 \times 12 = 96$. ✓ Marks are lost for leaving $x = -12$ as an answer without rejecting it.`,
    },
    {
      id: 'maths-quadratics-t2',
      marks: 8,
      question: String.raw`(a) Solve $3x^{2} - 5x - 4 = 0$, giving your answers correct to two decimal places.

(b) Find the quadratic equation whose roots are $\dfrac{2}{3}$ and $-\dfrac{5}{2}$.`,
      answer: String.raw`**(a)** Use the formula with $a = 3$, $b = -5$, $c = -4$:

$x = \dfrac{5 \pm \sqrt{25 + 48}}{6} = \dfrac{5 \pm \sqrt{73}}{6} = \dfrac{5 \pm 8.544}{6}$

$x = \dfrac{13.544}{6} = 2.26$ or $x = \dfrac{-3.544}{6} = -0.59$ (2 d.p.)

**(b)** If the roots are $\frac{2}{3}$ and $-\frac{5}{2}$, then $x = \frac{2}{3}$ gives $3x - 2 = 0$ and $x = -\frac{5}{2}$ gives $2x + 5 = 0$.

$(3x - 2)(2x + 5) = 0$

$6x^{2} + 15x - 4x - 10 = 0$, so $6x^{2} + 11x - 10 = 0$.`,
    },
  ],
  'mathematics/variation': [
    {
      id: 'maths-variation-t1',
      marks: 7,
      question: String.raw`$y$ is partly proportional to $x$ and partly inversely proportional to $x$. When $x = 1$, $y = 7$, and when $x = 2$, $y = 8$.

(a) Find the relationship between $y$ and $x$.

(b) Find $y$ when $x = 4$.`,
      answer: String.raw`**(a)** $y = ax + \dfrac{b}{x}$, where $a$ and $b$ are constants.

$x = 1$: $a + b = 7$ ... (1)

$x = 2$: $2a + \dfrac{b}{2} = 8$, so $4a + b = 16$ ... (2)

(2) − (1): $3a = 9$, so $a = 3$ and $b = 4$. The relationship is $y = 3x + \dfrac{4}{x}$.

**(b)** $y = 3(4) + \dfrac{4}{4} = 12 + 1 = 13$`,
    },
    {
      id: 'maths-variation-t2',
      marks: 8,
      question: String.raw`The cost $C$ of a printing job is partly constant and partly varies as the number $n$ of copies printed. 200 copies cost Le 1,500 and 500 copies cost Le 3,000.

(a) Find a formula for $C$ in terms of $n$.

(b) Find the cost of printing 1,000 copies.

(c) How many copies can be printed for Le 6,000?`,
      answer: String.raw`**(a)** $C = a + bn$.

$a + 200b = 1500$ and $a + 500b = 3000$. Subtracting, $300b = 1500$, so $b = 5$, and $a = 1500 - 1000 = 500$.

$C = 500 + 5n$

**(b)** $C = 500 + 5(1000) = 5500$. The cost is Le 5,500.

**(c)** $500 + 5n = 6000 \Rightarrow 5n = 5500 \Rightarrow n = 1100$ copies.`,
    },
  ],
  'mathematics/bearings': [
    {
      id: 'maths-bearings-t1',
      marks: 10,
      question: String.raw`A ship leaves a port $P$ and sails 30 km on a bearing of 060° to $Q$. It then sails 40 km on a bearing of 150° to $R$.

(a) Draw a sketch of the journey and find $\angle PQR$.

(b) Find $|PR|$.

(c) Find the bearing of $R$ from $P$, correct to the nearest degree.`,
      answer: String.raw`**(a)** At $Q$, the bearing of $P$ (the back bearing of 060°) is $060° + 180° = 240°$. The bearing of $R$ from $Q$ is 150°.

$\angle PQR = 240° - 150° = 90°$

**(b)** The triangle is right-angled at $Q$: $|PR| = \sqrt{30^{2} + 40^{2}} = \sqrt{2500} = 50$ km.

**(c)** $\tan \angle QPR = \dfrac{40}{30}$, so $\angle QPR = 53.13°$.

Bearing of $R$ from $P = 060° + 53.13° = 113.13° \approx 113°$.

A sketch with north lines at $P$ and $Q$ is needed to earn the method marks.`,
    },
    {
      id: 'maths-bearings-t2',
      marks: 8,
      question: String.raw`Village $B$ is 12 km from village $A$ on a bearing of 045°. Village $C$ is 9 km from $A$ on a bearing of 135°.

(a) Find $|BC|$.

(b) Find the bearing of $C$ from $B$, correct to the nearest degree.`,
      answer: String.raw`**(a)** $\angle BAC = 135° - 45° = 90°$, so by Pythagoras $|BC| = \sqrt{12^{2} + 9^{2}} = \sqrt{225} = 15$ km.

**(b)** In the right-angled triangle, $\tan \angle ABC = \dfrac{9}{12}$, so $\angle ABC = 36.87°$.

The bearing of $A$ from $B$ is the back bearing of 045°: $045° + 180° = 225°$.

$C$ lies $36.87°$ anticlockwise of the line $BA$, so the bearing of $C$ from $B$ is $225° - 36.87° = 188.13° \approx 188°$.`,
    },
  ],
  'mathematics/angles-of-elevation-and-depression': [
    {
      id: 'maths-elevation-t1',
      marks: 7,
      question: String.raw`From the top of a vertical cliff 60 m high, the angles of depression of two boats on the sea, in a straight line with the foot of the cliff and on the same side of it, are 30° and 45°. Find the distance between the boats, correct to the nearest metre.`,
      answer: String.raw`The angle of depression from the cliff top equals the angle of elevation from each boat.

Distance of the farther boat (30°): $\dfrac{60}{\tan 30°} = \dfrac{60}{0.5774} = 103.92$ m

Distance of the nearer boat (45°): $\dfrac{60}{\tan 45°} = 60$ m

Distance between the boats $= 103.92 - 60 = 43.92 \approx 44$ m

Draw the diagram first: both boats are on the same side, so the distances are subtracted, not added.`,
    },
    {
      id: 'maths-elevation-t2',
      marks: 8,
      question: String.raw`A girl whose eyes are 1.6 m above the level ground stands 25 m from the foot of a tree. The angle of elevation of the top of the tree from her eyes is 35°.

(a) Find the height of the tree, correct to one decimal place.

(b) How far must she walk towards the tree for the angle of elevation to become 50°? Give your answer correct to one decimal place.`,
      answer: String.raw`**(a)** Height above her eyes $= 25 \tan 35° = 25 \times 0.7002 = 17.505$ m.

Height of the tree $= 17.505 + 1.6 = 19.1$ m (1 d.p.)

**(b)** At 50°, her distance from the tree is $\dfrac{17.505}{\tan 50°} = \dfrac{17.505}{1.1918} = 14.69$ m.

She must walk $25 - 14.69 = 10.3$ m (1 d.p.).

Remember to add her eye height in (a), and to use the height above eye level (17.505 m), not the whole tree, in (b).`,
    },
  ],
  'mathematics/graphs-of-linear-and-quadratic-functions': [
    {
      id: 'maths-graphs-t1',
      marks: 12,
      question: String.raw`(a) Copy and complete the table of values for $y = x^{2} - 2x - 3$ for $-2 \leq x \leq 4$.

| $x$ | $-2$ | $-1$ | $0$ | $1$ | $2$ | $3$ | $4$ |
|---|---|---|---|---|---|---|---|
| $y$ | | | $-3$ | | | | |

(b) Using a scale of 2 cm to 1 unit on the $x$-axis and 2 cm to 1 unit on the $y$-axis, draw the graph.

(c) From your graph, find (i) the roots of $x^{2} - 2x - 3 = 0$; (ii) the minimum value of $y$; (iii) the values of $x$ for which $x^{2} - 2x - 3 = 2$.`,
      answer: String.raw`**(a)**

| $x$ | $-2$ | $-1$ | $0$ | $1$ | $2$ | $3$ | $4$ |
|---|---|---|---|---|---|---|---|
| $y$ | $5$ | $0$ | $-3$ | $-4$ | $-3$ | $0$ | $5$ |

For example, at $x = -2$: $(-2)^{2} - 2(-2) - 3 = 4 + 4 - 3 = 5$.

**(b)** Plot the seven points and join them with a smooth U-shaped curve (not straight lines).

**(c)** (i) The curve cuts the $x$-axis at $x = -1$ and $x = 3$.

(ii) The lowest point is $(1, -4)$, so the minimum value of $y$ is $-4$.

(iii) Draw the line $y = 2$ and read where it meets the curve: $x \approx -1.4$ and $x \approx 3.4$. (The exact values are $1 \pm \sqrt{6}$, that is $-1.45$ and $3.45$; answers read from a graph are accepted within about 0.1.)`,
    },
    {
      id: 'maths-graphs-t2',
      marks: 7,
      question: String.raw`A straight line passes through the points $(-1, 5)$ and $(3, -3)$.

(a) Find its gradient.

(b) Find its equation.

(c) Find the coordinates of the point where it crosses the $x$-axis.

(d) Does the point $(5, -7)$ lie on the line? Give a reason.`,
      answer: String.raw`**(a)** Gradient $= \dfrac{-3 - 5}{3 - (-1)} = \dfrac{-8}{4} = -2$

**(b)** $y - 5 = -2(x + 1)$, so $y = -2x + 3$.

**(c)** On the $x$-axis $y = 0$: $0 = -2x + 3$, so $x = 1.5$. The point is $(1.5, 0)$.

**(d)** When $x = 5$, $y = -2(5) + 3 = -7$. The point satisfies the equation, so it lies on the line.`,
    },
  ],
  'mathematics/construction': [
    {
      id: 'maths-construction-t1',
      marks: 8,
      question: String.raw`Using a ruler and a pair of compasses only:

(a) construct triangle $PQR$ with $|PQ| = 8$ cm, $\angle PQR = 60°$ and $|QR| = 6$ cm;

(b) measure $|PR|$.`,
      answer: String.raw`**(a)** Steps:

1. Draw a line and mark $|PQ| = 8$ cm on it.
2. Construct 60° at $Q$: with centre $Q$, draw an arc cutting $QP$; with the same radius and centre where it cuts, draw a second arc crossing the first. The line from $Q$ through the crossing point makes 60° with $QP$.
3. With centre $Q$ and radius 6 cm, mark $R$ on that line.
4. Join $PR$.

Leave all construction arcs showing: they earn the marks.

**(b)** $|PR| \approx 7.2$ cm.

(Check by the cosine rule: $|PR|^{2} = 8^{2} + 6^{2} - 2(8)(6)\cos 60° = 100 - 48 = 52$, so $|PR| = \sqrt{52} = 7.21$ cm. A measurement within about 0.1 cm is accepted.)`,
    },
    {
      id: 'maths-construction-t2',
      marks: 8,
      question: String.raw`Using a ruler and a pair of compasses only, construct triangle $ABC$ with $|AB| = 7$ cm, $\angle BAC = 45°$ and $\angle ABC = 75°$. Measure $|AC|$ and $|BC|$.`,
      answer: String.raw`Steps:

1. Draw $|AB| = 7$ cm.
2. At $A$, construct 90° (the perpendicular to $AB$ at $A$), then bisect it to get 45°.
3. At $B$, construct 60°, and construct 90° on the same side. Bisect the 30° between them, giving 15°; $60° + 15° = 75°$.
4. Produce the arms from $A$ and $B$ to meet at $C$.

$|AC| \approx 7.8$ cm and $|BC| \approx 5.7$ cm.

(Check: $\angle ACB = 180° - 45° - 75° = 60°$. By the sine rule, $|AC| = \dfrac{7 \sin 75°}{\sin 60°} = 7.81$ cm and $|BC| = \dfrac{7 \sin 45°}{\sin 60°} = 5.72$ cm.)`,
    },
  ],

  // ── Physics ────────────────────────────────────────────────────────────
  'physics/practical-physics-skills': [
    {
      id: 'phy-prc-t1',
      marks: 12,
      question: String.raw`In an experiment with a simple pendulum, a student recorded the time $t$ for 20 oscillations for four lengths $l$:

| $l$ / m | 0.40 | 0.60 | 0.80 | 1.00 |
|---|---|---|---|---|
| $t$ / s | 25.4 | 31.1 | 35.9 | 40.1 |

(a) Calculate the period $T$ and $T^{2}$ for each length.

(b) Plot a graph of $T^{2}$ against $l$ and find its gradient.

(c) Given that $T = 2\pi\sqrt{\dfrac{l}{g}}$, use the gradient to find $g$.

(d) State two precautions taken to ensure accurate results.`,
      answer: String.raw`**(a)** $T = \dfrac{t}{20}$:

| $l$ / m | 0.40 | 0.60 | 0.80 | 1.00 |
|---|---|---|---|---|
| $T$ / s | 1.270 | 1.555 | 1.795 | 2.005 |
| $T^{2}$ / s² | 1.613 | 2.418 | 3.222 | 4.020 |

**(b)** The points lie on a straight line through the origin. Using two points far apart on the line, gradient $= \dfrac{4.020 - 1.613}{1.00 - 0.40} = \dfrac{2.407}{0.60} \approx 4.01$ s² m⁻¹.

**(c)** Squaring, $T^{2} = \dfrac{4\pi^{2}}{g}\,l$, so the gradient is $\dfrac{4\pi^{2}}{g}$.

$g = \dfrac{4\pi^{2}}{4.01} = \dfrac{39.48}{4.01} \approx 9.8$ m s⁻²

**(d)** Any two of: the pendulum was given small swings (less than about 10°); timing started and stopped as the bob passed its lowest point; 20 oscillations were timed, not one; the length was measured to the centre of the bob; the string was held firmly at the top (between two halves of a cork); readings were repeated and averaged.

Precautions must be specific. "I took the readings carefully" earns no mark.`,
    },
    {
      id: 'phy-prc-t2',
      marks: 8,
      question: String.raw`(a) Explain the difference between a random error and a systematic error, giving one example of each.

(b) State how each type of error can be reduced.

(c) Why should the column headings of a table of results include units?`,
      answer: String.raw`**(a)** A **random error** makes readings scatter unpredictably above and below the true value. Example: a reaction-time error when starting and stopping a stopwatch.

A **systematic error** shifts every reading the same way by the same amount. Example: a zero error on a micrometer screw gauge or a metre rule with a worn end.

**(b)** Random errors are reduced by repeating readings and taking the mean (and, for timing, by timing many oscillations). Systematic errors are not reduced by averaging; they are removed by finding the error (for example, the zero reading) and correcting every reading, or by using a different instrument.

**(c)** The unit tells the reader what the numbers mean, so the entries in the table can be plain numbers. The convention is quantity / unit, for example $l$ / cm.`,
    },
  ],
  'physics/projectile-motion': [
    {
      id: 'phy-proj-t1',
      marks: 10,
      question: String.raw`A ball is kicked from level ground with a velocity of 30 m s⁻¹ at 30° to the horizontal. Neglecting air resistance and taking $g = 10$ m s⁻², calculate:

(a) the time taken to reach the maximum height;

(b) the maximum height;

(c) the time of flight;

(d) the horizontal range.`,
      answer: String.raw`Vertical component $u\sin\theta = 30 \sin 30° = 15$ m s⁻¹; horizontal component $u\cos\theta = 30 \cos 30° = 25.98$ m s⁻¹.

**(a)** At the top the vertical velocity is zero: $0 = 15 - 10t$, so $t = 1.5$ s.

**(b)** $H = \dfrac{(u\sin\theta)^{2}}{2g} = \dfrac{15^{2}}{20} = 11.25$ m

**(c)** Time of flight $= 2 \times 1.5 = 3$ s.

**(d)** Range $=$ horizontal velocity × time of flight $= 25.98 \times 3 = 77.9$ m.

(Check with $R = \dfrac{u^{2}\sin 2\theta}{g} = \dfrac{900 \times \sin 60°}{10} = 77.9$ m.)`,
    },
    {
      id: 'phy-proj-t2',
      marks: 10,
      question: String.raw`(a) Explain why the horizontal component of the velocity of a projectile stays constant during its flight (neglect air resistance).

(b) A stone is thrown horizontally at 20 m s⁻¹ from the top of a cliff 45 m high. Taking $g = 10$ m s⁻², find:
(i) the time it takes to reach the ground;
(ii) how far from the foot of the cliff it lands;
(iii) its speed just before it hits the ground.`,
      answer: String.raw`**(a)** The only force on the projectile is its weight, which acts vertically downwards. There is no horizontal force, so there is no horizontal acceleration, and the horizontal velocity does not change.

**(b)** (i) Vertically it starts from rest: $45 = \tfrac{1}{2}(10)t^{2}$, so $t^{2} = 9$ and $t = 3$ s.

(ii) Horizontal distance $= 20 \times 3 = 60$ m.

(iii) Vertical velocity on landing $= gt = 10 \times 3 = 30$ m s⁻¹. The horizontal velocity is still 20 m s⁻¹.

Speed $= \sqrt{20^{2} + 30^{2}} = \sqrt{1300} = 36.1$ m s⁻¹, at $\tan^{-1}\dfrac{30}{20} = 56.3°$ below the horizontal.`,
    },
  ],
  'physics/moments-and-turning-effects': [
    {
      id: 'phy-mom-t1',
      marks: 7,
      question: String.raw`(a) State the principle of moments.

(b) A uniform metre rule balances horizontally on a knife edge at the 40 cm mark when a mass of 25 g hangs from the 10 cm mark. Find the mass of the metre rule.`,
      answer: String.raw`**(a)** When a body is in equilibrium, the sum of the clockwise moments about any point equals the sum of the anticlockwise moments about the same point.

**(b)** The rule is uniform, so its weight acts at its centre, the 50 cm mark: 10 cm from the knife edge.

The 25 g mass is $40 - 10 = 30$ cm from the knife edge, on the other side.

Taking moments about the knife edge: $25 \times 30 = m \times 10$, so $m = 75$ g.`,
    },
    {
      id: 'phy-mom-t2',
      marks: 10,
      question: String.raw`(a) What is a couple? Write down an expression for the moment of a couple.

(b) A uniform beam 5 m long and of weight 300 N rests horizontally on two supports, $A$ and $B$. $A$ is 0.5 m from the left end and $B$ is 0.5 m from the right end. A load of 500 N is placed 2 m from the left end. Calculate the reactions at $A$ and $B$.`,
      answer: String.raw`**(a)** A couple is two equal and opposite parallel forces whose lines of action do not coincide. It produces turning without moving the body along.

Moment of a couple $=$ one of the forces × the perpendicular distance between them.

**(b)** Measured from the left end: $A$ at 0.5 m, the load at 2.0 m, the weight at 2.5 m (the centre), $B$ at 4.5 m.

Moments about $A$ (clockwise = anticlockwise):

$500 \times 1.5 + 300 \times 2.0 = R_{B} \times 4.0$

$750 + 600 = 4R_{B}$, so $R_{B} = 337.5$ N.

Upward forces = downward forces: $R_{A} + R_{B} = 800$, so $R_{A} = 462.5$ N.

$R_{A}$ is larger because the load is nearer to $A$.`,
    },
  ],
  'physics/equilibrium-of-forces': [
    {
      id: 'phy-equi-t1',
      marks: 7,
      question: String.raw`(a) State the two conditions for a rigid body to be in equilibrium under a set of coplanar forces.

(b) A picture of weight 50 N hangs from a nail by a string. Each half of the string makes an angle of 60° with the horizontal. Find the tension in the string.`,
      answer: String.raw`**(a)** (i) The resultant force is zero (the forces in any direction balance the forces in the opposite direction). (ii) The sum of the moments about any point is zero (clockwise moments equal anticlockwise moments).

**(b)** Resolving vertically, each half of the string has an upward component $T \sin 60°$:

$2T \sin 60° = 50$

$T = \dfrac{50}{2 \times 0.866} = 28.9$ N

The horizontal components, $T\cos 60°$ each way, cancel.`,
    },
    {
      id: 'phy-equi-t2',
      marks: 9,
      question: String.raw`A box of mass 20 kg rests on a rough plane inclined at 30° to the horizontal and is just on the point of sliding down. Take $g = 10$ m s⁻².

(a) Name the three forces acting on the box and show them on a sketch.

(b) Calculate the normal reaction and the frictional force.

(c) Calculate the coefficient of static friction between the box and the plane.`,
      answer: String.raw`**(a)** Its weight, $W = mg = 200$ N, vertically downwards; the normal reaction $R$, at right angles to the plane; and friction $F$, up the plane (opposing the tendency to slide down).

**(b)** Resolving at right angles to the plane: $R = 200\cos 30° = 173.2$ N.

Resolving along the plane: $F = 200\sin 30° = 100$ N.

**(c)** On the point of sliding, $F = \mu R$:

$\mu = \dfrac{100}{173.2} = 0.58$ (this equals $\tan 30°$).`,
    },
  ],
  'physics/motion-under-gravity': [
    {
      id: 'phy-grav-t1',
      marks: 9,
      question: String.raw`A stone is thrown vertically upwards at 20 m s⁻¹ from the top of a building 25 m high. Taking $g = 10$ m s⁻² and neglecting air resistance, find:

(a) the maximum height of the stone above the ground;

(b) the time it takes to reach the ground;

(c) its speed just before it hits the ground.`,
      answer: String.raw`Take upwards as positive.

**(a)** Height above the roof: $0 = 20^{2} - 2(10)h$, so $h = 20$ m. Above the ground: $25 + 20 = 45$ m.

**(b)** The ground is 25 m below the start: $-25 = 20t - 5t^{2}$.

$5t^{2} - 20t - 25 = 0 \Rightarrow t^{2} - 4t - 5 = 0 \Rightarrow (t - 5)(t + 1) = 0$

$t = 5$ s (the negative root has no meaning here).

**(c)** $v = 20 - 10 \times 5 = -30$ m s⁻¹: a speed of 30 m s⁻¹ downwards.

(Check: $v^{2} = 20^{2} + 2(10)(25) = 900$, so $v = 30$ m s⁻¹.)`,
    },
    {
      id: 'phy-grav-t2',
      marks: 7,
      question: String.raw`(a) What is meant by the acceleration due to gravity?

(b) Explain why a feather falls more slowly than a stone in air, but at the same rate in a vacuum.

(c) A ball dropped from rest falls 1.8 m in 0.6 s. Calculate the acceleration due to gravity from these results.`,
      answer: String.raw`**(a)** It is the acceleration of a body falling freely under its own weight alone, about 10 m s⁻² (more precisely 9.8 m s⁻²) near the Earth's surface.

**(b)** In air, the feather's large surface and small weight mean air resistance soon balances its weight, so it reaches a small terminal velocity. Air resistance has little effect on the stone. In a vacuum there is no air resistance, so both fall with the same acceleration, $g$.

**(c)** Starting from rest, $h = \tfrac{1}{2}gt^{2}$, so $g = \dfrac{2h}{t^{2}} = \dfrac{2 \times 1.8}{0.6^{2}} = \dfrac{3.6}{0.36} = 10$ m s⁻².`,
    },
  ],
  'physics/lenses-and-image-formation': [
    {
      id: 'phy-lns-t1',
      marks: 8,
      question: String.raw`An object 2 cm tall is placed 15 cm in front of a converging lens of focal length 10 cm.

(a) Calculate the image distance.

(b) Calculate the magnification and the height of the image.

(c) State three characteristics of the image.`,
      answer: String.raw`**(a)** Using $\dfrac{1}{f} = \dfrac{1}{u} + \dfrac{1}{v}$ (real is positive):

$\dfrac{1}{v} = \dfrac{1}{10} - \dfrac{1}{15} = \dfrac{3 - 2}{30} = \dfrac{1}{30}$, so $v = 30$ cm.

**(b)** Magnification $= \dfrac{v}{u} = \dfrac{30}{15} = 2$. Image height $= 2 \times 2 = 4$ cm.

**(c)** The image is real (formed on the far side of the lens, positive $v$), inverted, and magnified (twice the size of the object).`,
    },
    {
      id: 'phy-lns-t2',
      marks: 9,
      question: String.raw`(a) Define (i) the principal focus of a converging lens; (ii) the power of a lens.

(b) An object is placed 8 cm from a converging lens of focal length 12 cm. Find the position and magnification of the image, and describe it.

(c) Calculate the power of the lens.`,
      answer: String.raw`**(a)** (i) The point on the principal axis to which rays close and parallel to the axis converge after passing through the lens. (ii) The reciprocal of the focal length in metres; its unit is the dioptre (D).

**(b)** $\dfrac{1}{v} = \dfrac{1}{12} - \dfrac{1}{8} = \dfrac{2 - 3}{24} = -\dfrac{1}{24}$, so $v = -24$ cm.

The minus sign means the image is virtual, 24 cm from the lens on the same side as the object.

Magnification $= \dfrac{24}{8} = 3$. The image is virtual, upright and three times the size of the object: the lens is acting as a magnifying glass.

**(c)** $P = \dfrac{1}{f} = \dfrac{1}{0.12} = +8.3$ D.`,
    },
  ],
  'physics/states-of-matter-and-kinetic-theory': [
    {
      id: 'phy-kin-t1',
      marks: 8,
      question: String.raw`(a) State three assumptions of the kinetic theory of gases.

(b) Use the kinetic theory to explain:
(i) how a gas exerts pressure on the walls of its container;
(ii) why the pressure of a gas in a closed container rises when it is heated.`,
      answer: String.raw`**(a)** Any three of: a gas is made of a very large number of tiny molecules; the molecules move randomly and in straight lines between collisions; collisions between molecules, and with the walls, are perfectly elastic; the volume of the molecules is negligible compared with the volume of the container; there are no forces between molecules except during collisions; the time of a collision is negligible compared with the time between collisions.

**(b)** (i) The molecules keep hitting the walls and bouncing back. Each collision changes a molecule's momentum, so it exerts a force on the wall. The total force of all the collisions on each unit area is the pressure.

(ii) Heating raises the average kinetic energy of the molecules, so they move faster. They hit the walls more often and with greater force, so the pressure rises (the volume being fixed).`,
    },
    {
      id: 'phy-kin-t2',
      marks: 9,
      question: String.raw`(a) State four differences between evaporation and boiling.

(b) Explain why evaporation causes cooling.

(c) Explain why wet clothes dry faster on a windy day.`,
      answer: String.raw`**(a)**

| Evaporation | Boiling |
|---|---|
| Takes place at any temperature | Takes place at a fixed temperature (the boiling point) for a given pressure |
| Takes place only at the surface | Takes place throughout the liquid |
| Is slow and quiet | Is fast, with bubbles formed in the liquid |
| Causes cooling of the liquid | The temperature stays constant while it boils |

**(b)** The molecules that escape are the fastest, most energetic ones near the surface. The molecules left behind have a lower average kinetic energy, so the temperature of the liquid falls.

**(c)** Wind carries away the water vapour just above the clothes. The air next to them stays dry, so fewer escaping molecules return to the liquid and evaporation is faster.`,
    },
  ],
  'physics/simple-machines': [
    {
      id: 'phy-mach-t1',
      marks: 9,
      question: String.raw`A block and tackle with five pulleys raises a load of 1,000 N with an effort of 250 N.

(a) State the velocity ratio of the system.

(b) Calculate its mechanical advantage and efficiency.

(c) If the effort moves through 10 m, how far does the load rise, and how much energy is wasted?`,
      answer: String.raw`**(a)** For a block and tackle, the velocity ratio equals the number of pulleys (the number of strands supporting the lower block): $VR = 5$.

**(b)** $MA = \dfrac{\text{load}}{\text{effort}} = \dfrac{1000}{250} = 4$

Efficiency $= \dfrac{MA}{VR} \times 100\% = \dfrac{4}{5} \times 100\% = 80\%$

**(c)** Load distance $= \dfrac{10}{VR} = 2$ m.

Work done by the effort $= 250 \times 10 = 2500$ J. Useful work on the load $= 1000 \times 2 = 2000$ J.

Energy wasted $= 2500 - 2000 = 500$ J, mainly against friction and in lifting the lower block.`,
    },
    {
      id: 'phy-mach-t2',
      marks: 9,
      question: String.raw`(a) Define (i) mechanical advantage; (ii) velocity ratio; (iii) efficiency of a machine.

(b) Give two reasons why the efficiency of a practical machine is always less than 100%.

(c) A plank 6 m long is used to push a load of 600 N onto a platform 1.5 m high with a force of 200 N parallel to the plank. Calculate the velocity ratio, mechanical advantage and efficiency.`,
      answer: String.raw`**(a)** (i) $MA = \dfrac{\text{load}}{\text{effort}}$. (ii) $VR = \dfrac{\text{distance moved by the effort}}{\text{distance moved by the load}}$. (iii) Efficiency $= \dfrac{\text{work output}}{\text{work input}} \times 100\%$.

**(b)** Some of the work done by the effort is used to overcome friction between moving parts, and some is used to lift parts of the machine itself (such as the lower pulley block), so the useful work output is less than the work input.

**(c)** $VR = \dfrac{6}{1.5} = 4$; $MA = \dfrac{600}{200} = 3$; efficiency $= \dfrac{3}{4} \times 100\% = 75\%$.`,
    },
  ],
  'physics/alternating-current-and-transformers': [
    {
      id: 'phy-ac-t1',
      marks: 9,
      question: String.raw`A transformer has 1,200 turns on its primary coil, which is connected to a 240 V a.c. supply. Its secondary coil lights a 12 V, 36 W lamp at its normal brightness.

(a) How many turns are on the secondary coil?

(b) What is the current in the lamp?

(c) Find the current in the primary coil if the transformer is (i) ideal; (ii) 90% efficient.`,
      answer: String.raw`**(a)** $\dfrac{N_{s}}{N_{p}} = \dfrac{V_{s}}{V_{p}}$, so $N_{s} = 1200 \times \dfrac{12}{240} = 60$ turns.

**(b)** $I = \dfrac{P}{V} = \dfrac{36}{12} = 3$ A.

**(c)** (i) Ideal: power in = power out, so $240 \times I_{p} = 36$ and $I_{p} = 0.15$ A.

(ii) 90% efficient: power in $= \dfrac{36}{0.9} = 40$ W, so $I_{p} = \dfrac{40}{240} = 0.17$ A.`,
    },
    {
      id: 'phy-ac-t2',
      marks: 10,
      question: String.raw`(a) Explain what is meant by the r.m.s. value of an alternating current.

(b) A heater of resistance 60 Ω is connected to a 240 V r.m.s. supply. Calculate the r.m.s. current, the peak current and the average power.

(c) State two ways in which energy is lost in a transformer and how each loss is reduced.`,
      answer: String.raw`**(a)** The r.m.s. value of an alternating current is the value of the steady direct current that would produce heat at the same rate in the same resistor.

**(b)** $I_{\text{rms}} = \dfrac{240}{60} = 4$ A. Peak current $I_{0} = \sqrt{2} \times 4 = 5.66$ A. Average power $= I_{\text{rms}}V_{\text{rms}} = 4 \times 240 = 960$ W.

**(c)** Any two of:
- Eddy currents in the core: reduced by laminating the core (thin insulated sheets).
- Heating of the copper coils ($I^{2}R$ loss): reduced by using thick copper wire of low resistance.
- Hysteresis (repeated magnetising of the core): reduced by using a core of soft iron.
- Flux leakage: reduced by winding the secondary coil over the primary on a well-designed core.`,
    },
  ],
  'physics/reflection-of-light': [
    {
      id: 'phy-rfl-t1',
      marks: 8,
      question: String.raw`An object 3 cm tall is placed 12 cm in front of a concave mirror of focal length 8 cm.

(a) Calculate the position of the image.

(b) Calculate the magnification and the height of the image.

(c) Describe the image.`,
      answer: String.raw`**(a)** Using $\dfrac{1}{f} = \dfrac{1}{u} + \dfrac{1}{v}$ (real is positive):

$\dfrac{1}{v} = \dfrac{1}{8} - \dfrac{1}{12} = \dfrac{3 - 2}{24} = \dfrac{1}{24}$, so $v = 24$ cm in front of the mirror.

**(b)** Magnification $= \dfrac{v}{u} = \dfrac{24}{12} = 2$. Image height $= 2 \times 3 = 6$ cm.

**(c)** Real (in front of the mirror, so it can be caught on a screen), inverted and magnified (twice the size of the object).`,
    },
    {
      id: 'phy-rfl-t2',
      marks: 8,
      question: String.raw`(a) State the two laws of reflection.

(b) Two plane mirrors are inclined at 72° to each other. How many images of an object placed between them are seen?

(c) A man 1.8 m tall stands in front of a vertical plane mirror. What is the shortest mirror in which he can see his whole height? Explain your answer.`,
      answer: String.raw`**(a)** (i) The incident ray, the reflected ray and the normal at the point of incidence all lie in the same plane. (ii) The angle of incidence equals the angle of reflection.

**(b)** Number of images $= \dfrac{360°}{\theta} - 1 = \dfrac{360}{72} - 1 = 4$.

**(c)** 0.9 m, half his height. Light from his feet reaches his eyes after reflecting from a point on the mirror halfway between his eye level and his feet, and light from the top of his head reflects from a point halfway between his eyes and the top of his head. The mirror must reach between these two points, which are half his height apart, whatever his distance from the mirror.`,
    },
  ],
}

/** The theory questions for a topic's questions page (an empty list for most topics). */
export function theoryQuestions(subjectSlug: string, topicSlug: string): TheoryQuestion[] {
  return THEORY_QUESTIONS[`${subjectSlug}/${topicSlug}`] ?? []
}
