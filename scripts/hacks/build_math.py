from common import H

M = "math"

# ---------------- DESMOS ----------------
H("h-desmos-systems", "Desmos: click the intersection", M, ["systems_linear"],
  "A system of two equations and a question asking for x, y, or the solution (x, y).",
  "Type each equation into its own Desmos line exactly as written (no need to solve for y).\nClick the point where the graphs cross, and Desmos shows its coordinates.\nRead off the value the question asks for.",
  "y = 3x − 4 and 2x + y = 11. If (x, y) is the solution to the system, what is x?",
  "Type both equations into Desmos and click where they cross: (3, 5), so x = 3. Check by algebra: 2x + 3x − 4 = 11 gives 5x = 15, so x = 3.",
  ["1", "3", "5", "7"], "~60s", "gold")

H("h-desmos-count-solutions", "Count crossings for # solutions", M, ["systems_linear", "nonlinear_equations"],
  "The question asks how many solutions a system or equation has.",
  "Graph both sides (or both equations) in Desmos.\nCount the intersection points. Zoom in at any spot where the graphs almost touch.\nParallel lines mean 0 solutions and lines on top of each other mean infinitely many.",
  "How many real solutions does the system y = x² − 4x + 3 and y = −2x + 2 have?",
  "Graphed, the line just touches the parabola at (1, 0), so there is exactly one solution. Check: x² − 4x + 3 = −2x + 2 gives x² − 2x + 1 = 0, which is (x − 1)² = 0, a double root.",
  ["Zero", "Exactly one", "Exactly two", "Infinitely many"], "~60s", "gold")

H("h-desmos-slider", "Slide k until it works", M, ["nonlinear_equations", "systems_linear"],
  "An equation has an unknown constant (k, a, c) and a condition like 'exactly one solution' or 'passes through (2, 5)'.",
  "Type the equation with the letter in it, and Desmos offers a slider. Click 'add slider'.\nDrag the slider (or type values) until the graph meets the condition.\nSet the slider's step to 1 or 0.5 so you can hit exact values, then check against the choices.",
  "In x² + kx + 16 = 0, k is a positive constant, and the equation has exactly one real solution. What is the value of k?",
  "Graph y = x² + kx + 16 with a k slider. At k = 8 the vertex just touches the x-axis. Check: the discriminant k² − 64 = 0 gives k = 8.",
  None, "~60s", "gold")

H("h-desmos-vertex", "Click the vertex", M, ["nonlinear_functions"],
  "The question asks for the minimum or maximum value of a quadratic, or the vertex (h, k).",
  "Graph y = the function.\nClick the turning point, and Desmos labels its coordinates.\nThe max/min VALUE is the y-coordinate. 'Where it happens' is the x-coordinate.",
  "f(x) = 2x² − 12x + 7. What is the minimum value of f?",
  "Clicking the vertex gives (3, −11), so the minimum value is −11. Check: x = −b/(2a) = 12/4 = 3, and f(3) = 18 − 36 + 7 = −11.",
  ["−11", "3", "7", "−3"], "~45s", "gold")

H("h-desmos-roots", "Zeros = x-intercepts", M, ["nonlinear_equations"],
  "The question asks you to solve a quadratic, polynomial, or other equation set equal to 0.",
  "Graph y = the expression (or both sides of the equation as separate lines).\nClick the x-intercepts (or the intersections).\nIf an answer looks like a decimal, compare it with the decimal values of the choices (e.g. −4/3 ≈ −1.333).",
  "What is the positive solution to 3x² − 5x − 12 = 0?",
  "The graph crosses the x-axis at x = −1.333 and x = 3, so the positive solution is 3. Check: (3x + 4)(x − 3) = 0.",
  None, "~45s", "silver")

H("h-desmos-regression", "Table + ~ = best fit", M, ["two_var_data", "nonlinear_functions"],
  "You're given a data table and asked for the best-fit line or curve, or to make a prediction from it.",
  "Add a table in Desmos (+ → table) and enter the x₁ and y₁ values.\nOn a new line, type y₁ ~ m x₁ + b for linear, or y₁ ~ a·b^x₁ for exponential.\nRead m, b (or a, b) and r², then plug in to make a prediction.",
  "Data: (1, 3.1), (2, 5.0), (3, 6.9), (4, 9.0). Which equation best models the data?",
  "y₁ ~ m x₁ + b gives m = 1.96 and b = 1.1, so the answer is y = 1.96x + 1.1. Check: the means are (2.5, 6), and 1.96(2.5) + 1.1 = 6.",
  ["y = 1.96x + 1.1", "y = 1.1x + 1.96", "y = 2.5x + 0.5", "y = 1.96x − 1.1"], "~60s", "gold")

H("h-desmos-equivalent", "Graph both: overlap = equal", M, ["equivalent_expressions"],
  "The question asks 'Which expression is equivalent to...?' with algebraic choices.",
  "Graph y = the original expression.\nGraph each choice on its own line.\nThe choice whose graph sits exactly on top of the original is the answer.",
  "Which expression is equivalent to (x + 3)² − (x − 3)²?",
  "Graph the original and you get a line through the origin with slope 12, which matches y = 12x exactly. Algebra: (x² + 6x + 9) − (x² − 6x + 9) = 12x.",
  ["12x", "18", "2x² + 18", "6x"], "~45s", "gold")

H("h-desmos-function-eval", "Define f, then type f(4)", M, ["nonlinear_functions", "linear_functions"],
  "Function notation with composition or a shift: f(g(x)), f(x − 1), or g(x) = 2f(x) + 3.",
  "Type f(x) = ... on one line.\nType the expression you need, e.g. f(4 − 1) or f(g(2)), and Desmos evaluates it.\nThis avoids sign mistakes when you substitute by hand.",
  "f(x) = 3x² − 2x and g(x) = f(x − 1). What is g(4)?",
  "g(4) = f(3) = 3(9) − 6 = 21. In Desmos, define f and type f(4 − 1), which returns 21.",
  None, "~30s", "silver")

H("h-desmos-stats", "mean() median() stdev()", M, ["one_var_data"],
  "A list of numbers and a question about the mean, median, range, or standard deviation.",
  "Type L = [list of values] into Desmos.\nUse mean(L), median(L), stdev(L) (sample) or stdevp(L) (population), and max(L) − min(L).\nFor a frequency table, write each value as many times as it appears, or use the total/count method.",
  "Data: 12, 15, 15, 18, 20, 22, 45. What is the mean minus the median?",
  "mean(L) = 147/7 = 21 and median(L) = 18, so the difference is 3. The outlier 45 pulls the mean above the median.",
  None, "~40s", "silver")

H("h-desmos-inequality-shade", "Shade it, test the dot", M, ["linear_inequalities"],
  "A system of inequalities and the question 'Which point is a solution?'",
  "Type each inequality into Desmos, and it shades each region.\nThe solution is where the shadings overlap.\nType each choice point, e.g. (2, 1), and see which lands in the overlap. Dashed lines (< or >) are not included.",
  "Which point (x, y) is a solution to the system y < 2x − 1 and y > −x + 2?",
  "The overlap is to the right of x = 1. (2, 1) checks out: 1 < 3 ✓ and 1 > 0 ✓. The other points fail: (0, 0) gives 0 < −1 ✗, (1, 3) gives 3 < 1 ✗, and (−1, 0) gives 0 < −3 ✗.",
  ["(0, 0)", "(2, 1)", "(1, 3)", "(−1, 0)"], "~40s", "silver")

# ---------------- SYSTEMS (extra) ----------------
H("h-no-solution-same-slope", "No solution = same slope", M, ["systems_linear"],
  "A linear system has a constant, and the question says the system has 'no solution'.",
  "No solution means parallel lines: same slope, different intercepts.\nIn standard form, the x and y coefficients are in the same ratio: a/d = b/e.\nSolve that ratio for the constant, then check that the constants are NOT in the same ratio.",
  "In the system ax + 3y = 7 and 6x + 9y = 12, a is a constant. If the system has no solution, what is a?",
  "The coefficients must be in proportion: a/6 = 3/9, so a = 2. Check: 2x + 3y = 7 and 2x + 3y = 4 (after dividing by 3) have different constants, so the lines are parallel. a = 2.",
  ["2", "3", "6", "18"], "~45s", "gold")

H("h-infinite-solutions-scale", "Infinite = same line scaled", M, ["systems_linear", "linear_eq_one_var"],
  "The phrase 'infinitely many solutions' appears with a constant to find.",
  "Find the multiplier that turns one equation into the other (compare a coefficient you know).\nApply that multiplier to every term, including the constant.\nFor one-variable equations, the x-coefficients must match AND the constants must match.",
  "The system 3x − 4y = 10 and kx − 12y = 30 has infinitely many solutions. What is k?",
  "−4 becomes −12, so the multiplier is 3. Then 3·3 = k gives k = 9, and the constant 10·3 = 30 checks out. k = 9.",
  None, "~40s", "silver")

H("h-target-combination", "Add or subtract to the target", M, ["systems_linear"],
  "The question asks for x + y, x − y, or 2x + 2y, not x and y separately.",
  "Don't solve for each variable.\nAdd or subtract the equations and look for a multiple of the target expression.\nDivide to get the target.",
  "3x + 2y = 17 and x + 2y = 7. What is the value of x + y?",
  "Adding the equations gives 4x + 4y = 24, so x + y = 6. Check: x = 5 and y = 1.",
  None, "~45s", "silver")

H("h-price-gap-trick", "All-cheap, then price gap", M, ["systems_linear"],
  "A word problem with two item types, a total count, and a total cost (tickets, coins, animal legs).",
  "Pretend every item is the cheaper type and compute that total.\nThe leftover amount ÷ the price difference = the number of expensive items.\nOr set up a + c = total and price·a + price·c = cost and click the intersection in Desmos.",
  "A theater sold 50 tickets for $475. Adult tickets cost $12 and child tickets cost $7. How many adult tickets were sold?",
  "If all 50 were child tickets, they'd bring in $350. The extra $125 ÷ ($12 − $7) = 25, so 25 adult tickets were sold. Check: 25·12 + 25·7 = 300 + 175 = 475.",
  ["15", "20", "25", "30"], "~45s", "silver")

# ---------------- LINEAR (one var, two var, functions, inequalities) ----------------
H("h-one-var-no-or-infinite", "Match x terms, then constants", M, ["linear_eq_one_var"],
  "A one-variable equation with a constant asks for 'no solution' or 'infinitely many solutions'.",
  "Simplify each side to the form ax + b.\nSame x-coefficient and different constants means no solution.\nSame x-coefficient and same constant means infinitely many solutions.",
  "In 4(x − 2) + kx = 7x − 8, k is a constant. If the equation has infinitely many solutions, what is k?",
  "The left side is (4 + k)x − 8 and the right side is 7x − 8. The constants already match (−8 = −8), so 4 + k = 7 gives k = 3.",
  None, "~40s", "silver")

H("h-solve-for-the-ask", "Solve for what's asked", M, ["linear_eq_one_var", "equivalent_expressions"],
  "The question asks for an expression like 2x + 3 or 6a, not for x itself.",
  "Read the last line of the question first.\nLook for a shortcut: the target is often a multiple or fraction of what you're given.\nScale the given equation instead of solving for x.",
  "If 4x + 6 = 18, what is the value of 2x + 3?",
  "2x + 3 is half of 4x + 6, so it's 18/2 = 9. The trap is giving x = 3.",
  ["3", "6", "9", "12"], "~30s", "silver")

H("h-cover-up-intercepts", "Cover-up for intercepts", M, ["linear_eq_two_var"],
  "A line in standard form Ax + By = C and a question about its intercepts or the triangle it forms with the axes.",
  "Cover y (set it to 0): x-intercept = C/A.\nCover x: y-intercept = C/B.\nFor the triangle with the axes, area = ½ · |x-intercept| · |y-intercept|.",
  "The graph of 4x + 5y = 40 and the two coordinate axes form a triangle. What is the area of the triangle?",
  "The x-intercept is 40/4 = 10 and the y-intercept is 40/5 = 8. Area = ½ · 10 · 8 = 40.",
  None, "~40s", "silver")

H("h-standard-form-slope", "Slope = −A/B instantly", M, ["linear_eq_two_var", "lines_angles_triangles"],
  "A line is given as Ax + By = C, and the question asks for its slope or a parallel or perpendicular line.",
  "Slope = −A/B, with no need to rearrange.\nParallel lines have the same slope. Perpendicular lines have the negative reciprocal.\nTwo lines with the same A:B ratio are parallel.",
  "What is the slope of a line perpendicular to 6x − 3y = 9?",
  "The given slope is −6/(−3) = 2, so the perpendicular slope is −1/2.",
  ["2", "−2", "1/2", "−1/2"], "~30s", "bronze")

H("h-slope-is-rate", "Slope = per-unit rate", M, ["linear_functions"],
  "A linear model in context, with the question 'What does the number 85 represent?'",
  "The number multiplied by the variable is the rate (per hour, per item, per year).\nThe stand-alone number is the starting value (when the variable = 0).\nName the units: dollars per hour, and so on.",
  "A plumber's total charge is C = 85h + 60 dollars for h hours of work. What does 85 represent?",
  "85 is multiplied by h, so it's the cost per hour of work. The 60 is the flat fee.",
  ["A flat fee charged for every job", "The cost per hour of work", "The total cost of a one-hour job", "The number of hours worked"], "~25s", "silver")

H("h-two-points-rate", "Two outputs give the rate", M, ["linear_functions"],
  "A linear function is given by two values, like f(2) = 7 and f(6) = 19, or by a table.",
  "Slope = change in output ÷ change in input.\nStep from a known point to the new input: f(new) = f(known) + slope·(Δx).\nNo need to write the whole equation.",
  "f is a linear function with f(2) = 7 and f(6) = 19. What is f(10)?",
  "Slope = (19 − 7)/(6 − 2) = 3. Then f(10) = 19 + 3·4 = 31.",
  None, "~40s", "silver")

H("h-inequality-round-right", "At most → round down", M, ["linear_inequalities"],
  "A word problem with a limit ('at most', 'no more than', 'at least') asks for the maximum or minimum whole number.",
  "Translate: at most is ≤, at least is ≥, more than is >.\nSolve the inequality.\nRound in the direction that keeps it true: down for a max, up for a min.",
  "A van can carry at most 1,200 pounds. The driver weighs 180 pounds and each box weighs 45 pounds. What is the maximum number of boxes the van can carry with the driver?",
  "180 + 45b ≤ 1200 gives 45b ≤ 1020, so b ≤ 22.67. Rounding down gives a maximum of 22 boxes.",
  None, "~30s", "silver")

# ---------------- EQUIVALENT EXPRESSIONS ----------------
H("h-pick-numbers", "Plug in x = 2", M, ["equivalent_expressions", "nonlinear_functions"],
  "Algebraic expressions in the choices and an 'equivalent' or 'in terms of' question.",
  "Pick an easy value that isn't special (x = 2 or 3, not 0 or 1).\nWork out the original expression and write down the number.\nWork out each choice. The one that matches is the answer (if two match, try another number).",
  "Which expression is equivalent to (x² − 9)/(x + 3), for x ≠ −3?",
  "With x = 2 the original is (4 − 9)/5 = −1. Then x − 3 = −1 ✓, x + 3 = 5, x − 9 = −7, and x² − 3 = 1, so the answer is x − 3. It's also a difference of squares: (x − 3)(x + 3)/(x + 3).",
  ["x − 3", "x + 3", "x − 9", "x² − 3"], "~45s", "gold")

H("h-fractional-exponent", "Power over root", M, ["equivalent_expressions"],
  "Choices mix radicals and fractional exponents (x^(5/3), ∛(x⁵), and so on).",
  "x^(m/n) = ⁿ√(xᵐ): the numerator is the power and the denominator is the root.\nMultiply → add exponents. Divide → subtract. Power of a power → multiply.\nCan't decide? Plug in x = 8 or 4 and compare decimals.",
  "For x > 0, which expression is equivalent to x^(5/3)?",
  "The power is 5 and the root is 3, so x^(5/3) = ∛(x⁵). (√x)⁵ is x^(5/2), and ⁵√(x³) is x^(3/5).",
  ["∛(x⁵)", "(√x)⁵", "x⁵/3", "⁵√(x³)"], "~25s", "silver")

# ---------------- NONLINEAR EQUATIONS ----------------
H("h-discriminant-count", "b² − 4ac counts roots", M, ["nonlinear_equations"],
  "The question asks 'How many real solutions?' or for k values that give one, two, or no solutions to a quadratic.",
  "Put the equation in the form ax² + bx + c = 0.\nCompute D = b² − 4ac.\nD > 0 means 2 real solutions, D = 0 means 1, and D < 0 means 0.",
  "How many real solutions does 2x² − 4x + 5 = 0 have?",
  "D = 16 − 40 = −24, which is less than 0, so there are no real solutions.",
  ["0", "1", "2", "Infinitely many"], "~30s", "silver")

H("h-sum-product-roots", "Sum = −b/a, product = c/a", M, ["nonlinear_equations"],
  "The question asks for the sum or product of the solutions, not the solutions themselves.",
  "Write the equation in the form ax² + bx + c = 0.\nThe sum of the roots is −b/a and the product is c/a.\nYou don't need to solve or graph.",
  "The solutions to 3x² − 12x + 7 = 0 are r and s. What is r + s?",
  "r + s = −(−12)/3 = 4. (The product would be 7/3.)",
  None, "~45s", "silver")

H("h-backsolve-middle", "Backsolve from the middle", M, ["nonlinear_equations", "linear_eq_one_var"],
  "There are numerical choices and the equation is messy (a fraction, radical, or exponent).",
  "Put the choices in order and try the middle-sized one first.\nIf it's too big, go smaller. If it's too small, go bigger.\nWatch for extraneous answers with radicals and denominators.",
  "If (x + 6)/(x − 2) = 3, what is x?",
  "Try 6: 12/4 = 3 ✓, so the answer is 6. Algebra: x + 6 = 3x − 6 gives x = 6.",
  ["2", "4", "6", "8"], "~30s", "gold")

H("h-radical-check-extraneous", "Squared it? Check it", M, ["nonlinear_equations"],
  "An equation with √ or a variable in a denominator asks for the solution(s).",
  "Square both sides (or clear the denominator) and solve.\nPlug every candidate back into the ORIGINAL equation.\nThrow out any value that gives a false statement or a zero denominator.",
  "What is the solution set of √(x + 7) = x − 5?",
  "Squaring gives x + 7 = x² − 10x + 25, so x² − 11x + 18 = 0, which is (x − 2)(x − 9) = 0. Check x = 9: √16 = 4 = 4 ✓. Check x = 2: √9 = 3, but 2 − 5 = −3, so it fails. The solution set is {9}.",
  ["{2}", "{9}", "{2, 9}", "No solution"], "~30s", "bronze")

# ---------------- NONLINEAR FUNCTIONS ----------------
H("h-vertex-form-read", "Vertex form: read (h, k)", M, ["nonlinear_functions"],
  "A quadratic is written in vertex form, or the choices are different forms of the same quadratic.",
  "In vertex form the vertex is (h, k). Watch the sign: (x − 5) means h = +5.\na < 0 means k is the maximum, and a > 0 means k is the minimum.\nForms reveal different things: factored shows the zeros, standard shows the y-intercept c, and vertex form shows the max/min.",
  "f(x) = −2(x − 5)² + 9. What is the maximum value of f?",
  "a = −2 < 0, so the parabola opens down and the vertex (5, 9) is the top. The maximum is 9 (and it happens at x = 5).",
  ["−2", "5", "9", "−5"], "~30s", "silver")

H("h-exponential-multiplier", "Base = 1 ± rate", M, ["nonlinear_functions", "percentages"],
  "There's an exponential model like P = 800(1.06)^t or V = 24000(0.85)^t, or a growth/decay question.",
  "In a(b)^t, a is the starting value and b is the multiplier per period.\nb > 1 means growth of (b − 1)·100% and b < 1 means decay of (1 − b)·100%.\nIf the exponent is t/4, the rate applies every 4 units of time.",
  "P(t) = 800(1.06)^t models a town's population t years after 2020. What does 1.06 tell you?",
  "1.06 = 1 + 0.06, so the population grows by 6% each year.",
  ["The population grows by 6% each year.", "The population grows by 106% each year.", "The population increases by 1.06 people each year.", "The population grows by 60% each year."], "~25s", "gold")

H("h-zeros-are-factors", "Factors reveal the zeros", M, ["nonlinear_functions", "nonlinear_equations"],
  "A polynomial in factored form, or a question about x-intercepts, zeros, or factors.",
  "Set each factor equal to 0 and solve: (2x − 3) gives x = 3/2.\nAn x-intercept at a means (x − a) is a factor, and f(a) = 0.\nThe remainder when dividing by (x − a) is f(a).",
  "f(x) = (x − 4)(x + 1)(2x − 3). Which point is an x-intercept of the graph of y = f(x)?",
  "The zeros are 4, −1, and 3/2, so the answer is (3/2, 0). (−4, 0) is the sign trap.",
  ["(−4, 0)", "(1, 0)", "(3/2, 0)", "(3, 0)"], "~25s", "silver")

# ---------------- PERCENTAGES ----------------
H("h-percent-multiplier", "Percent → one multiplier", M, ["percentages"],
  "There's a percent increase or decrease, a discount, a tax, or 'p% of'.",
  "Increase by p% means multiply by (1 + p/100). Decrease means multiply by (1 − p/100).\nChain changes by multiplying the multipliers. Never add the percents.\nFind the original from the new value by dividing by the multiplier.",
  "A jacket costs $80. Its price is raised 25%, then the new price is discounted 20%. What is the final price?",
  "80 × 1.25 × 0.80 = 80 × 1 = $80. The trap is thinking +25% − 20% = +5%, which gives $84.",
  ["$76", "$80", "$84", "$85"], "~30s", "gold")

H("h-reverse-percent", "Original = new ÷ multiplier", M, ["percentages"],
  "You're given the price or amount AFTER a change and asked for the original.",
  "Write the multiplier for the change (30% off → 0.70).\nOriginal = new value ÷ multiplier.\nDon't add 30% back onto the new value.",
  "After a 30% discount, a lamp costs $56. What was its original price?",
  "56 ÷ 0.70 = $80. Adding 30% to $56 gives $72.80, which is the trap.",
  ["$72.80", "$80", "$86", "$39.20"], "~30s", "silver")

H("h-percent-of-percent", "'p% of q% of' = multiply", M, ["percentages"],
  "There are stacked percents ('40% of the 60% who...') or percent-of-a-percent wording.",
  "Turn each percent into a decimal.\nMultiply them together with the total.\nThe word 'of' means multiply.",
  "In a school of 1,200 students, 60% take a language, and 40% of those take French. How many take French?",
  "1,200 × 0.60 × 0.40 = 288 students.",
  None, "~25s", "bronze")

# ---------------- RATIOS, RATES, UNITS ----------------
H("h-unit-chain", "Chain units until they cancel", M, ["ratios_rates_units"],
  "There's a unit conversion (ft/s to mph, grams per liter, and so on) or a word problem with mixed units.",
  "Write the starting quantity with its units.\nMultiply by conversion fractions set up so the unwanted units cancel (top/bottom).\nCheck that only the target units are left, then compute.",
  "A car travels at 66 feet per second. What is its speed in miles per hour? (1 mile = 5,280 feet)",
  "66 ft/s × 3,600 s/h × (1 mi / 5,280 ft) = 237,600/5,280 = 45 mph.",
  ["30", "45", "60", "90"], "~45s", "gold")

H("h-square-cube-units", "Square/cube the conversion", M, ["ratios_rates_units", "area_volume"],
  "A conversion involves area (square units) or volume (cubic units).",
  "Square the linear conversion for area and cube it for volume.\n1 yd = 3 ft, so 1 yd² = 9 ft² and 1 yd³ = 27 ft³.\n1 ft = 12 in, so 1 ft² = 144 in².",
  "A garden bed needs 54 cubic feet of soil. Soil is sold by the cubic yard. How many cubic yards are needed?",
  "54 ÷ 27 = 2 cubic yards. Dividing by 3 gives 18, which is the trap.",
  ["2", "6", "18", "162"], "~30s", "silver")

H("h-ratio-parts", "Ratio → total parts", M, ["ratios_rates_units"],
  "A ratio a:b and a TOTAL amount, with the question asking for one part.",
  "Add up the parts: a + b.\nOne part = total ÷ (a + b).\nMultiply by the part count you need.",
  "Blue and yellow paint are mixed in a ratio of 3:5 to make 40 liters. How many liters of blue paint are used?",
  "There are 3 + 5 = 8 parts, so one part = 40/8 = 5 L. Blue = 3 × 5 = 15 L.",
  ["15", "24", "25", "8"], "~25s", "silver")

H("h-rates-add", "Work rates add", M, ["ratios_rates_units"],
  "Two machines, pipes, or people working together and the question 'how long together?'",
  "Turn each into a rate: 1 job ÷ its time.\nAdd the rates.\nTime together = 1 ÷ (combined rate).",
  "Pipe A fills a tank in 6 hours and pipe B fills it in 3 hours. How long do they take working together?",
  "1/6 + 1/3 = 1/2 tank per hour, so they take 2 hours. Averaging 6 and 3 to get 4.5 is the trap.",
  ["1.5 hours", "2 hours", "4.5 hours", "9 hours"], "~30s", "bronze")

H("h-density-triangle", "Density = mass ÷ volume", M, ["ratios_rates_units", "area_volume"],
  "The words density, population density, or 'per cubic centimeter' appear.",
  "Density = mass/volume, so mass = density × volume.\nFind the volume from the dimensions first.\nPopulation density = people ÷ area.",
  "A metal block measures 2 cm by 3 cm by 5 cm and has a density of 8 g/cm³. What is its mass in grams?",
  "Volume = 30 cm³, so mass = 8 × 30 = 240 g.",
  None, "~30s", "silver")

H("h-proportion-same-units", "Proportion: line up units", M, ["ratios_rates_units"],
  "There's a map scale, recipe scaling, or 'if 3 cost $x, how much do 7 cost?'",
  "Set up fraction = fraction with the SAME units in the same positions (cm/km = cm/km).\nCross-multiply.\nCheck that the answer is sensible (more cm means more km).",
  "On a map, 2 cm represents 15 km. How many kilometers do 9 cm represent?",
  "2/15 = 9/x gives 2x = 135, so x = 67.5 km.",
  None, "~25s", "bronze")

# ---------------- ONE-VARIABLE DATA ----------------
H("h-outlier-mean-median", "Outliers move mean, not median", M, ["one_var_data"],
  "One value in a data set changes, or an outlier is added or removed, and the question asks what happens to the mean or median.",
  "Changing an extreme value moves the mean but usually not the median.\nThe mean changes by (amount of change) ÷ n.\nThe median only changes if the middle position(s) change.",
  "A data set has 10 house prices. The highest price is increased by $200,000. Which must be true?",
  "The median is the average of the 5th and 6th values, which don't change. The mean rises by 200,000/10 = $20,000. So only the mean increases.",
  ["The mean and median both increase.", "Only the mean increases.", "Only the median increases.", "Neither changes."], "~30s", "silver")

H("h-mean-total-trick", "Mean × n = total", M, ["one_var_data"],
  "A missing value, a new score added, or the combined mean of two groups.",
  "Total = mean × count.\nNew value = new total − old total.\nFor a combined mean, add the totals and divide by the combined count. Don't average the means.",
  "The mean of 5 test scores is 84. After a sixth test, the mean is 86. What was the sixth score?",
  "6 × 86 − 5 × 84 = 516 − 420 = 96.",
  None, "~30s", "silver")

H("h-sd-eyeball", "Spread from center = SD", M, ["one_var_data"],
  "Two data sets or dot plots and a question comparing standard deviations.",
  "No calculating: standard deviation measures how far values sit from the mean.\nMore values bunched near the center means a smaller SD.\nAdding the same number to every value doesn't change the SD. Multiplying every value by k multiplies it by |k|.",
  "Set A: 48, 49, 50, 51, 52. Set B: 30, 40, 50, 60, 70. Both have mean 50. Which statement is true?",
  "B's values are much farther from 50, so the SD of B is greater than the SD of A.",
  ["SD of A > SD of B", "SD of B > SD of A", "The SDs are equal", "Cannot be determined"], "~20s", "bronze")

# ---------------- TWO-VARIABLE DATA ----------------
H("h-residual-sign", "Residual = actual − predicted", M, ["two_var_data"],
  "There's a scatterplot with a line of best fit, and the question mentions a residual or how far a point is from the prediction.",
  "Predicted = plug x into the line.\nResidual = actual y − predicted y.\nA point above the line has a positive residual and a point below has a negative one.",
  "A line of best fit is y = 2.5x + 10. For x = 8, the actual value is y = 33. What is the residual?",
  "Predicted = 2.5(8) + 10 = 30, so the residual = 33 − 30 = 3.",
  None, "~25s", "silver")

H("h-fit-line-meaning", "Fit-line slope = 'predicted'", M, ["two_var_data", "linear_functions"],
  "The question asks you to interpret the slope or intercept of a best-fit line in context.",
  "Slope is the PREDICTED (average) change in y for each 1-unit increase in x.\nThe answer should say 'predicted' or 'estimated', not 'exactly'.\nThe intercept may be meaningless if x = 0 is outside the data.",
  "A fit line for study hours h versus score s is s = 4.2h + 61. What does 4.2 mean?",
  "For each additional hour of study, the predicted score increases by about 4.2 points. 'Every student gains exactly 4.2 points' is the trap.",
  ["Each additional study hour is associated with a predicted increase of about 4.2 points.", "Every student scores exactly 4.2 points more per hour.", "The predicted score with no study is 4.2.", "Students study 4.2 hours on average."], "~25s", "bronze")

# ---------------- PROBABILITY ----------------
H("h-given-sets-denominator", "'Given' picks the denominator", M, ["probability"],
  "A two-way table and the words 'given that', 'of those who', or 'if a ___ is chosen'.",
  "The group after 'given' or 'of the' is your denominator, so use only that row or column total.\nThe numerator is the cell where both conditions meet.\nCircle the total you're using before you divide.",
  "Juniors: 18 prefer cats, 42 prefer dogs (60 total). Seniors: 27 prefer cats, 33 prefer dogs (60 total). If a student who prefers cats is chosen at random, what is the probability the student is a senior?",
  "Given cats, the denominator is all cat-lovers: 18 + 27 = 45. The numerator is senior cat-lovers, 27. So 27/45 = 3/5. 27/60 and 27/120 are traps.",
  ["27/120", "27/60", "3/5", "2/5"], "~30s", "gold")

H("h-and-uses-grand-total", "'And' uses the grand total", M, ["probability"],
  "A two-way table with 'a person selected at random from all...' plus two conditions joined by 'and'.",
  "With no 'given', the denominator is the grand total.\nThe numerator is the cell that matches both conditions.\nReduce the fraction to compare with the choices.",
  "Using the same table (120 students total), what is the probability that a randomly chosen student is a senior who prefers dogs?",
  "Senior AND dogs = 33, so 33/120 = 11/40.",
  ["33/60", "11/40", "33/75", "1/4"], "~25s", "silver")

H("h-complement-at-least", "At least one: 1 − none", M, ["probability"],
  "The phrase 'at least one' appears with repeated independent events.",
  "Find P(none) by multiplying the probabilities of 'not happening'.\nP(at least one) = 1 − P(none).\nThis is much faster than adding up every case.",
  "Each day, a light has a 0.1 probability of failing, independent of other days. What is the probability it fails on at least one of two days?",
  "P(none) = 0.9 × 0.9 = 0.81, so P(at least one) = 1 − 0.81 = 0.19. Adding to get 0.2 double-counts.",
  ["0.01", "0.19", "0.20", "0.81"], "~30s", "silver")

H("h-independent-multiply", "Independent 'and' = multiply", M, ["probability"],
  "Two separate random events (a coin and a die, two spins) and the question asks for both happening.",
  "Check that the events are independent (one doesn't affect the other).\nMultiply the individual probabilities.\nFor 'or' (either one), use P(A) + P(B) − P(A and B).",
  "A spinner has 4 equal sections: red, blue, green, and yellow. It is spun twice. What is the probability both spins land on red?",
  "1/4 × 1/4 = 1/16.",
  ["1/2", "1/4", "1/8", "1/16"], "~20s", "bronze")

H("h-without-replacement", "No replacement: shrink both", M, ["probability"],
  "Two items are drawn 'without replacement' from a bag or group.",
  "First draw: favorable ÷ total.\nSecond draw: subtract 1 from BOTH the favorable count and the total.\nMultiply the two fractions.",
  "A bag has 5 red and 3 blue marbles. Two are drawn without replacement. What is the probability both are red?",
  "5/8 × 4/7 = 20/56 = 5/14. Using 5/8 × 5/8 is the with-replacement trap.",
  ["25/64", "5/14", "5/8", "1/4"], "~30s", "silver")

H("h-expected-count", "Rate × total = expected", M, ["probability", "sample_stats_moe"],
  "A sample proportion is given and the question asks how many you'd expect in a larger group.",
  "Sample proportion = favorable ÷ sample size.\nMultiply by the size of the larger group.\nThis only works if the sample was random and from the same population.",
  "In a random sample of 40 bolts from a batch of 2,000, 3 were defective. About how many bolts in the whole batch are expected to be defective?",
  "3/40 × 2,000 = 150.",
  None, "~25s", "silver")

# ---------------- SAMPLE STATS / MOE / CLAIMS ----------------
H("h-moe-interval", "Estimate ± MOE = range", M, ["sample_stats_moe"],
  "A survey result is reported with a 'margin of error'.",
  "Build the interval: estimate − MOE to estimate + MOE.\n'Plausible' values for the true population value are anywhere inside it.\nEliminate choices claiming the true value is exactly the estimate, or that values outside the interval are likely.",
  "A random survey finds that 62% of a city's voters support a park, with a margin of error of 4 percentage points. Which conclusion is most appropriate?",
  "The interval is 58% to 66%. The answer is 'The true support among all city voters is plausibly between 58% and 66%.'",
  ["Exactly 62% of all city voters support the park.", "The true support among all city voters is plausibly between 58% and 66%.", "Support is certainly above 66%.", "At most 4% of voters oppose the park."], "~30s", "gold")

H("h-bigger-sample-smaller-moe", "Bigger sample, smaller MOE", M, ["sample_stats_moe"],
  "The question asks how to reduce the margin of error, or compares two surveys of different sizes.",
  "A larger random sample means a smaller margin of error.\nMOE scales with 1/√n, so 4× the sample size cuts the MOE in half.\nA bigger sample does NOT fix bias from non-random sampling.",
  "A poll of 400 random voters has a margin of error of 5%. About what margin of error would a similar poll of 1,600 random voters have?",
  "1,600 is 4 times 400, and √4 = 2, so the MOE is about 5%/2 = 2.5%.",
  ["1.25%", "2.5%", "5%", "10%"], "~25s", "silver")

H("h-generalize-to-sampled", "Generalize only to sampled group", M, ["sample_stats_moe", "evaluating_claims"],
  "A survey of one group (one gym, one school, website visitors) and a question about which population the results apply to.",
  "A random sample supports conclusions about the population it was drawn FROM, and no wider.\nEliminate choices that extend to the whole city, country, or 'all people'.\nVoluntary or convenience samples can't be generalized at all.",
  "Researchers surveyed a random sample of 300 members of one city gym about exercise habits. To which group can the results most appropriately be generalized?",
  "The sample was drawn from members of that gym, so the results apply to all members of that gym. 'All city residents' is too broad.",
  ["All residents of the city", "All members of that gym", "All gym members in the country", "Only the 300 surveyed members"], "~25s", "silver")

H("h-causation-random-assignment", "Cause needs random assignment", M, ["evaluating_claims", "sample_stats_moe"],
  "A study's conclusion uses the word cause, effect, or 'leads to'.",
  "Random ASSIGNMENT to groups lets you claim cause and effect.\nRandom SELECTION from a population lets you generalize to that population.\nYou need both to claim the effect for the whole population. With neither, the most you can say is 'associated'.",
  "Researchers randomly assigned 200 volunteers to use a sleep app or not. App users reported better sleep. Which conclusion is best supported?",
  "Random assignment supports cause, but volunteers aren't a random sample of all adults. So: the app likely caused better sleep for people similar to these volunteers. Claiming it improves sleep for all adults generalizes too far.",
  ["The app improves sleep for all adults.", "The app likely caused better sleep among people similar to the volunteers.", "Better sleep caused people to use the app.", "No conclusion about cause is possible."], "~30s", "silver")

H("h-overlap-no-conclusion", "Overlapping intervals: inconclusive", M, ["sample_stats_moe"],
  "Two estimates, each with a margin of error, and the question 'Can we conclude one is greater?'",
  "Build both intervals.\nIf they overlap, you can't conclude the true values differ.\nIf there's a clear gap, the difference is supported.",
  "Town A's mean commute is 4.2 ± 0.5 miles and Town B's is 4.9 ± 0.3 miles. Can we conclude B's true mean is greater?",
  "A is 3.7–4.7 and B is 4.6–5.2. They overlap (4.6–4.7), so the data is not conclusive.",
  ["Yes, because 4.9 > 4.2", "No, because the intervals overlap", "Yes, because B's MOE is smaller", "No, because A's MOE is larger than the difference"], "~30s", "silver")

H("h-spot-sampling-bias", "Volunteers or convenience = biased", M, ["evaluating_claims", "sample_stats_moe"],
  "A sampling method is described and the question asks which one is least biased or why a conclusion is flawed.",
  "Biased: people who choose to respond (online polls), people standing in one spot, or a single club.\nUnbiased: randomly selected from the full population of interest.\nPick the method that gives every member an equal chance.",
  "A city wants to estimate how many residents use public libraries. Which method is most likely to produce an unbiased estimate?",
  "Randomly selecting residents from the full city list is the answer. Surveying people at a library oversamples users. Online volunteers and one neighborhood are also biased.",
  ["Survey every person leaving the main library", "Randomly select residents from a list of all city addresses", "Post an online poll on the library's website", "Survey residents of one neighborhood"], "~25s", "bronze")

# ---------------- AREA & VOLUME ----------------
H("h-formula-sheet", "Use the reference sheet", M, ["area_volume", "circles", "right_triangles_trig"],
  "There's a cone, sphere, pyramid, or cylinder volume, a special right triangle, or the circle area or circumference.",
  "Open the Reference panel in Bluebook (top right). It lists the area/volume formulas, the special right triangles, 360° in a circle, and 180° in a triangle.\nCopy the formula onto scratch paper and plug in.\nDon't waste effort memorizing what the sheet already gives you.",
  "A cone has radius 3 and height 8. What is its volume?",
  "The sheet gives V = (1/3)πr²h = (1/3)π(9)(8) = 24π.",
  ["24π", "72π", "8π", "48π"], "~30s", "gold")

H("h-scale-factor-powers", "Scale k: area k², volume k³", M, ["area_volume", "lines_angles_triangles"],
  "Similar figures or solids, or 'each dimension is doubled or tripled'.",
  "Find the length scale factor k (big ÷ small).\nArea scales by k² and volume by k³.\nGoing from an area ratio back to a length ratio? Take the square root.",
  "Two similar cylinders have heights 4 and 6. The smaller one has volume 64π. What is the volume of the larger one?",
  "k = 6/4 = 3/2, so k³ = 27/8. The volume is 64π × 27/8 = 216π.",
  ["96π", "144π", "216π", "128π"], "~40s", "silver")

H("h-shaded-subtract", "Shaded = big − small", M, ["area_volume", "circles"],
  "A shaded region between two shapes (a circle inside a square, a ring, a frame).",
  "Find the area of the outer shape.\nFind the area of the inner (unshaded) shape.\nSubtract.",
  "A circle is inscribed in a square with side length 10. What is the area of the region inside the square but outside the circle?",
  "The square is 100 and the circle's radius is 5, so its area is 25π. The region is 100 − 25π.",
  ["100 − 25π", "100 − 10π", "100 − 100π", "25π"], "~30s", "silver")

H("h-water-rise-volume", "Rise × base = volume", M, ["area_volume"],
  "An object is submerged and the water rises, or liquid is poured between containers.",
  "The volume of the object = base area of the tank × rise in height.\nFor pouring, the volume stays the same: base₁ × h₁ = base₂ × h₂.\nKeep the units consistent.",
  "A rectangular tank has a 40 cm by 25 cm base. When a rock is fully submerged, the water level rises 3 cm. What is the rock's volume?",
  "40 × 25 × 3 = 3,000 cm³.",
  None, "~30s", "silver")

H("h-cube-from-surface", "Cube SA → side → volume", M, ["area_volume"],
  "A cube's surface area is given and the question asks for its volume (or the other way around).",
  "Surface area = 6s², so s = √(SA/6).\nVolume = s³.\nA cube's main diagonal = s√3 and a face diagonal = s√2.",
  "A cube has surface area 150 square inches. What is its volume?",
  "s² = 150/6 = 25, so s = 5 and V = 125 in³.",
  None, "~30s", "silver")

H("h-square-diagonal-area", "Square area = d² / 2", M, ["area_volume", "right_triangles_trig"],
  "A square's diagonal is given (often with √2) and the question asks for its area or side.",
  "Side = d/√2 (a 45-45-90 triangle).\nArea = d²/2 directly.\nPerimeter = 4·d/√2 = 2√2·d.",
  "A square has a diagonal of length 8√2. What is its area?",
  "(8√2)²/2 = 128/2 = 64. Check: the side is 8, so the area is 64.",
  ["32", "64", "128", "16√2"], "~25s", "bronze")

# ---------------- LINES, ANGLES, TRIANGLES ----------------
H("h-parallel-two-values", "Parallel lines: two angle sizes", M, ["lines_angles_triangles"],
  "Two parallel lines are cut by a transversal and angles are given as expressions.",
  "Only two angle sizes exist: all the acute angles are equal, and all the obtuse ones are equal.\nAn acute and an obtuse angle add up to 180°.\nDecide whether the two given angles look equal or supplementary, then set up one equation.",
  "Parallel lines are cut by a transversal. One angle measures (3x + 10)° and a non-equal angle measures (5x − 30)°. What is x?",
  "The angles aren't equal, so they're supplementary: 8x − 20 = 180, which gives x = 25. Check: 85° + 95° = 180°.",
  ["20", "25", "30", "35"], "~30s", "silver")

H("h-similar-triangles-ratio", "Parallel segment = similar triangles", M, ["lines_angles_triangles"],
  "A segment drawn parallel to one side of a triangle, or two triangles sharing an angle.",
  "Parallel means the big and small triangles are similar.\nMatch corresponding sides and use full sides, not the leftover pieces.\nSet up small/big = small/big.",
  "In triangle ABC, D is on AB and E is on AC with DE ∥ BC. AD = 4, DB = 6, and DE = 5. What is BC?",
  "AB = 4 + 6 = 10, so the ratio is 10/4. BC = 5 × 10/4 = 12.5. Using DB = 6 as a corresponding side is the trap.",
  None, "~40s", "silver")

H("h-exterior-angle", "Exterior = two far angles", M, ["lines_angles_triangles"],
  "There's an angle outside a triangle, formed by extending one side.",
  "The exterior angle equals the sum of the two NON-adjacent interior angles.\nIt is also 180° − the adjacent interior angle.\nTriangle angles sum to 180°, and isosceles triangles have equal base angles.",
  "A triangle has interior angles of 48° and 67°. What is the exterior angle next to the third angle?",
  "48 + 67 = 115°. (The third angle is 65°, and 180 − 65 = 115.)",
  None, "~20s", "bronze")

# ---------------- RIGHT TRIANGLES & TRIG ----------------
H("h-special-right-triangles", "30-60-90 and 45-45-90 ratios", M, ["right_triangles_trig"],
  "A right triangle with a 30°, 45°, or 60° angle, or sides containing √2 or √3.",
  "For 30-60-90, the sides are x : x√3 : 2x (short leg, long leg, hypotenuse).\nFor 45-45-90, the sides are x : x : x√2.\nFind x from the side you're given, then scale.",
  "In a 30-60-90 triangle, the hypotenuse is 14. What is the length of the longer leg?",
  "2x = 14, so x = 7 and the longer leg = 7√3.",
  ["7", "7√2", "7√3", "14√3"], "~30s", "gold")

H("h-cofunction-90", "sin x = cos(90° − x)", M, ["right_triangles_trig"],
  "An equation like sin(a°) = cos(b°), or a question asking for cos of the other acute angle.",
  "In a right triangle, the sine of one acute angle = the cosine of the other.\nIf sin a = cos b, then a + b = 90.\nIn radians, sin x = cos(π/2 − x).",
  "If sin(x°) = cos(32°) and 0 < x < 90, what is x?",
  "x + 32 = 90, so x = 58.",
  None, "~40s", "silver")

H("h-pythagorean-triples", "Spot 3-4-5, 5-12-13 multiples", M, ["right_triangles_trig"],
  "A right triangle with two whole-number sides.",
  "Check for multiples of 3-4-5, 5-12-13, 8-15-17, or 7-24-25.\nDivide by a common factor to spot the pattern.\nIf there's no match, use a² + b² = c².",
  "A right triangle has legs of 15 and 36. What is the hypotenuse?",
  "Dividing by 3 gives 5 and 12, which is a 5-12-13 triangle. So the hypotenuse = 13 × 3 = 39.",
  ["39", "41", "45", "51"], "~30s", "silver")

H("h-label-opp-adj-hyp", "Label from the angle first", M, ["right_triangles_trig"],
  "You're asked for sin, cos, or tan of a specific angle in a named triangle (cos A, tan B).",
  "Stand at the angle you're asked about.\nLabel the sides: opposite (across from it), adjacent (touching it, not the hypotenuse), and hypotenuse (across from the right angle).\nSOH-CAH-TOA, then simplify.",
  "In right triangle ABC with the right angle at C, AC = 12, BC = 5, and AB = 13. What is cos A?",
  "From A, the adjacent side is AC = 12 and the hypotenuse is 13, so cos A = 12/13. 5/13 is cos B, which is the trap.",
  ["5/13", "12/13", "5/12", "12/5"], "~25s", "silver")

H("h-radians-swap", "π rad = 180°", M, ["right_triangles_trig", "circles"],
  "An angle is given in radians (contains π), or the question asks you to convert.",
  "Degrees = radians × 180/π, and radians = degrees × π/180.\nShortcut: replace π with 180 to get degrees.\nCheck Desmos's angle mode (rad/deg) in settings before you evaluate trig.",
  "What is 5π/6 radians in degrees?",
  "5(180)/6 = 150°.",
  None, "~20s", "silver")

H("h-trig-ratio-scales", "Same angle, same ratio", M, ["right_triangles_trig", "lines_angles_triangles"],
  "Similar right triangles, with one trig value given and a side of a different-sized triangle to find.",
  "Trig ratios depend only on the angle, not the size.\nUse the ratio from the small triangle in the big one.\nSide you need = ratio × the matching side.",
  "Right triangles PQR and STU are similar, with angle P corresponding to angle S. sin P = 0.6, and the hypotenuse of triangle STU is 25. What is the length of the side opposite S?",
  "sin S = sin P = 0.6, so the opposite side = 0.6 × 25 = 15.",
  None, "~25s", "silver")

# ---------------- CIRCLES ----------------
H("h-complete-square-circle", "Complete the square → center", M, ["circles"],
  "A circle equation in the expanded form x² + y² + Dx + Ey = F.",
  "Halve D and E and square each: add (D/2)² and (E/2)² to both sides.\nThe center is (−D/2, −E/2) and r² = the new right side.\nOr graph it in Desmos and click the center region and edge points.",
  "The equation x² + y² − 6x + 8y = 11 defines a circle. What is its radius?",
  "(x − 3)² + (y + 4)² = 11 + 9 + 16 = 36, so r = 6 and the center is (3, −4). The trap is √11.",
  ["√11", "6", "11", "36"], "~45s", "gold")

H("h-arc-sector-fraction", "Arc/sector = angle/360 share", M, ["circles"],
  "An arc length or sector area question with a central angle.",
  "Fraction of circle = central angle ÷ 360° (or θ ÷ 2π in radians).\nArc length = fraction × 2πr, and sector area = fraction × πr².\nIn radians, arc = rθ.",
  "A circle has radius 9. What is the length of an arc with a central angle of 80°?",
  "80/360 = 2/9, so the arc = 2/9 × 18π = 4π.",
  ["2π", "4π", "8π", "18π"], "~30s", "silver")

H("h-tangent-right-angle", "Tangent ⟂ radius", M, ["circles", "right_triangles_trig"],
  "A line tangent to a circle, with a point outside the circle or a radius drawn to the tangent point.",
  "The radius to the point of tangency meets the tangent at 90°.\nThat makes a right triangle: radius, tangent segment, and the line to the center as the hypotenuse.\nUse Pythagoras or a triple.",
  "A circle with center O has radius 5. Point P is 13 units from O, and PT is tangent to the circle at T. What is PT?",
  "OT ⟂ PT, so PT = √(13² − 5²) = √144 = 12 (a 5-12-13 triangle).",
  None, "~30s", "silver")

# ---------------- GENERAL MATH ----------------
H("h-math-pacing-flag", "Pace 95s, flag and return", M, ["nonlinear_functions", "systems_linear", "area_volume"],
  "Each math module has 22 questions in 35 minutes (about 95 s each), and questions get harder toward the end.",
  "Go fast through the first 10–12 questions to build a time buffer.\nIf a question passes 2 minutes, make your best guess, flag it, and move on (there's no penalty for wrong answers).\nRevisit flagged questions with Desmos at the end. Never leave a blank.",
  "It's question 9 of module 2, you've spent 2.5 minutes on it, and you're unsure. What should you do?",
  "Pick your best choice, flag it, and move on. Spending extra time early hurts the harder questions later, which are worth the same. Come back if you have time left.",
  None, "~4 min/module", "silver")

H("h-gridin-entry-rules", "Grid-in: fractions, negatives OK", M, ["linear_eq_one_var", "ratios_rates_units"],
  "A student-produced response question (no choices) with an answer that isn't a whole number.",
  "You can enter a fraction (2/3) or a decimal that fills the space (.6666 or .6667). Don't enter 0.67.\nNegative answers are allowed. Mixed numbers are not (enter 7/2, not 3 1/2).\nIf there are several correct answers, enter just one.",
  "If 3x − 2 = 0, enter the value of x.",
  "x = 2/3. Enter 2/3, .6666, or .6667. 0.67 and 0.66 are too short.",
  None, "~10s", "bronze")
