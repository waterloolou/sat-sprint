import { F, Frac, Rng, SkillDef, Template, approx, big, cap, dec, eqz, evSafe, fmt, gcd, pair, piStr, plug, rad, shift, simpRad, sup, valOf, MINUS } from '../lib';

const N = (v: number | Frac) => fmt(v);
const D = (v: number, p = 2) => dec(v, p);
const TRIPLES: [number, number, number][] = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41], [12, 35, 37]];
function triple(r: Rng, maxScale = 4): [number, number, number] {
  const t = r.pick(TRIPLES), k = r.int(1, t[2] > 30 ? 1 : maxScale);
  const [a, b, c] = t.map((x) => x * k) as [number, number, number];
  return r.chance(0.5) ? [a, b, c] : [b, a, c];
}
/** numeric check for answers written with √ and π */
const valIs = (v: number) => (s: string) => approx(valOf(s), v, 1e-9);
const LETTERS = [['A', 'B', 'C'], ['P', 'Q', 'R'], ['D', 'E', 'F'], ['J', 'K', 'L'], ['X', 'Y', 'Z'], ['R', 'S', 'T']];
const kPi = (k: Frac | number) => piStr(k);

// ============================== area_volume ==============================
const arv: Template[] = [
  {
    id: 'arv.rect', diff: 1,
    gen: (r) => {
      const l = r.int(3, 30), w = r.int(2, 25);
      if (l === w) return null;
      const ask = r.pick(['w', 'p', 'a'] as const);
      const ctx = r.pick(['A rectangular garden', 'A rectangular rug', 'A rectangular parking lot', 'A rectangular poster', 'A rectangular patio']);
      if (ask === 'a') {
        return {
          prompt: `${ctx} has a perimeter of ${2 * (l + w)} feet and a length of ${l} feet. What is its area, in square feet?`,
          answer: String(l * w), value: l * w,
          distractors: [String(2 * (l + w)), String(l * (2 * (l + w) - l)), String(l * (l + w)), String(w * w)],
          explanation: `Perimeter 2(l + w) = ${2 * (l + w)} → l + w = ${l + w} → w = ${w}. Area = ${l} × ${w} = ${l * w} ft². Trap: subtracting only one length from the perimeter.`,
          check: (s) => plug(s, (v) => eqz(v, l * (2 * (l + w) / 2 - l))),
        };
      }
      return {
        prompt: `${ctx} has an area of ${l * w} square meters and a length of ${l} meters. What is ${ask === 'w' ? 'its width, in meters' : 'its perimeter, in meters'}?`,
        answer: String(ask === 'w' ? w : 2 * (l + w)), value: ask === 'w' ? w : 2 * (l + w),
        distractors: ask === 'w' ? [String(l * w - l), D((l * w) / 2 - l, 1), String(2 * w), String(w + 1)] : [String(l + w), String(l * w), String(2 * l + w), String(4 * w)],
        explanation: `Width = area ÷ length = ${l * w}/${l} = ${w}. ${ask === 'p' ? `Perimeter = 2(${l} + ${w}) = ${2 * (l + w)}. Trap: forgetting to double (l + w).` : 'Trap: subtracting instead of dividing.'}`,
        check: (s) => plug(s, (v) => eqz(v, ask === 'w' ? (l * w) / l : 2 * l + 2 * ((l * w) / l))),
      };
    },
  },
  {
    id: 'arv.prism', diff: 1,
    gen: (r) => {
      const l = r.int(2, 20), w = r.int(2, 15), h = r.int(2, 12);
      const ctx = r.pick(['shipping box', 'fish tank', 'storage bin', 'raised garden bed', 'concrete block', 'swimming pool']);
      if (r.chance(0.5)) {
        return {
          prompt: `A ${ctx} shaped like a rectangular prism is ${l} inches long, ${w} inches wide, and ${h} inches tall. What is its volume, in cubic inches?`,
          answer: String(l * w * h), value: l * w * h,
          distractors: [String(l + w + h), String(2 * (l * w + l * h + w * h)), String(l * w), String(l * w * h / 2)],
          explanation: `V = l × w × h = ${l} × ${w} × ${h} = ${l * w * h} in³. Trap: computing surface area instead.`,
          check: (s) => plug(s, (v) => eqz(v / l / w, h)),
        };
      }
      return {
        prompt: `A ${ctx} shaped like a rectangular prism has a volume of ${l * w * h} cubic feet. Its length is ${l} feet and its width is ${w} feet. What is its height, in feet?`,
        answer: String(h), value: h,
        distractors: [String(l * w * h - l * w), D((l * w * h) / (l + w), 2), String(l * w), String(h * 2)],
        explanation: `h = V ÷ (l × w) = ${l * w * h} ÷ ${l * w} = ${h} ft. Trap: dividing by l + w.`,
        check: (s) => plug(s, (v) => eqz(l * w * v, l * w * h)),
      };
    },
  },
  {
    id: 'arv.triangle', diff: 1,
    gen: (r) => {
      const b = r.int(2, 30), h = r.int(2, 24);
      const A = F(b * h, 2);
      const [P, Q, R] = r.pick(LETTERS);
      if (r.chance(0.5)) {
        return {
          prompt: `In triangle ${P}${Q}${R}, side ${Q}${R} has length ${b}, and the altitude from ${P} to side ${Q}${R} has length ${h}. What is the area of triangle ${P}${Q}${R}?`,
          answer: N(A), value: A,
          distractors: [N(b * h), N(b + h), N(F(b * h, 4)), N(F(b + h, 2))],
          explanation: `Area = (1/2)(base)(height) = (1/2)(${b})(${h}) = ${N(A)}. Trap: forgetting the 1/2.`,
          check: (s) => plug(s, (v) => eqz(2 * v, b * h)),
        };
      }
      return {
        prompt: `A triangle has an area of ${N(A)} square centimeters and a base of ${b} centimeters. What is the height of the triangle, in centimeters?`,
        answer: N(h), value: h,
        distractors: [N(A.div(b)), N(A.mul(2)), N(A.sub(b)), N(h * 2)],
        explanation: `A = (1/2)bh → ${N(A)} = (1/2)(${b})h → h = 2(${N(A)})/${b} = ${h}. Trap: forgetting to double the area (gives ${N(A.div(b))}).`,
        check: (s) => plug(s, (v) => eqz(0.5 * b * v, A.val())),
      };
    },
  },
  {
    id: 'arv.cylinderK', diff: 1,
    gen: (r) => {
      const rr = r.int(1, 10), h = r.int(1, 20);
      const useD = r.chance(0.5);
      const k = rr * rr * h;
      return {
        prompt: `A right circular cylinder has a ${useD ? `diameter of ${2 * rr}` : `radius of ${rr}`} centimeters and a height of ${h} centimeters. The volume of the cylinder is kπ cubic centimeters. What is the value of k?`,
        answer: String(k), value: k,
        distractors: [String(4 * rr * rr * h), String(2 * rr * h), String(rr * h), String(rr * rr)],
        explanation: `V = πr²h${useD ? `, and r = ${2 * rr}/2 = ${rr}` : ''}: π(${rr})²(${h}) = ${k}π, so k = ${k}. ${useD ? `Trap: using the diameter as the radius gives ${4 * rr * rr * h}.` : 'Trap: using 2πrh (that is lateral surface area).'}`,
        check: (s) => plug(s, (v) => eqz(v * Math.PI, Math.PI * rr ** 2 * h)),
      };
    },
  },
  {
    id: 'arv.coneSphere', diff: 2,
    gen: (r) => {
      if (r.chance(0.5)) {
        const rr = r.int(1, 12), h = r.int(1, 8) * 3;
        const k = (rr * rr * h) / 3;
        return {
          prompt: `A right circular cone has a radius of ${rr} inches and a height of ${h} inches. Its volume is kπ cubic inches. What is the value of k?`,
          answer: String(k), value: k,
          distractors: [String(rr * rr * h), String((rr * h) / 3 || 1), String(2 * k), String((4 * rr * rr * h) / 3)],
          explanation: `Cone: V = (1/3)πr²h = (1/3)π(${rr})²(${h}) = ${k}π. Trap: forgetting the 1/3 gives the cylinder volume ${rr * rr * h}π.`,
          check: (s) => plug(s, (v) => eqz(3 * v, rr * rr * h)),
        };
      }
      const rr = r.int(1, 9) * 3;
      const useD = r.chance(0.4);
      const k = (4 * rr ** 3) / 3;
      return {
        prompt: `A sphere has a ${useD ? `diameter of ${2 * rr}` : `radius of ${rr}`} meters. Its volume is kπ cubic meters. What is the value of k?`,
        answer: String(k), value: k,
        distractors: [String(4 * rr * rr), String((4 * (2 * rr) ** 3) / 3), String(rr ** 3), String((4 * rr ** 2) / 3)],
        explanation: `Sphere: V = (4/3)πr³${useD ? ` with r = ${rr}` : ''}: (4/3)(${rr})³π = ${big(k)}π. Trap: ${useD ? 'using the diameter as r' : '4πr² is surface area, not volume'}.`,
        check: (s) => plug(s, (v) => eqz(3 * v, 4 * rr ** 3)),
      };
    },
  },
  {
    id: 'arv.composite', diff: 2, pGrid: 0,
    gen: (r) => {
      const v = r.int(0, 1);
      if (v === 0) {
        const w = r.int(1, 8) * 2, l = r.int(3, 20), rr = w / 2;
        const half = F(rr * rr, 2);
        const ans = `${l * w} + ${kPi(half)}`;
        return {
          prompt: `A window is shaped like a rectangle ${l} feet tall and ${w} feet wide, with a semicircle on top whose diameter is the top side of the rectangle. What is the total area of the window, in square feet?`,
          answer: ans,
          distractors: [`${l * w} + ${kPi(rr * rr)}`, `${l * w} + ${kPi(F(w * w, 2))}`, `${l * w} + ${kPi(F(rr, 1))}`, `${2 * (l + w)} + ${kPi(half)}`],
          explanation: `Rectangle: ${l} × ${w} = ${l * w}. Semicircle: radius ${rr}, area (1/2)π(${rr})² = ${kPi(half)}. Total: ${ans}. Trap: using the full circle, or the diameter ${w} as the radius.`,
          check: valIs(l * w + Math.PI * rr * rr / 2),
        };
      }
      const s = r.int(2, 10) * 2, rr = s / 2;
      const ans = `${s * s} ${MINUS} ${kPi(rr * rr)}`;
      return {
        prompt: `A circle is inscribed in a square with side length ${s}, so the circle touches all four sides. What is the area of the region inside the square but outside the circle?`,
        answer: ans,
        distractors: [`${s * s} ${MINUS} ${kPi(s * s)}`, `${s * s} ${MINUS} ${kPi(rr)}`, `${4 * s} ${MINUS} ${kPi(2 * rr)}`, `${kPi(rr * rr)} ${MINUS} ${s}`],
        explanation: `Square area: ${s}² = ${s * s}. Circle radius = ${s}/2 = ${rr}, area ${kPi(rr * rr)}. Difference: ${ans}. Trap: using the side length as the radius.`,
        check: valIs(s * s - Math.PI * rr * rr),
      };
    },
  },
  {
    id: 'arv.scale', diff: 2,
    gen: (r) => {
      const k = F(r.pick([2, 3, 4, 5, 1, 1]), r.pick([1, 1, 2]));
      if (k.eq(1)) return null;
      const solid = r.pick(['cube', 'rectangular prism', 'cylinder', 'sphere', 'cone']);
      const ask = r.pick(['vol', 'area'] as const);
      const fac = ask === 'vol' ? k.mul(k).mul(k) : k.mul(k);
      return {
        prompt: `Each linear dimension of a ${solid} is multiplied by ${N(k)}. The ${ask === 'vol' ? 'volume' : 'surface area'} of the new ${solid} is how many times the ${ask === 'vol' ? 'volume' : 'surface area'} of the original ${solid}?`,
        answer: N(fac), value: fac,
        distractors: [N(k), N(ask === 'vol' ? k.mul(k) : k.mul(k).mul(k)), N(k.mul(3)), N(k.add(k))],
        explanation: `Scaling lengths by k scales areas by k² and volumes by k³. k = ${N(k)}, so the ${ask === 'vol' ? 'volume' : 'surface area'} is multiplied by (${N(k)})${ask === 'vol' ? '³' : '²'} = ${N(fac)}. Trap: multiplying by ${N(k)} only.`,
        check: (s) => plug(s, (v) => { const base = 2.3, sc = base * k.val(); return eqz(v, ask === 'vol' ? sc ** 3 / base ** 3 : sc ** 2 / base ** 2); }),
      };
    },
  },
  {
    id: 'arv.findDim', diff: 2,
    gen: (r) => {
      const rr = r.int(1, 10), h = r.int(1, 15);
      const k = rr * rr * h;
      const giveD = r.chance(0.6);
      const ask = r.chance(0.5) ? 'h' : 'r';
      if (ask === 'h') {
        return {
          prompt: `A cylindrical water tank has a volume of ${k}π cubic feet and a ${giveD ? `diameter of ${2 * rr}` : `radius of ${rr}`} feet. What is the height of the tank, in feet?`,
          answer: N(h), value: h,
          distractors: [N(F(k, 4 * rr * rr)), N(F(k, 2 * rr)), N(F(k, rr)), N(h * 2)],
          explanation: `V = πr²h → ${k}π = π(${rr})²h → h = ${k}/${rr * rr} = ${h}. ${giveD ? `Trap: plugging in the diameter ${2 * rr} as r gives ${N(F(k, 4 * rr * rr))}.` : 'Trap: dividing by r instead of r².'}`,
          check: (s) => plug(s, (v) => eqz(Math.PI * rr * rr * v, k * Math.PI)),
        };
      }
      return {
        prompt: `A cylinder has a volume of ${k}π cubic centimeters and a height of ${h} centimeters. What is the ${giveD ? 'diameter' : 'radius'} of the cylinder, in centimeters?`,
        answer: N(giveD ? 2 * rr : rr), value: giveD ? 2 * rr : rr,
        distractors: [N(giveD ? rr : 2 * rr), N(F(k, h)), N(F(k, 2 * h)), N(rr * rr)],
        explanation: `${k}π = πr²(${h}) → r² = ${rr * rr} → r = ${rr}${giveD ? `, so the diameter is ${2 * rr}` : ''}. Trap: stopping at r² = ${rr * rr}${giveD ? ' or giving the radius' : ''}.`,
        check: (s) => plug(s, (v) => { const rv = giveD ? v / 2 : v; return eqz(Math.PI * rv * rv * h, k * Math.PI); }),
      };
    },
  },
  {
    id: 'arv.surface', diff: 2,
    gen: (r) => {
      if (r.chance(0.5)) {
        const s = r.int(2, 12);
        const askSA = r.chance(0.6);
        return {
          prompt: askSA ? `A cube has a volume of ${s ** 3} cubic units. What is the total surface area of the cube, in square units?` : `A cube has a total surface area of ${6 * s * s} square units. What is the volume of the cube, in cubic units?`,
          answer: String(askSA ? 6 * s * s : s ** 3), value: askSA ? 6 * s * s : s ** 3,
          distractors: askSA ? [String(s * s), String(4 * s * s), String(6 * s), String(s ** 3)] : [String(s * s), String(6 * s * s), String((6 * s * s) / 6 * 6 / 2), String(s ** 2 * 6 / 3)],
          explanation: askSA ? `Side = ∛${s ** 3} = ${s}. Each face is ${s * s}; six faces: ${6 * s * s}. Trap: using only 4 faces.` : `Each face: ${6 * s * s}/6 = ${s * s}, so the side is ${s}. Volume = ${s}³ = ${s ** 3}. Trap: stopping at the face area.`,
          check: (z) => plug(z, (v) => eqz(v, askSA ? 6 * s * s : s ** 3)),
        };
      }
      const l = r.int(2, 15), w = r.int(2, 12), h = r.int(1, 10);
      const SA = 2 * (l * w + l * h + w * h);
      return {
        prompt: `A closed rectangular box is ${l} cm long, ${w} cm wide, and ${h} cm tall. What is the total surface area of the box, in square centimeters?`,
        answer: String(SA), value: SA,
        distractors: [String(l * w * h), String(l * w + l * h + w * h), String(SA - 2 * l * w), String(4 * (l + w + h))],
        explanation: `SA = 2(lw + lh + wh) = 2(${l * w} + ${l * h} + ${w * h}) = ${SA} cm². Trap: forgetting to double (each face has a matching opposite face).`,
        check: (z) => plug(z, (v) => eqz(v, 2 * l * w + 2 * l * h + 2 * w * h)),
      };
    },
  },
  {
    id: 'arv.trapezoid', diff: 2,
    gen: (r) => {
      const b1 = r.int(2, 20), b2 = r.int(2, 30), h = r.int(2, 16);
      if (b1 === b2) return null;
      const A = F((b1 + b2) * h, 2);
      if (r.chance(0.6)) {
        return {
          prompt: `A trapezoid has parallel sides of lengths ${b1} and ${b2} and a height of ${h}. What is the area of the trapezoid?`,
          answer: N(A), value: A,
          distractors: [N((b1 + b2) * h), N(F(b1 * b2 * h, 2)), N(F(b1 + b2 + h)), N(Math.max(b1, b2) * h)],
          explanation: `A = (1/2)(b₁ + b₂)h = (1/2)(${b1} + ${b2})(${h}) = ${N(A)}. Trap: forgetting the 1/2 (gives ${(b1 + b2) * h}).`,
          check: (s) => plug(s, (v) => eqz(v, (b1 * h + b2 * h) / 2)),
        };
      }
      return {
        prompt: `A trapezoid has an area of ${N(A)} square inches. Its parallel sides are ${b1} inches and ${b2} inches long. What is the height of the trapezoid, in inches?`,
        answer: N(h), value: h,
        distractors: [N(A.div(b1 + b2)), N(A.mul(2).div(b1 * b2 / gcd(b1, b2) || 1)), N(A.sub(b1 + b2)), N(h * 2)],
        explanation: `${N(A)} = (1/2)(${b1 + b2})h → h = 2(${N(A)})/${b1 + b2} = ${h}. Trap: forgetting to multiply the area by 2.`,
        check: (s) => plug(s, (v) => eqz(0.5 * (b1 + b2) * v, A.val())),
      };
    },
  },
  {
    id: 'arv.similarSolids', diff: 3,
    gen: (r) => {
      const a = r.int(1, 5), b = r.int(a + 1, 7);
      if (gcd(a, b) !== 1) return null;
      const solid = r.pick(['cylinders', 'cones', 'rectangular prisms', 'pyramids', 'spheres']);
      const small = a ** 3 * r.int(2, 6);
      const big2 = (small / a ** 3) * b ** 3;
      const giveArea = r.chance(0.6);
      return {
        prompt: `Two similar ${solid} have ${giveArea ? `surface areas in the ratio ${a * a} : ${b * b}` : `heights in the ratio ${a} : ${b}`}. The volume of the smaller one is ${small} cubic units. What is the volume of the larger one, in cubic units?`,
        answer: String(big2), value: big2,
        distractors: [D((small * b * b) / (a * a), 2), D((small * b) / a, 2), String(small * b * b), D(small * (b ** 3 / a ** 3) / 2, 2)],
        explanation: `${giveArea ? `Area ratio ${a * a}:${b * b} → length ratio ${a}:${b}` : `Length ratio ${a}:${b}`} → volume ratio ${a ** 3}:${b ** 3}. So V = ${small} × ${b ** 3}/${a ** 3} = ${big2}. Trap: ${giveArea ? 'applying the area ratio to volume' : 'using the length ratio for volume'}.`,
        check: (s) => plug(s, (v) => eqz(v / small, (b / a) ** 3)),
      };
    },
  },
  {
    id: 'arv.inscribed', diff: 3, pGrid: 0,
    gen: (r) => {
      const s = r.int(1, 8) * 2, rr = s / 2;
      const v = r.int(0, 1);
      if (v === 0) {
        const k = F(4 * rr ** 3, 3);
        return {
          prompt: `A sphere is inscribed in a cube with edge length ${s}, so it touches each face of the cube. What is the volume of the sphere?`,
          answer: kPi(k),
          distractors: [kPi(F(4 * s ** 3, 3)), kPi(F(rr ** 3)), kPi(F(4 * rr * rr)), `${s ** 3} ${MINUS} ${kPi(k)}`],
          explanation: `The sphere's diameter equals the cube's edge, ${s}, so r = ${rr}. V = (4/3)π(${rr})³ = ${kPi(k)}. Trap: using the edge length as the radius.`,
          check: valIs((4 / 3) * Math.PI * rr ** 3),
        };
      }
      const h = s;
      const ans = `${s ** 3} ${MINUS} ${kPi(rr * rr * h)}`;
      return {
        prompt: `A cylinder fits exactly inside a cube with edge length ${s}: the cylinder's height equals the edge length, and its circular bases touch the four sides of the cube's faces. What is the volume of the space inside the cube but outside the cylinder?`,
        answer: ans,
        distractors: [`${s ** 3} ${MINUS} ${kPi(s * s * h)}`, `${s ** 3} ${MINUS} ${kPi(rr * h)}`, `${6 * s * s} ${MINUS} ${kPi(rr * rr * h)}`, kPi(rr * rr * h)],
        explanation: `Cube: ${s}³ = ${s ** 3}. Cylinder: r = ${rr}, h = ${h}, V = π(${rr})²(${h}) = ${kPi(rr * rr * h)}. Difference: ${ans}. Trap: using the edge as the radius.`,
        check: valIs(s ** 3 - Math.PI * rr * rr * h),
      };
    },
  },
  {
    id: 'arv.waterRise', diff: 3,
    gen: (r) => {
      const l = r.int(4, 30), w = r.int(4, 20), a = r.int(2, 8);
      const rise = F(a ** 3, l * w);
      if (rise.d > 8 || l * w <= a * a) return null;
      return {
        prompt: `A rectangular tank with a base ${l} cm long and ${w} cm wide is partly filled with water. A solid metal cube with edge length ${a} cm is dropped in and is completely covered by the water. By how many centimeters does the water level rise?`,
        answer: N(rise), value: rise,
        distractors: [N(F(a * a, l * w)), N(F(a ** 3, l + w)), N(F(a, 1)), N(F(a ** 3, l * w * a))],
        explanation: `The displaced water equals the cube's volume: ${a}³ = ${a ** 3} cm³. Spread over the base ${l} × ${w} = ${l * w} cm²: rise = ${a ** 3}/${l * w} = ${N(rise)} cm (≈ ${D(rise.val(), 3)}). Trap: using the cube's face area instead of its volume.`,
        check: (s) => plug(s, (v) => eqz(v * l * w, a ** 3)),
      };
    },
  },
  {
    id: 'arv.equilateral', diff: 3, pGrid: 0,
    gen: (r) => {
      const s = r.int(1, 12) * 2;
      const giveP = r.chance(0.5);
      const A = F(s * s, 4);
      const fmtA = (k: Frac) => (k.isInt() ? `${k.n === 1 ? '' : k.n}√3` : `(${k.n}√3)/${k.d}`);
      return {
        prompt: giveP ? `An equilateral triangle has a perimeter of ${3 * s}. What is the area of the triangle?` : `An equilateral triangle has side length ${s}. What is its area?`,
        answer: fmtA(A),
        distractors: [fmtA(F(s * s, 2)), String(s * s / 2), fmtA(F(3 * s * s, 4)), fmtA(F(s, 2))],
        explanation: `${giveP ? `Side = ${3 * s}/3 = ${s}. ` : ''}Area of an equilateral triangle = (√3/4)s² = (√3/4)(${s * s}) = ${fmtA(A)}. (The height is ${s / 2}√3 from the 30-60-90 triangle.) Trap: using (1/2)s² as if it were a right triangle.`,
        check: valIs((Math.sqrt(3) / 4) * s * s),
      };
    },
  },
  {
    id: 'arv.pctDims', diff: 3,
    gen: (r) => {
      const p = r.pick([10, 20, 25, 30, 40, 50]), q = r.pick([10, 20, 25, 30, 40, 50]);
      const fac = (1 + p / 100) * (1 - q / 100);
      const change = Math.round((fac - 1) * 10000) / 100;
      if (change === 0) return null;
      const up = change > 0;
      return {
        prompt: `The length of a rectangle is increased by ${p}%, and its width is decreased by ${q}%. By what percent does the area of the rectangle ${up ? 'increase' : 'decrease'}?`,
        answer: D(Math.abs(change)), value: Math.abs(change),
        distractors: [String(Math.abs(p - q)), D(Math.abs(fac * 100), 2), D(Math.abs(p + q), 0), D(Math.abs(change) + 5, 2)],
        explanation: `New area = (${D(1 + p / 100)}L)(${D(1 - q / 100)}W) = ${D(fac, 4)}LW. That is a ${D(Math.abs(change))}% ${up ? 'increase' : 'decrease'}. Trap: subtracting the percents (${Math.abs(p - q)}%). Tip: try L = W = 10.`,
        check: (s) => plug(s, (v) => { const L = 10, W = 10, nA = L * (1 + p / 100) * W * (1 - q / 100); return eqz(v, Math.abs(nA - 100)); }),
      };
    },
  },
  {
    id: 'arv.triPrism', diff: 3,
    gen: (r) => {
      const [a, b, c] = triple(r, 3);
      const L = r.int(2, 20);
      const V = (a * b * L) / 2;
      const ctx = r.pick(['A tent', 'A wedge of cheese', 'A ramp', 'A doorstop', 'A glass prism']);
      return {
        prompt: `${ctx} is shaped like a right triangular prism. Each triangular end is a right triangle with legs ${a} and ${b} inches and hypotenuse ${c} inches, and the prism is ${L} inches long. What is the volume of the prism, in cubic inches?`,
        answer: String(V), value: V,
        distractors: [String(a * b * L), String((a * c * L) / 2), String(((a + b + c) * L)), String((a * b * c) / 2)],
        explanation: `Base area = (1/2)(${a})(${b}) = ${(a * b) / 2}. Volume = base area × length = ${(a * b) / 2} × ${L} = ${V}. Trap: using the hypotenuse ${c} as a leg, or forgetting the 1/2.`,
        check: (s) => plug(s, (v) => eqz(v, 0.5 * a * b * L)),
      };
    },
  },
];

// ============================== lines_angles_triangles ==============================
const lat: Template[] = [
  {
    id: 'lat.vertical', diff: 1,
    gen: (r) => {
      const x = r.int(15, 165);
      if (x === 90) return null;
      const ask = r.chance(0.5) ? 'adj' : 'vert';
      const val = ask === 'adj' ? 180 - x : x;
      return {
        prompt: `Two lines intersect at point P, forming four angles. One of the angles measures ${x}°. What is the measure, in degrees, of an angle ${ask === 'adj' ? 'adjacent to it (sharing one side)' : 'vertical to it (directly across from it)'}?`,
        answer: String(val), value: val,
        distractors: [String(ask === 'adj' ? x : 180 - x), String(90 - x > 0 ? 90 - x : x - 90), String(360 - x), String(2 * x > 180 ? 360 - 2 * x : 2 * x)],
        explanation: ask === 'adj' ? `Adjacent angles along a line are supplementary: 180 − ${x} = ${val}°.` : `Vertical angles are equal: ${x}°.` + ` Trap: mixing up vertical and adjacent angles.`,
        check: (s) => plug(s, (v) => eqz(v, ask === 'adj' ? 180 - x : x)),
      };
    },
  },
  {
    id: 'lat.triSum', diff: 1,
    gen: (r) => {
      const a = r.int(20, 100), b = r.int(15, 150 - a);
      const c = 180 - a - b;
      if (c <= 5) return null;
      const [P, Q, R] = r.pick(LETTERS);
      return {
        prompt: `In triangle ${P}${Q}${R}, the measure of angle ${P} is ${a}° and the measure of angle ${Q} is ${b}°. What is the measure, in degrees, of angle ${R}?`,
        answer: String(c), value: c,
        distractors: [String(a + b), String(360 - a - b), String(90 - Math.min(a, b)), String(c + 10)],
        explanation: `Angles in a triangle sum to 180°: 180 − ${a} − ${b} = ${c}°.`,
        check: (s) => plug(s, (v) => eqz(v + a + b, 180)),
      };
    },
  },
  {
    id: 'lat.parallel', diff: 1,
    gen: (r) => {
      const x = r.int(25, 155);
      if (x === 90) return null;
      const rel = r.pick(['alternate interior', 'corresponding', 'same-side interior', 'alternate exterior'] as const);
      const val = rel === 'same-side interior' ? 180 - x : x;
      return {
        prompt: `Lines ℓ and m are parallel and are cut by transversal t. Angles 1 and 2 are ${rel} angles formed by these lines. If the measure of angle 1 is ${x}°, what is the measure of angle 2, in degrees?`,
        answer: String(val), value: val,
        distractors: [String(rel === 'same-side interior' ? x : 180 - x), String(90 - (x % 90)), String(360 - x), String(val + 10)],
        explanation: `With parallel lines, ${rel === 'same-side interior' ? 'same-side interior angles are supplementary: 180 − ' + x + ' = ' + val + '°.' : `${rel} angles are congruent: ${x}°.`} Trap: ${rel === 'same-side interior' ? 'assuming they are equal' : 'assuming they add to 180°'}.`,
        check: (s) => plug(s, (v) => eqz(v, rel === 'same-side interior' ? 180 - x : x)),
      };
    },
  },
  {
    id: 'lat.isosceles', diff: 2,
    gen: (r) => {
      const [P, Q, R] = r.pick(LETTERS);
      const giveVertex = r.chance(0.5);
      const v = r.int(10, 160) * 1;
      if (giveVertex) {
        if (v % 2 !== 0) return null;
        const base = (180 - v) / 2;
        return {
          prompt: `In triangle ${P}${Q}${R}, ${P}${Q} = ${P}${R}, and the measure of angle ${P} is ${v}°. What is the measure, in degrees, of angle ${Q}?`,
          answer: String(base), value: base,
          distractors: [String(180 - v), String(v), String(90 - v / 2 + 10), String((180 - v) / 3)],
          explanation: `Equal sides ${P}${Q} and ${P}${R} mean the angles opposite them (${Q} and ${R}) are equal. So 2x + ${v} = 180 → x = ${base}°. Trap: thinking angle ${P} is one of the equal angles.`,
          check: (s) => plug(s, (x) => eqz(2 * x + v, 180)),
        };
      }
      const b = r.int(20, 85);
      const vert = 180 - 2 * b;
      return {
        prompt: `In isosceles triangle ${P}${Q}${R}, ${P}${Q} = ${P}${R}, and the measure of angle ${R} is ${b}°. What is the measure, in degrees, of angle ${P}?`,
        answer: String(vert), value: vert,
        distractors: [String(b), String(180 - b), String((180 - b) / 2 % 1 ? 180 - b - 10 : (180 - b) / 2), String(vert + 10)],
        explanation: `Angles ${Q} and ${R} are opposite the equal sides, so angle ${Q} = ${b}° too. Angle ${P} = 180 − 2(${b}) = ${vert}°. Trap: (180 − ${b})/2 treats angle ${R} as the vertex angle.`,
        check: (s) => plug(s, (x) => eqz(x + 2 * b, 180)),
      };
    },
  },
  {
    id: 'lat.exterior', diff: 2,
    gen: (r) => {
      const a = r.int(20, 90), b = r.int(20, 160 - a);
      const [P, Q, R] = r.pick(LETTERS);
      const ext = a + b;
      if (ext >= 180) return null;
      const askExt = r.chance(0.5);
      return {
        prompt: askExt ? `In triangle ${P}${Q}${R}, angle ${P} measures ${a}° and angle ${Q} measures ${b}°. Side ${Q}${R} is extended past ${R} to point S. What is the measure, in degrees, of angle ${P}${R}S?` : `In triangle ${P}${Q}${R}, side ${Q}${R} is extended past ${R} to point S. Angle ${P}${R}S measures ${ext}° and angle ${Q} measures ${b}°. What is the measure, in degrees, of angle ${P}?`,
        answer: String(askExt ? ext : a), value: askExt ? ext : a,
        distractors: askExt ? [String(180 - ext), String(180 - a), String(Math.abs(a - b)), String(360 - ext)] : [String(180 - ext), String(ext + b > 180 ? ext - b + 10 : ext + b), String(180 - b), String(a + 10)],
        explanation: `Exterior angle theorem: the exterior angle at ${R} equals the sum of the two remote interior angles (${P} and ${Q}). ${askExt ? `${a} + ${b} = ${ext}°.` : `${ext} − ${b} = ${a}°.`} Trap: ${180 - ext}° is the interior angle at ${R}.`,
        check: (s) => plug(s, (v) => askExt ? eqz(v, 180 - (180 - a - b)) : eqz(v + b, ext)),
      };
    },
  },
  {
    id: 'lat.similar', diff: 2,
    gen: (r) => {
      const [A, B, C] = r.pick(LETTERS);
      const k = F(r.int(1, 5), r.int(2, 6));
      if (k.val() >= 1) return null;
      const AB = k.d * r.int(1, 4), AD = k.mul(AB), DB = F(AB).sub(AD);
      const BC = k.d * r.int(1, 5) * 1, DE = k.mul(BC);
      const ask = r.chance(0.5) ? 'BC' : 'DE';
      return {
        prompt: `In triangle ${A}${B}${C}, point D lies on side ${A}${B} and point E lies on side ${A}${C} so that segment DE is parallel to side ${B}${C}. If AD = ${N(AD)}, DB = ${N(DB)}, and ${ask === 'BC' ? `DE = ${N(DE)}` : `${B}${C} = ${BC}`}, what is the length of ${ask === 'BC' ? `${B}${C}` : 'DE'}?`.replace(/AD =/, `${A}D =`).replace(/, DB =/, `, D${B} =`),
        answer: N(ask === 'BC' ? F(BC) : DE), value: ask === 'BC' ? F(BC) : DE,
        distractors: ask === 'BC' ? [N(DE.mul(AB).div(DB)), N(DE.add(DB)), N(DE.mul(AD).div(AB)), N(DE.mul(2))] : [N(F(BC).mul(AD).div(DB)), N(F(BC).sub(DB)), N(F(BC).mul(DB).div(AB)), N(F(BC, 2))],
        explanation: `DE ∥ ${B}${C} makes triangle ${A}DE similar to triangle ${A}${B}${C}. Ratio ${A}D/${A}${B} = ${N(AD)}/${N(AB)} = ${N(k)}, so DE = ${N(k)} × ${B}${C}. ${ask === 'BC' ? `${B}${C} = ${N(DE)} ÷ ${N(k)} = ${BC}.` : `DE = ${N(k)} × ${BC} = ${N(DE)}.`} Trap: using ${A}D/D${B} (${N(AD.div(DB))}) — compare with the WHOLE side ${A}${B} = ${N(AB)}.`,
        check: (s) => plug(s, (v) => ask === 'BC' ? eqz(DE.val() / v, AD.val() / (AD.val() + DB.val())) : eqz(v / BC, AD.val() / (AD.val() + DB.val()))),
      };
    },
  },
  {
    id: 'lat.polygon', diff: 2,
    gen: (r) => {
      const n = r.pick([5, 6, 8, 9, 10, 12, 15, 18, 20]);
      const ask = r.pick(['sum', 'each', 'n'] as const);
      const names2: Record<number, string> = { 5: 'pentagon', 6: 'hexagon', 8: 'octagon', 9: 'nonagon', 10: 'decagon', 12: 'dodecagon' };
      const nm = names2[n] ? `regular ${names2[n]} (${n} sides)` : `regular polygon with ${n} sides`;
      if (ask === 'n') {
        const each = 180 - 360 / n;
        return {
          prompt: `Each interior angle of a regular polygon measures ${D(each)}°. How many sides does the polygon have?`,
          answer: String(n), value: n,
          distractors: [D(360 / each, 2), D(180 / (180 - each), 2), String(n + 2), String(n - 1)],
          explanation: `Each exterior angle = 180 − ${D(each)} = ${D(360 / n)}°. Exterior angles of any polygon sum to 360°, so n = 360/${D(360 / n)} = ${n}.`,
          check: (s) => plug(s, (v) => Number.isInteger(v) && eqz(((v - 2) * 180) / v, each)),
        };
      }
      const val = ask === 'sum' ? (n - 2) * 180 : ((n - 2) * 180) / n;
      return {
        prompt: `What is the ${ask === 'sum' ? 'sum of the interior angle measures' : 'measure of each interior angle'}, in degrees, of a ${nm}?`,
        answer: D(val), value: val,
        distractors: ask === 'sum' ? [String(n * 180), String((n - 1) * 180), String(360), String((n - 2) * 90)] : [D(360 / n), D((n * 180) / n), D(((n - 1) * 180) / n), D(180 - 360 / n + 10)],
        explanation: `Interior angle sum = (n − 2)·180 = ${n - 2}·180 = ${(n - 2) * 180}°.${ask === 'each' ? ` Each of the ${n} equal angles: ${(n - 2) * 180}/${n} = ${D(val)}°.` : ''} Trap: using n·180.`,
        check: (s) => plug(s, (v) => eqz(v, ask === 'sum' ? 180 * n - 360 : 180 - 360 / n)),
      };
    },
  },
  {
    id: 'lat.similarArea', diff: 3,
    gen: (r) => {
      const a = r.int(1, 6), b = r.int(a + 1, 9);
      if (gcd(a, b) !== 1) return null;
      const [P, Q, R] = r.pick(LETTERS);
      const smallA = a * a * r.int(1, 8);
      const bigA = (smallA / (a * a)) * b * b;
      if (r.chance(0.5)) {
        return {
          prompt: `Triangle ${P}${Q}${R} is similar to triangle ${P}'${Q}'${R}', and the ratio of corresponding side lengths is ${a} : ${b}. If the area of triangle ${P}${Q}${R} is ${smallA}, what is the area of triangle ${P}'${Q}'${R}'?`,
          answer: String(bigA), value: bigA,
          distractors: [D((smallA * b) / a, 2), D((smallA * b ** 3) / a ** 3, 2), String(smallA + b - a), String(smallA * b)],
          explanation: `Areas of similar figures scale by the square of the side ratio: (${a === 1 ? b : `${b}/${a}`})² = ${a === 1 ? b * b : `${b * b}/${a * a}`}. So ${smallA} × ${a === 1 ? b * b : `${b * b}/${a * a}`} = ${bigA}. Trap: using ${b}/${a} directly.`,
          check: (s) => plug(s, (v) => eqz(v / smallA, (b / a) ** 2)),
        };
      }
      const s1 = r.int(2, 10) * a;
      const x = (s1 / a) * b;
      return {
        prompt: `Two similar triangles have areas of ${smallA} and ${bigA} square units. The shortest side of the smaller triangle has length ${s1}. What is the length of the shortest side of the larger triangle?`,
        answer: String(x), value: x,
        distractors: [D((s1 * bigA) / smallA, 2), D(s1 + Math.sqrt(bigA - smallA), 2), String(s1 * b), String(x + a)],
        explanation: `Area ratio ${smallA}:${bigA} = ${a * a}:${b * b}, so the side ratio is ${a}:${b}. Side = ${s1} × ${b}/${a} = ${x}. Trap: scaling the side by the area ratio.`,
        check: (s) => plug(s, (v) => eqz((v / s1) ** 2, bigA / smallA)),
      };
    },
  },
  {
    id: 'lat.triIneq', diff: 3, rangeAnswer: true,
    gen: (r) => {
      const a = r.int(3, 20), b = r.int(3, 20);
      if (a === b) return null;
      const lo = Math.abs(a - b), hi = a + b;
      const count = hi - lo - 1;
      if (r.chance(0.5)) {
        return {
          prompt: `Two sides of a triangle have lengths ${a} and ${b}. The third side has a length that is a whole number. How many different lengths are possible for the third side?`,
          answer: String(count), value: count,
          distractors: [String(count + 2), String(count + 1), String(hi - 1), String(hi)],
          explanation: `Triangle inequality: ${lo} < third side < ${hi}. Whole numbers from ${lo + 1} to ${hi - 1}: ${count} values. Trap: including the endpoints ${lo} and ${hi} (those make a flat "triangle").`,
          check: (s) => plug(s, (v) => { let c = 0; for (let x = 1; x < 100; x++) if (x + a > b && x + b > a && a + b > x) c++; return v === c; }),
        };
      }
      const good = r.int(lo + 1, hi - 1);
      return {
        prompt: `A triangle has two sides of lengths ${a} and ${b}. Which of the following could be the length of the third side?`,
        answer: String(good), order: 'sort',
        distractors: [String(hi), String(lo), String(hi + r.int(1, 5)), String(Math.max(1, lo - r.int(1, 3)))],
        explanation: `The third side must be between ${b > a ? b : a} − ${b > a ? a : b} = ${lo} and ${a} + ${b} = ${hi}, not including those values. Only ${good} fits.`,
        check: (s) => plug(s, (v) => v > lo && v < hi),
      };
    },
  },
  {
    id: 'lat.angleAlg', diff: 3,
    gen: (r) => {
      const relT = r.pick(['supplementary', 'vertical', 'alternate interior', 'same-side interior', 'complementary'] as const);
      const a = r.int(2, 7), c = r.int(2, 7);
      const b = r.int(-30, 40), d = r.int(-30, 40);
      // a x + b and c x + d satisfy relation
      const sumTo = relT === 'supplementary' || relT === 'same-side interior' ? 180 : relT === 'complementary' ? 90 : null;
      const x = sumTo !== null ? F(sumTo - b - d, a + c) : a === c ? null : F(d - b, a - c);
      if (!x || !x.isInt()) return null;
      const A1 = a * x.n + b, A2 = c * x.n + d;
      if (A1 <= 0 || A2 <= 0 || A1 >= 180 || A2 >= 180) return null;
      const ask = r.chance(0.5) ? 'x' : 'angle';
      const ex = (m: number, k: number) => `(${m}x${k === 0 ? '' : k > 0 ? ' + ' + k : ' ' + MINUS + ' ' + -k})°`;
      const context = relT === 'vertical' ? 'Two intersecting lines form vertical angles' : relT === 'alternate interior' || relT === 'same-side interior' ? `Two parallel lines are cut by a transversal, forming ${relT} angles` : `Two angles are ${relT}`;
      return {
        prompt: `${context} with measures ${ex(a, b)} and ${ex(c, d)}. What is the ${ask === 'x' ? 'value of x' : `measure, in degrees, of the angle with measure ${ex(a, b)}`}?`,
        answer: String(ask === 'x' ? x.n : A1), value: ask === 'x' ? x.n : A1,
        distractors: ask === 'x' ? [D(sumTo !== null ? (sumTo - b + d) / (a + c) : (d + b) / (a - c), 2), String(A1), D(sumTo !== null ? sumTo / (a + c) : (d - b) / (a + c), 2), String(x.n + 5)] : [String(A2 === A1 ? 180 - A1 : A2), String(x.n), String(180 - A1), String(A1 + 10)],
        explanation: `${sumTo !== null ? `The angles add to ${sumTo}°: ${a}x + ${b} + ${c}x + ${d} = ${sumTo}` : `The angles are equal: ${a}x + ${b} = ${c}x + ${d}`}, so x = ${x.n}. ${ask === 'angle' ? `The angle is ${a}(${x.n}) + ${b} = ${A1}°.` : ''} Trap: ${sumTo !== null ? 'setting the angles equal' : 'adding the angles to 180°'}.`.replace(/\+ -/g, MINUS + ' '),
        check: (s) => plug(s, (v) => { const xx = ask === 'x' ? v : (v - b) / a; const p = a * xx + b, q = c * xx + d; return sumTo !== null ? eqz(p + q, sumTo) : eqz(p, q); }),
      };
    },
  },
  {
    id: 'lat.midsegment', diff: 3,
    gen: (r) => {
      const [A, B, C] = r.pick(LETTERS);
      const side = r.int(4, 40);
      const askMid = r.chance(0.5);
      const xCoef = r.int(2, 5), k = r.int(1, 9);
      // midsegment DE = (1/2) BC ; use algebra: DE = x + k, BC = xCoef x + m
      const xv = r.int(2, 12), DE = xv + k, BCv = 2 * DE, m = BCv - xCoef * xv;
      if (askMid) {
        return {
          prompt: `In triangle ${A}${B}${C}, D is the midpoint of ${A}${B} and E is the midpoint of ${A}${C}. If ${B}${C} = ${side}, what is the length of DE?`,
          answer: N(F(side, 2)), value: F(side, 2),
          distractors: [N(side), N(side * 2), N(F(side, 3)), N(F(side, 4))],
          explanation: `A midsegment is parallel to the third side and half its length: DE = ${side}/2 = ${N(F(side, 2))}. (Triangle ${A}DE is similar to ${A}${B}${C} with ratio 1:2.)`,
          check: (s) => plug(s, (v) => eqz(2 * v, side)),
        };
      }
      return {
        prompt: `In triangle ${A}${B}${C}, D and E are the midpoints of sides ${A}${B} and ${A}${C}, respectively. If DE = x + ${k} and ${B}${C} = ${xCoef}x${m === 0 ? '' : m > 0 ? ' + ' + m : ' ' + MINUS + ' ' + -m}, what is the length of ${B}${C}?`,
        answer: String(BCv), value: BCv,
        distractors: [String(DE), String(xv), D(((m - k) / (1 - xCoef)) + k, 2), String(BCv + xCoef)],
        explanation: `${B}${C} = 2·DE: ${xCoef}x${m >= 0 ? ' + ' + m : ' ' + MINUS + ' ' + -m} = 2(x + ${k}) → x = ${xv}. So ${B}${C} = ${BCv}. Trap: answering x or DE.`,
        check: (s) => plug(s, (v) => { const xx = (v - m) / xCoef; return eqz(v, 2 * (xx + k)); }),
      };
    },
  },
];

// ============================== right_triangles_trig ==============================
type Tri = { A: string; B: string; C: string; a: number; b: number; c: number };
/** right angle at C; a = BC (opposite A), b = AC (opposite B), c = AB */
function rightTri(r: Rng, maxScale = 3): Tri {
  const [A, B, C] = r.pick(LETTERS);
  const [a, b, c] = triple(r, maxScale);
  return { A, B, C, a, b, c };
}
const triDesc = (t: Tri, show: ('a' | 'b' | 'c')[]) => `In right triangle ${t.A}${t.B}${t.C}, angle ${t.C} is a right angle${show.length ? ', ' : ''}${show.map((k) => (k === 'a' ? `${t.B}${t.C} = ${t.a}` : k === 'b' ? `${t.A}${t.C} = ${t.b}` : `${t.A}${t.B} = ${t.c}`)).join(', ').replace(/, ([^,]*)$/, ', and $1')}.`;
const RATIO = {
  sin: (t: Tri, at: 'A' | 'B') => (at === 'A' ? F(t.a, t.c) : F(t.b, t.c)),
  cos: (t: Tri, at: 'A' | 'B') => (at === 'A' ? F(t.b, t.c) : F(t.a, t.c)),
  tan: (t: Tri, at: 'A' | 'B') => (at === 'A' ? F(t.a, t.b) : F(t.b, t.a)),
};
const rtt: Template[] = [
  {
    id: 'rtt.whichRatio', diff: 1, pGrid: 0,
    gen: (r) => {
      const [A, B, C] = r.pick(LETTERS);
      const fn = r.pick(['sin', 'cos', 'tan'] as const), at = r.pick([A, B]);
      const other = at === A ? B : A;
      const opp = `${other}${C}`, adj = `${at}${C}`, hyp = `${A}${B}`;
      const ans = fn === 'sin' ? `${opp}/${hyp}` : fn === 'cos' ? `${adj}/${hyp}` : `${opp}/${adj}`;
      const all = [`${opp}/${hyp}`, `${adj}/${hyp}`, `${opp}/${adj}`, `${adj}/${opp}`, `${hyp}/${opp}`, `${hyp}/${adj}`];
      return {
        prompt: `In right triangle ${A}${B}${C}, angle ${C} is the right angle. Which expression is equal to ${fn}(${at})?`,
        answer: ans, distractors: r.shuffle(all.filter((x) => x !== ans)),
        explanation: `From angle ${at}: the opposite side is ${opp}, the adjacent leg is ${adj}, and the hypotenuse (across from the right angle) is ${hyp}. SOH-CAH-TOA: ${fn} = ${fn === 'sin' ? 'opposite/hypotenuse' : fn === 'cos' ? 'adjacent/hypotenuse' : 'opposite/adjacent'} = ${ans}. Trap: labeling sides from the wrong angle.`,
        check: (z) => {
          // coordinates: C at origin, at-vertex on x-axis, other vertex on y-axis
          const P: Record<string, [number, number]> = { [C]: [0, 0], [at]: [4, 0], [other]: [0, 3] };
          const len = (seg: string) => { const p1 = P[seg[0]], p2 = P[seg[1]]; return Math.hypot(p1[0] - p2[0], p1[1] - p2[1]); };
          const [u, v] = z.split('/');
          const ang = Math.atan2(3, 4);
          const want = fn === 'sin' ? Math.sin(ang) : fn === 'cos' ? Math.cos(ang) : Math.tan(ang);
          return approx(len(u) / len(v), want, 1e-9);
        },
      };
    },
  },
  {
    id: 'rtt.hyp', diff: 1,
    gen: (r) => {
      const t = rightTri(r, 4);
      return {
        prompt: r.pick([`${triDesc(t, ['a', 'b'])} What is the length of ${t.A}${t.B}?`, `A ladder leans against a vertical wall. The base of the ladder is ${t.a} feet from the wall, and the top touches the wall ${t.b} feet above the ground. How long is the ladder, in feet?`]),
        answer: String(t.c), value: t.c,
        distractors: [String(t.a + t.b), String(t.a * t.a + t.b * t.b), D(Math.sqrt(Math.abs(t.b * t.b - t.a * t.a)), 2), String(t.c + 1)],
        explanation: `Pythagorean theorem: c² = ${t.a}² + ${t.b}² = ${t.a * t.a} + ${t.b * t.b} = ${t.c * t.c}, so c = ${t.c}. Trap: adding the legs (${t.a + t.b}) or forgetting the square root (${t.c * t.c}).`,
        check: (s) => plug(s, (v) => eqz(v * v, t.a ** 2 + t.b ** 2)),
      };
    },
  },
  {
    id: 'rtt.leg', diff: 1,
    gen: (r) => {
      const t = rightTri(r, 4);
      const ctx = r.chance(0.5);
      return {
        prompt: ctx ? `A ${t.c}-foot wire runs from the top of a vertical pole to a stake in the ground ${t.a} feet from the base of the pole. How tall is the pole, in feet?` : `${triDesc(t, ['a', 'c'])} What is the length of ${t.A}${t.C}?`,
        answer: String(t.b), value: t.b,
        distractors: [String(t.c - t.a), D(Math.sqrt(t.c ** 2 + t.a ** 2), 2), String(t.c * t.c - t.a * t.a), String(t.b + 2)],
        explanation: `leg² = hypotenuse² − other leg² = ${t.c * t.c} − ${t.a * t.a} = ${t.b * t.b}, so the leg is ${t.b}. Trap: subtracting lengths without squaring (${t.c - t.a}).`,
        check: (s) => plug(s, (v) => eqz(v * v + t.a ** 2, t.c ** 2)),
      };
    },
  },
  {
    id: 'rtt.ratio', diff: 1,
    gen: (r) => {
      const t = rightTri(r, 3);
      const fn = r.pick(['sin', 'cos', 'tan'] as const), at = r.pick(['A', 'B'] as const);
      const v = RATIO[fn](t, at);
      const angle = at === 'A' ? t.A : t.B;
      return {
        prompt: `${triDesc(t, ['a', 'b', 'c'])} What is the value of ${fn}(${angle})?`,
        answer: N(v), value: v,
        distractors: [N(RATIO[fn === 'sin' ? 'cos' : fn === 'cos' ? 'sin' : 'tan'](t, fn === 'tan' ? (at === 'A' ? 'B' : 'A') : at)), N(F(v.d, v.n)), N(RATIO[fn](t, at === 'A' ? 'B' : 'A').eq(v) ? F(1) : RATIO[fn](t, at === 'A' ? 'B' : 'A')), N(fn === 'tan' ? RATIO.sin(t, at) : RATIO.tan(t, at))],
        explanation: `SOH-CAH-TOA from angle ${angle}: ${fn === 'sin' ? 'opposite/hypotenuse' : fn === 'cos' ? 'adjacent/hypotenuse' : 'opposite/adjacent'}. Opposite ${angle} is ${at === 'A' ? `${t.B}${t.C} = ${t.a}` : `${t.A}${t.C} = ${t.b}`}, adjacent is ${at === 'A' ? `${t.A}${t.C} = ${t.b}` : `${t.B}${t.C} = ${t.a}`}, hypotenuse ${t.A}${t.B} = ${t.c}. So ${fn}(${angle}) = ${N(v)}. Trap: using the sides from the other acute angle.`,
        check: (s) => plug(s, (x) => { const angA = Math.atan2(t.a, t.b); const ang = at === 'A' ? angA : Math.PI / 2 - angA; const f = fn === 'sin' ? Math.sin : fn === 'cos' ? Math.cos : Math.tan; return approx(x, f(ang), 1e-9); }),
      };
    },
  },
  {
    id: 'rtt.surd', diff: 2, pGrid: 0,
    gen: (r) => {
      const a = r.int(1, 12), b = r.int(1, 12);
      const findHyp = r.chance(0.5);
      const t = { A: 'A', B: 'B', C: 'C' };
      const [A, B, C] = r.pick(LETTERS); void t;
      if (findHyp) {
        const sq = a * a + b * b;
        if (Number.isInteger(Math.sqrt(sq))) return null;
        return {
          prompt: `In right triangle ${A}${B}${C}, angle ${C} is a right angle, ${A}${C} = ${a}, and ${B}${C} = ${b}. What is the length of ${A}${B}?`,
          answer: rad(1, sq),
          distractors: [String(a + b), rad(1, Math.abs(a * a - b * b) || sq + 1), rad(1, sq * 2), String(sq)],
          explanation: `${A}${B}² = ${a}² + ${b}² = ${sq}, so ${A}${B} = √${sq}${rad(1, sq) !== '√' + sq ? ` = ${rad(1, sq)}` : ''}. Trap: adding the legs.`,
          check: (s) => approx(valOf(s) ** 2, sq),
        };
      }
      const c = Math.max(a, b) + r.int(1, 6), l = Math.min(a, b);
      const sq = c * c - l * l;
      if (Number.isInteger(Math.sqrt(sq))) return null;
      return {
        prompt: `A right triangle has a hypotenuse of length ${c} and one leg of length ${l}. What is the length of the other leg?`,
        answer: rad(1, sq),
        distractors: [rad(1, c * c + l * l), String(c - l), rad(1, c + l), String(sq)],
        explanation: `Other leg² = ${c}² − ${l}² = ${sq}, so the leg is √${sq}${rad(1, sq) !== '√' + sq ? ` = ${rad(1, sq)}` : ''}. Trap: adding the squares (that would find a hypotenuse).`,
        check: (s) => approx(valOf(s) ** 2 + l * l, c * c),
      };
    },
  },
  {
    id: 'rtt.otherRatio', diff: 2,
    gen: (r) => {
      const t = rightTri(r, 1);
      const given = r.pick(['sin', 'cos', 'tan'] as const);
      const want = r.pick((['sin', 'cos', 'tan'] as const).filter((f) => f !== given));
      const at = r.pick(['A', 'B'] as const), other = at === 'A' ? 'B' : 'A';
      const wantAt = r.chance(0.35) ? other : at;
      const gv = RATIO[given](t, at), wv = RATIO[want](t, wantAt);
      const angle = (z: 'A' | 'B') => (z === 'A' ? t.A : t.B);
      return {
        prompt: `In right triangle ${t.A}${t.B}${t.C}, angle ${t.C} is a right angle and ${given}(${angle(at)}) = ${N(gv)}. What is the value of ${want}(${angle(wantAt)})?`,
        answer: N(wv), value: wv,
        distractors: [N(F(wv.d, wv.n)), N(gv), N(RATIO[want](t, wantAt === 'A' ? 'B' : 'A')), N(F(1).sub(gv).abs().eq(0) ? F(1, 2) : F(1).sub(gv))],
        explanation: `Build the triangle: ${given}(${angle(at)}) = ${N(gv)} matches sides ${t.a}, ${t.b}, ${t.c} (a ${[t.a, t.b, t.c].join('-')} right triangle). From angle ${angle(wantAt)}, ${want} = ${want === 'sin' ? 'opposite/hypotenuse' : want === 'cos' ? 'adjacent/hypotenuse' : 'opposite/adjacent'} = ${N(wv)}.${wantAt !== at ? ` Shortcut: for complementary angles, sin of one = cos of the other.` : ''} Trap: mixing up opposite and adjacent.`,
        check: (s) => plug(s, (x) => { const g = gv.val(); let angA: number; const base = given === 'sin' ? Math.asin(g) : given === 'cos' ? Math.acos(g) : Math.atan(g); angA = at === 'A' ? base : Math.PI / 2 - base; const ang = wantAt === 'A' ? angA : Math.PI / 2 - angA; const f = want === 'sin' ? Math.sin : want === 'cos' ? Math.cos : Math.tan; return approx(x, f(ang), 1e-9); }),
      };
    },
  },
  {
    id: 'rtt.45', diff: 2, pGrid: 0,
    gen: (r) => {
      const giveLeg = r.chance(0.5);
      const k = r.int(1, 15);
      const legIsRad = r.chance(0.35);
      if (giveLeg) {
        const leg = legIsRad ? `${k}√2` : String(k);
        const hyp = legIsRad ? String(2 * k) : rad(k, 2);
        return {
          prompt: `An isosceles right triangle has legs of length ${leg}. What is the length of its hypotenuse?`,
          answer: hyp,
          distractors: legIsRad ? [`${2 * k}√2`, String(k), `${k}√3`] : [`${k}√3`, String(2 * k), rad(1, k) === String(k) ? `${k + 1}√2` : rad(1, k)],
          explanation: `45°-45°-90° triangle: hypotenuse = leg × √2 = ${leg} × √2 = ${hyp}. Trap: using √3 (that's for 30-60-90).`,
          check: (s) => approx(valOf(s), (legIsRad ? k * Math.SQRT2 : k) * Math.SQRT2),
        };
      }
      const hyp = legIsRad ? `${k}√2` : String(2 * k);
      const leg = legIsRad ? String(k) : rad(k, 2);
      return {
        prompt: `In triangle ${r.pick(['PQR', 'ABC', 'XYZ'])}, two angles each measure 45°, and the side opposite the 90° angle has length ${hyp}. What is the length of each of the other two sides?`,
        answer: leg,
        distractors: legIsRad ? [`${k}√2`, String(k * 2), `${k}√3`] : [String(k), `${2 * k}√2`, `${k}√3`],
        explanation: `In a 45°-45°-90° triangle, leg = hypotenuse/√2 = ${hyp}/√2 = ${leg}. Trap: dividing by 2 instead of √2.`,
        check: (s) => approx(valOf(s) * Math.SQRT2, legIsRad ? k * Math.SQRT2 : 2 * k),
      };
    },
  },
  {
    id: 'rtt.30', diff: 2, pGrid: 0,
    gen: (r) => {
      const s = r.int(1, 12);
      const give = r.pick(['short', 'hyp', 'long'] as const);
      const want = r.pick((['short', 'hyp', 'long'] as const).filter((w) => w !== give));
      const len = { short: s, hyp: 2 * s, long: s * Math.sqrt(3) };
      const disp = { short: String(s), hyp: String(2 * s), long: rad(s, 3) };
      const where = { short: 'opposite the 30° angle', hyp: 'opposite the 90° angle', long: 'opposite the 60° angle' };
      const wrong = (w: keyof typeof len) => [rad(s, 2), w === 'long' ? String(2 * s) : rad(2 * s, 3), w === 'hyp' ? rad(s, 3) : String(4 * s), w === 'short' ? rad(2 * s, 3) : String(s * 3)];
      return {
        prompt: `In a triangle with angles 30°, 60°, and 90°, the side ${where[give]} has length ${disp[give]}. What is the length of the side ${where[want]}?`,
        answer: disp[want],
        distractors: wrong(want).filter((d) => d !== disp[want]).concat([disp[give]]),
        explanation: `30°-60°-90° sides are in ratio 1 : √3 : 2 (short : long : hypotenuse). Here the short leg is ${s}, so long leg = ${rad(s, 3)} and hypotenuse = ${2 * s}. Answer: ${disp[want]}. Trap: putting √3 on the short leg or doubling the wrong side.`,
        check: (z) => approx(valOf(z), len[want]),
      };
    },
  },
  {
    id: 'rtt.complement', diff: 2,
    gen: (r) => {
      const a = r.int(1, 6), b = r.int(-20, 30), c = r.int(1, 6), d = r.int(-20, 30);
      const k = F(90 - b - d, a + c);
      if (!k.isInt() || k.n <= 0) return null;
      const A1 = a * k.n + b, A2 = c * k.n + d;
      if (A1 <= 0 || A2 <= 0) return null;
      const f1 = r.pick(['sin', 'cos']), f2 = f1 === 'sin' ? 'cos' : 'sin';
      const ex = (m: number, n: number) => `(${m === 1 ? '' : m}k${n === 0 ? '' : n > 0 ? ' + ' + n : ' ' + MINUS + ' ' + -n})°`;
      if (r.chance(0.4)) {
        const val = r.pick([0.6, 0.28, 0.8, 0.96, 0.47, 0.72, 0.35, 0.53]);
        return {
          prompt: `In a right triangle, the two acute angles measure x° and y°. If ${f1}(x°) = ${val}, what is the value of ${f2}(y°)?`,
          answer: String(val), value: val,
          distractors: [D(1 - val, 2), D(1 / val, 2), D(Math.sqrt(1 - val * val), 2), D(val / 2, 2)],
          explanation: `x and y are complementary (x + y = 90), and ${f1}(x°) = ${f2}((90 − x)°) = ${f2}(y°). So ${f2}(y°) = ${val}. Trap: computing 1 − ${val} — no identity is needed here.`,
          check: (z: string) => plug(z, (v) => { const xx = f1 === 'sin' ? Math.asin(val) : Math.acos(val); const yy = Math.PI / 2 - xx; return approx(v, f2 === 'sin' ? Math.sin(yy) : Math.cos(yy), 1e-9); }),
        };
      }
      return {
        prompt: `${f1}${ex(a, b)} = ${f2}${ex(c, d)}\nIn the given equation, both angle measures are between 0° and 90°. What is the value of k?`,
        answer: String(k.n), value: k.n,
        distractors: [D((90 - b + d) / (a + c), 2), D((d - b) / (a - c || 1), 2), D(180 / (a + c), 2), String(k.n + 3)],
        explanation: `sin(θ) = cos(90° − θ), so the two angles must add to 90°: ${a}k + ${b} + ${c}k + ${d} = 90 → ${a + c}k = ${90 - b - d} → k = ${k.n}. Check: ${A1}° + ${A2}° = 90° ✔. Trap: setting the angles equal.`.replace(/\+ -/g, MINUS + ' '),
        check: (s) => plug(s, (v) => { const t1 = ((a * v + b) * Math.PI) / 180, t2 = ((c * v + d) * Math.PI) / 180; return approx(f1 === 'sin' ? Math.sin(t1) : Math.cos(t1), f2 === 'sin' ? Math.sin(t2) : Math.cos(t2), 1e-9); }),
      };
    },
  },
  {
    id: 'rtt.similarRatio', diff: 2,
    gen: (r) => {
      const t = rightTri(r, 1);
      const k = r.int(2, 5);
      const [D1, E1, F1] = r.pick(LETTERS.filter((l) => !l.includes(t.A)));
      const fn = r.pick(['sin', 'cos', 'tan'] as const), at = r.pick(['A', 'B'] as const);
      const corr = at === 'A' ? D1 : E1;
      const v = RATIO[fn](t, at);
      return {
        prompt: `Right triangle ${t.A}${t.B}${t.C} is similar to right triangle ${D1}${E1}${F1}, where ${t.A} corresponds to ${D1}, ${t.B} to ${E1}, and the right angle ${t.C} to ${F1}. In triangle ${D1}${E1}${F1}, ${E1}${F1} = ${t.a * k}, ${D1}${F1} = ${t.b * k}, and ${D1}${E1} = ${t.c * k}. What is the value of ${fn}(${at === 'A' ? t.A : t.B})?`,
        answer: N(v), value: v,
        distractors: [N(F(v.d, v.n)), N(RATIO[fn](t, at === 'A' ? 'B' : 'A')), N(v.mul(k)), N(fn === 'tan' ? RATIO.cos(t, at) : RATIO.tan(t, at))],
        explanation: `Similar triangles have equal corresponding angles, so ${fn}(${at === 'A' ? t.A : t.B}) = ${fn}(${corr}). In ${D1}${E1}${F1}: ${fn}(${corr}) = ${fn === 'sin' ? 'opposite/hypotenuse' : fn === 'cos' ? 'adjacent/hypotenuse' : 'opposite/adjacent'} = ${N(v)} (the scale factor ${k} cancels). Trap: multiplying the ratio by the scale factor.`,
        check: (s) => plug(s, (x) => { const opp = at === 'A' ? t.a * k : t.b * k, adj = at === 'A' ? t.b * k : t.a * k, hyp = t.c * k; return eqz(x, fn === 'sin' ? opp / hyp : fn === 'cos' ? adj / hyp : opp / adj); }),
      };
    },
  },
  {
    id: 'rtt.radians', diff: 2,
    gen: (r) => {
      const deg = r.pick([30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330, 36, 72, 18, 20, 40, 80, 100, 160, 200]);
      const k = F(deg, 180);
      const toRad = r.chance(0.6);
      if (toRad) {
        return {
          prompt: `An angle measures ${deg}°. What is its measure in radians? (The answer can be written as kπ; what is the value of k?)`.replace(' (The answer can be written as kπ; what is the value of k?)', r.chance(0.5) ? ' Express your answer as kπ and give the value of k.' : ' If the measure is kπ radians, what is the value of k?'),
          answer: N(k), value: k,
          distractors: [N(F(180, deg)), N(F(deg, 360)), N(F(deg, 90)), N(F(deg, 18).div(10).eq(k) ? F(deg) : F(deg, 18))],
          explanation: `Multiply by π/180: ${deg} × π/180 = ${kPi(k)}, so k = ${N(k)}. Trap: multiplying by 180/π instead.`,
          check: (s) => plug(s, (v) => eqz(v * Math.PI, (deg * Math.PI) / 180)),
        };
      }
      return {
        prompt: `An angle measures ${kPi(k)} radians. What is its measure in degrees?`,
        answer: String(deg), value: deg,
        distractors: [D(k.val(), 3), D(deg / 2, 1), String(360 - deg), D(k.val() * 360, 1) === String(deg) ? String(deg + 30) : D(k.val() * 360, 1)],
        explanation: `π radians = 180°, so ${kPi(k)} = ${N(k)} × 180° = ${deg}°. Trap: replacing π with 360°.`,
        check: (s) => plug(s, (v) => eqz((v * Math.PI) / 180, k.val() * Math.PI)),
      };
    },
  },
  {
    id: 'rtt.altitude', diff: 3,
    gen: (r) => {
      const p = r.pick([1, 2, 3, 4, 4, 9, 8, 16, 5, 6]), q = r.pick([4, 9, 16, 25, 2, 8, 18, 36, 20, 24]);
      const h = Math.sqrt(p * q);
      if (!Number.isInteger(h) || p === q) return null;
      const [A, B, C] = r.pick(LETTERS);
      const ask = r.pick(['h', 'leg'] as const);
      const leg = Math.sqrt(p * (p + q));
      if (ask === 'leg' && !Number.isInteger(leg)) return null;
      return {
        prompt: `In right triangle ${A}${B}${C}, angle ${C} is a right angle. The altitude from ${C} meets hypotenuse ${A}${B} at point D. If ${A}D = ${p} and D${B} = ${q}, what is the length of ${ask === 'h' ? `${C}D` : `${A}${C}`}?`,
        answer: String(ask === 'h' ? h : leg), value: ask === 'h' ? h : leg,
        distractors: ask === 'h' ? [D((p + q) / 2, 2), String(p * q), D(Math.sqrt(p * p + q * q), 2), String(h + 1)] : [String(h), D(Math.sqrt(q * (p + q)), 2), String(p + q), D(Math.sqrt(p * q + p), 2)],
        explanation: `The altitude to the hypotenuse creates three similar right triangles. ${ask === 'h' ? `So ${A}D/${C}D = ${C}D/D${B}, giving ${C}D² = ${p} × ${q} = ${p * q} and ${C}D = ${h}.` : `So ${A}D/${A}${C} = ${A}${C}/${A}${B}, giving ${A}${C}² = ${p} × ${p + q} = ${p * (p + q)} and ${A}${C} = ${leg}.`} Trap: averaging the two segments.`,
        check: (s) => plug(s, (v) => { const hh = Math.sqrt(p * q); return ask === 'h' ? eqz(v, hh) : eqz(v * v, p * p + hh * hh); }),
      };
    },
  },
  {
    id: 'rtt.context', diff: 3, pGrid: 0,
    gen: (r) => {
      const L = r.int(6, 40), th = r.int(15, 75);
      const ctx = r.pick([
        { s: `A ${L}-foot ladder leans against a vertical wall, making an angle of ${th}° with the level ground.`, q: 'the height, in feet, that the top of the ladder reaches up the wall', fn: 'sin', other: 'cos' },
        { s: `A ${L}-foot ladder leans against a vertical wall, making an angle of ${th}° with the level ground.`, q: 'the distance, in feet, from the base of the ladder to the wall', fn: 'cos', other: 'sin' },
        { s: `A kite string ${L} meters long is pulled tight and makes an angle of ${th}° with the level ground.`, q: 'the height, in meters, of the kite above the point where the string is held', fn: 'sin', other: 'cos' },
        { s: `A ramp ${L} feet long rises at an angle of ${th}° from the horizontal ground.`, q: 'the horizontal distance, in feet, covered by the ramp', fn: 'cos', other: 'sin' },
      ]);
      const ans = `${L}${ctx.fn}(${th}°)`;
      return {
        prompt: `${ctx.s} Which expression represents ${ctx.q}?`,
        answer: ans,
        distractors: [`${L}${ctx.other}(${th}°)`, `${L}tan(${th}°)`, `${L}/${ctx.fn}(${th}°)`, `${L}/tan(${th}°)`],
        explanation: `The ${L}-unit length is the hypotenuse. The side you want is ${ctx.fn === 'sin' ? 'opposite' : 'adjacent to'} the ${th}° angle, so use ${ctx.fn === 'sin' ? 'sin = opposite/hypotenuse' : 'cos = adjacent/hypotenuse'}: side = ${ans}. Trap: using ${ctx.other} (the other leg) or tan (needs two legs).`,
        check: (s) => approx(evSafe(s), L * (ctx.fn === 'sin' ? Math.sin((th * Math.PI) / 180) : Math.cos((th * Math.PI) / 180)), 1e-9),
      };
    },
  },
  {
    id: 'rtt.unitCircle', diff: 3, pGrid: 0,
    gen: (r) => {
      const angles = [[1, 6], [1, 4], [1, 3], [2, 3], [3, 4], [5, 6], [7, 6], [5, 4], [4, 3], [5, 3], [7, 4], [11, 6]];
      const [n, d] = r.pick(angles);
      const fn = r.pick(['sin', 'cos'] as const);
      const val = fn === 'sin' ? Math.sin((n * Math.PI) / d) : Math.cos((n * Math.PI) / d);
      const forms = ['1/2', `${MINUS}1/2`, '√2/2', `${MINUS}√2/2`, '√3/2', `${MINUS}√3/2`];
      const ans = forms.find((f) => approx(valOf(f.replace(MINUS, '-')), val))!;
      if (!ans) return null;
      const absA = ans.replace(MINUS, '');
      const ds = forms.filter((f) => f !== ans && (f.replace(MINUS, '') === absA || r.chance(0.4)));
      return {
        prompt: `What is the value of ${fn}(${n === 1 ? '' : n}π/${d})?`,
        answer: ans,
        distractors: r.shuffle(ds),
        explanation: `${n === 1 ? '' : n}π/${d} radians = ${(n * 180) / d}°. Its reference angle is ${Math.min(((n * 180) / d) % 180, 180 - (((n * 180) / d) % 180))}°, and in that quadrant ${fn} is ${val > 0 ? 'positive' : 'negative'}. So ${fn}(${n === 1 ? '' : n}π/${d}) = ${ans}. Trap: getting the sign wrong for the quadrant. Desmos: type ${fn}(${n}π/${d}) (radian mode) to check.`,
        check: (s) => approx(valOf(s.replace(MINUS, '-')), val, 1e-9),
      };
    },
  },
  {
    id: 'rtt.equilateral', diff: 3, pGrid: 0,
    gen: (r) => {
      const s = r.int(1, 12) * 2;
      const ask = r.chance(0.5) ? 'h' : 'side';
      if (ask === 'h') {
        return {
          prompt: `An equilateral triangle has side length ${s}. What is the height of the triangle (the distance from a vertex to the opposite side)?`,
          answer: rad(s / 2, 3),
          distractors: [rad(s, 3), String(s / 2), rad(s / 2, 2), String(s)],
          explanation: `The height splits the triangle into two 30°-60°-90° triangles with hypotenuse ${s} and short leg ${s / 2}. The height is the long leg: ${s / 2}√3. Trap: using the full side as the short leg.`,
          check: (z) => approx(valOf(z), (s / 2) * Math.sqrt(3)),
        };
      }
      const h = s / 2;
      return {
        prompt: `The height of an equilateral triangle is ${rad(h, 3)}. What is the side length of the triangle?`,
        answer: String(s),
        distractors: [String(h), rad(s, 3), String(s * 2), rad(h, 2)],
        explanation: `Height = (√3/2)·side. So side = ${rad(h, 3)} ÷ (√3/2) = ${s}. (30-60-90: long leg ${rad(h, 3)} ↔ short leg ${h} ↔ hypotenuse ${s}.)`,
        check: (z) => approx(valOf(z) * Math.sqrt(3) / 2, h * Math.sqrt(3)),
      };
    },
  },
  {
    id: 'rtt.isoTrig', diff: 3,
    gen: (r) => {
      const [a, b, c] = triple(r, 2); // half-base a, height b, equal sides c
      const [P, Q, R] = r.pick(LETTERS);
      const fn = r.pick(['sin', 'cos', 'tan'] as const);
      const v = fn === 'sin' ? F(b, c) : fn === 'cos' ? F(a, c) : F(b, a);
      return {
        prompt: `In isosceles triangle ${P}${Q}${R}, ${P}${Q} = ${P}${R} = ${c} and ${Q}${R} = ${2 * a}. What is the value of ${fn}(${Q})?`,
        answer: N(v), value: v,
        distractors: [N(fn === 'sin' ? F(a, c) : fn === 'cos' ? F(b, c) : F(a, b)), N(fn === 'cos' ? F(2 * a, c) : F(c, b)), N(F(b, 2 * a)), N(F(v.d, v.n))],
        explanation: `Drop the altitude from ${P} to ${Q}${R}; it bisects ${Q}${R}, making a right triangle with hypotenuse ${c}, base ${a}, and height √(${c}² − ${a}²) = ${b}. From angle ${Q}: ${fn} = ${fn === 'sin' ? `${b}/${c}` : fn === 'cos' ? `${a}/${c}` : `${b}/${a}`}${(fn === 'sin' ? gcd(b, c) : fn === 'cos' ? gcd(a, c) : gcd(b, a)) > 1 ? ` = ${N(v)}` : ''}. Trap: using the whole base ${2 * a} instead of half.`,
        check: (s) => plug(s, (x) => { const ang = Math.acos(a / c); return approx(x, fn === 'sin' ? Math.sin(ang) : fn === 'cos' ? Math.cos(ang) : Math.tan(ang), 1e-9); }),
      };
    },
  },
  {
    id: 'rtt.tanScale', diff: 3,
    gen: (r) => {
      const t = rightTri(r, 1);
      const k = r.int(2, 6);
      const given = r.pick(['tan', 'sin', 'cos'] as const);
      const gv = RATIO[given](t, 'A');
      const giveSide = r.pick(['c', 'a', 'b'] as const);
      const want = r.pick((['a', 'b', 'c'] as const).filter((w) => w !== giveSide));
      const sideName = { a: `${t.B}${t.C}`, b: `${t.A}${t.C}`, c: `${t.A}${t.B}` };
      const val = t[want] * k;
      return {
        prompt: `In right triangle ${t.A}${t.B}${t.C}, angle ${t.C} is a right angle and ${given}(${t.A}) = ${N(gv)}. If ${sideName[giveSide]} = ${t[giveSide] * k}, what is the length of ${sideName[want]}?`,
        answer: String(val), value: val,
        distractors: [String(t[want]), String(t[giveSide] * k + (t[want] - t[giveSide])), D((t[giveSide] * k * t[giveSide]) / t[want], 2), String(t[3 - ['a', 'b', 'c'].indexOf(want) - ['a', 'b', 'c'].indexOf(giveSide) === 0 ? 'a' : (['a', 'b', 'c'] as const)[3 - ['a', 'b', 'c'].indexOf(want) - ['a', 'b', 'c'].indexOf(giveSide)]] * k)],
        explanation: `${given}(${t.A}) = ${N(gv)} means the sides are in the ratio ${t.a} : ${t.b} : ${t.c} (${sideName.a} : ${sideName.b} : ${sideName.c}). Since ${sideName[giveSide]} = ${t[giveSide] * k} = ${k} × ${t[giveSide]}, scale by ${k}: ${sideName[want]} = ${k} × ${t[want]} = ${val}. Trap: answering the unscaled ratio value ${t[want]}.`,
        check: (s) => plug(s, (v) => { const ang = given === 'tan' ? Math.atan(gv.val()) : given === 'sin' ? Math.asin(gv.val()) : Math.acos(gv.val()); const known = t[giveSide] * k; const hyp = giveSide === 'c' ? known : giveSide === 'a' ? known / Math.sin(ang) : known / Math.cos(ang); const w = want === 'c' ? hyp : want === 'a' ? hyp * Math.sin(ang) : hyp * Math.cos(ang); return approx(v, w, 1e-9); }),
      };
    },
  },
  {
    id: 'rtt.cosB', diff: 2,
    gen: (r) => {
      const t = rightTri(r, 1);
      const k = r.int(2, 5);
      const fn = r.pick(['sin', 'cos'] as const);
      const gv = RATIO[fn](t, 'B');
      const want = fn === 'cos' ? 'a' : 'b';
      const sideName = want === 'a' ? `${t.B}${t.C}` : `${t.A}${t.C}`;
      const val = t[want] * k;
      return {
        prompt: `In triangle ${t.A}${t.B}${t.C}, angle ${t.C} is a right angle, ${fn}(${t.B}) = ${N(gv)}, and ${t.A}${t.B} = ${t.c * k}. What is the length of ${sideName}?`,
        answer: String(val), value: val,
        distractors: [String(t[want === 'a' ? 'b' : 'a'] * k), String(t[want]), D((t.c * k) / gv.val(), 2), String(t.c * k - val)],
        explanation: `${fn}(${t.B}) = ${fn === 'cos' ? 'adjacent' : 'opposite'}/hypotenuse = ${sideName}/${t.A}${t.B}. So ${sideName} = ${N(gv)} × ${t.c * k} = ${val}. Trap: finding the other leg.`,
        check: (s) => plug(s, (v) => eqz(v / (t.c * k), gv.val())),
      };
    },
  },
];

// ============================== circles ==============================
const circEq = (h: number, k: number, rr2: number) => `${h === 0 ? 'x²' : `(${shift('x', h)})²`} + ${k === 0 ? 'y²' : `(${shift('y', k)})²`} = ${rr2}`;
const cir: Template[] = [
  {
    id: 'cir.basic', diff: 1,
    gen: (r) => {
      const rr = r.int(1, 20), giveD = r.chance(0.5), ask = r.pick(['area', 'circ'] as const);
      const k = ask === 'area' ? rr * rr : 2 * rr;
      const ctx = r.pick(['A circular rug', 'A round tabletop', 'A circular pond', 'A pizza', 'A circular garden', 'A coin']);
      return {
        prompt: `${ctx} has a ${giveD ? `diameter of ${2 * rr}` : `radius of ${rr}`} inches. Its ${ask === 'area' ? 'area is kπ square inches' : 'circumference is kπ inches'}. What is the value of k?`,
        answer: String(k), value: k,
        distractors: ask === 'area' ? [String(4 * rr * rr), String(2 * rr), String(rr), String(rr * rr * 2)] : [String(rr * rr), String(rr), String(4 * rr), String(2 * rr * rr)],
        explanation: `${giveD ? `r = ${2 * rr}/2 = ${rr}. ` : ''}${ask === 'area' ? `A = πr² = ${rr * rr}π` : `C = 2πr = ${2 * rr}π`}, so k = ${k}. Trap: ${giveD ? 'using the diameter as the radius' : ask === 'area' ? 'using 2πr' : 'using πr²'}.`,
        check: (s) => plug(s, (v) => eqz(v, ask === 'area' ? rr ** 2 : 2 * rr)),
      };
    },
  },
  {
    id: 'cir.eqCenter', diff: 1,
    gen: (r) => {
      const h = r.int(-9, 9), k = r.int(-9, 9), rr = r.int(1, 12);
      const ask = r.pick(['center', 'radius'] as const);
      const eq = circEq(h, k, rr * rr);
      if (ask === 'radius') {
        return {
          prompt: `The equation of a circle in the xy-plane is ${eq}. What is the radius of the circle?`,
          answer: String(rr), value: rr,
          distractors: [String(rr * rr), String(2 * rr), D(rr * rr / 2, 1), String(Math.abs(h) + Math.abs(k) || rr + 1)],
          explanation: `Standard form (x − h)² + (y − k)² = r². Here r² = ${rr * rr}, so r = ${rr}. Trap: answering r² = ${rr * rr}.`,
          check: (s) => plug(s, (v) => v > 0 && eqz(v * v, rr * rr)),
        };
      }
      return {
        prompt: `In the xy-plane, a circle has the equation ${eq}. What are the coordinates of the center of the circle?`,
        answer: pair(h, k), mcOnly: true,
        distractors: [pair(-h, -k), pair(k, h), pair(h, -k), pair(-h, k)],
        explanation: `(x − h)² + (y − k)² = r² has center (h, k). Read the signs carefully: the center is ${pair(h, k)}. Trap: (x + 3)² means h = −3, not 3.`,
        check: (s) => { const p = s.replace(/[()]/g, '').split(',').map((z) => Number(z.replace(MINUS, '-'))); return p[0] === h && p[1] === k; },
      };
    },
  },
  {
    id: 'cir.areaFromCirc', diff: 1,
    gen: (r) => {
      const rr = r.int(1, 15);
      const giveArea = r.chance(0.5);
      return {
        prompt: giveArea ? `A circle has an area of ${rr * rr}π square units. What is the circumference of the circle, in units? (The circumference is kπ; give the value of k.)` : `A circle has a circumference of ${2 * rr}π units. Its area is kπ square units. What is the value of k?`,
        answer: String(giveArea ? 2 * rr : rr * rr), value: giveArea ? 2 * rr : rr * rr,
        distractors: giveArea ? [String(rr), String(rr * rr * 2), String(4 * rr), String(rr * rr)] : [String(4 * rr * rr), String(2 * rr), String(rr), String(2 * rr * rr)],
        explanation: giveArea ? `πr² = ${rr * rr}π → r = ${rr}. C = 2π(${rr}) = ${2 * rr}π, so k = ${2 * rr}.` : `2πr = ${2 * rr}π → r = ${rr}. A = π(${rr})² = ${rr * rr}π, so k = ${rr * rr}. Trap: squaring the diameter (${4 * rr * rr}).`,
        check: (s) => plug(s, (v) => eqz(v, giveArea ? 2 * rr : rr * rr)),
      };
    },
  },
  {
    id: 'cir.arcDeg', diff: 2,
    gen: (r) => {
      const rr = r.int(2, 24), th = r.pick([20, 30, 36, 40, 45, 60, 72, 80, 90, 120, 135, 150, 210, 240, 270, 300]);
      const k = F(2 * rr * th, 360);
      if (k.d > 6) return null;
      return {
        prompt: `A circle has a radius of ${rr} centimeters. An arc of the circle is intercepted by a central angle of ${th}°. The length of the arc is kπ centimeters. What is the value of k?`,
        answer: N(k), value: k,
        distractors: [N(F(rr * rr * th, 360)), N(F(rr * th, 360)), N(F(2 * rr * th, 180)), N(F(th, 360))],
        explanation: `Arc length = (θ/360) × 2πr = (${th}/360)(2π)(${rr}) = ${kPi(k)}, so k = ${N(k)}. Trap: using πr² (that's for sector AREA: ${kPi(F(rr * rr * th, 360))}).`,
        check: (s) => plug(s, (v) => eqz(v * Math.PI, (th / 360) * 2 * Math.PI * rr)),
      };
    },
  },
  {
    id: 'cir.sector', diff: 2,
    gen: (r) => {
      const rr = r.int(2, 20), th = r.pick([30, 36, 40, 45, 60, 72, 90, 120, 135, 144, 150, 180, 240, 270]);
      const k = F(rr * rr * th, 360);
      if (k.d > 6) return null;
      const inRad = r.chance(0.3);
      const thR = F(th, 180);
      return {
        prompt: `A sector of a circle with radius ${rr} has a central angle of ${inRad ? kPi(thR) + ' radians' : th + '°'}. The area of the sector is kπ. What is the value of k?`,
        answer: N(k), value: k,
        distractors: [N(F(2 * rr * th, 360)), N(F(rr * th, 360)), N(F(rr * rr * th, 180)), N(F(rr * rr))],
        explanation: `${inRad ? `${kPi(thR)} radians = ${th}°. ` : ''}Sector area = (${th}/360) × πr² = (${th}/360)(${rr * rr})π = ${kPi(k)}, so k = ${N(k)}. Trap: using 2πr (that gives arc length).`,
        check: (s) => plug(s, (v) => eqz(v * Math.PI, (th / 360) * Math.PI * rr * rr)),
      };
    },
  },
  {
    id: 'cir.eqFromPoint', diff: 2, pGrid: 0,
    gen: (r) => {
      const h = r.int(-8, 8), k = r.int(-8, 8);
      const [dx, dy] = r.pick([[3, 4], [4, 3], [5, 12], [0, 5], [6, 8], [1, 2], [2, 3], [1, 1], [8, 6]]);
      const px = h + dx * r.sign(), py = k + dy * r.sign();
      const R2 = dx * dx + dy * dy;
      return {
        prompt: `A circle in the xy-plane has center ${pair(h, k)} and passes through the point ${pair(px, py)}. Which equation represents the circle?`,
        answer: circEq(h, k, R2),
        distractors: [circEq(-h, -k, R2), circEq(h, k, Math.round(Math.sqrt(R2)) === Math.sqrt(R2) ? Math.sqrt(R2) : R2 * 2), circEq(px, py, R2), circEq(h, k, (Math.abs(dx) + Math.abs(dy)) ** 2 === R2 ? R2 + 1 : (Math.abs(dx) + Math.abs(dy)) ** 2)],
        explanation: `r² = (${N(px)} − ${N(h)})² + (${N(py)} − ${N(k)})² = ${dx * dx} + ${dy * dy} = ${R2}. With center ${pair(h, k)}: ${circEq(h, k, R2)}. Trap: writing r instead of r² on the right side, or flipping the center's signs.`,
        check: (s) => { const [lhs, rr] = s.split('='); const at = (x: number, y: number) => evSafe(lhs, { x, y }) - evSafe(rr, { x, y }); return approx(at(px, py), 0) && approx(at(h + Math.sqrt(R2), k), 0) && at(h, k) < 0; },
      };
    },
  },
  {
    id: 'cir.inscribed', diff: 2,
    gen: (r) => {
      const arc = r.int(10, 170) * 2;
      if (arc >= 360) return null;
      const ask = r.pick(['ins', 'central', 'arcFromIns'] as const);
      const [P, Q, R] = r.pick(LETTERS);
      if (ask === 'ins') {
        return {
          prompt: `Points ${P}, ${Q}, and ${R} lie on a circle with center O. Central angle ${P}O${Q} measures ${arc}°, and point ${R} is on the major arc, not between ${P} and ${Q}. What is the measure, in degrees, of inscribed angle ${P}${R}${Q}?`,
          answer: String(arc / 2), value: arc / 2,
          distractors: [String(arc), String(180 - arc / 2), String(360 - arc), String(arc * 2 > 360 ? 90 : arc * 2)],
          explanation: `An inscribed angle is half the central angle that intercepts the same arc: ${arc}/2 = ${arc / 2}°. Trap: assuming they are equal.`,
          check: (s) => plug(s, (v) => eqz(2 * v, arc)),
        };
      }
      const ins = arc / 2;
      return {
        prompt: `Inscribed angle ${P}${R}${Q} in a circle measures ${ins}°. What is the measure, in degrees, of the arc ${P}${Q} that it intercepts?`,
        answer: String(arc), value: arc,
        distractors: [String(ins), String(ins / 2), String(180 - ins), String(360 - arc)],
        explanation: `The intercepted arc is twice the inscribed angle: 2 × ${ins} = ${arc}°. Trap: halving instead of doubling.`,
        check: (s) => plug(s, (v) => eqz(v, 2 * ins)),
      };
    },
  },
  {
    id: 'cir.radians', diff: 2,
    gen: (r) => {
      const rr = r.int(2, 20);
      const th = F(r.int(1, 11), r.pick([2, 3, 4, 6, 1]));
      if (th.val() >= 2 * Math.PI) return null;
      const askS = r.chance(0.6);
      const s = th.mul(rr);
      if (askS) {
        const useP = r.chance(0.5);
        if (useP) {
          return {
            prompt: `In a circle with radius ${rr}, a central angle measures ${kPi(th)} radians. The arc it intercepts has length kπ. What is the value of k?`,
            answer: N(s), value: s,
            distractors: [N(th), N(s.mul(2)), N(th.mul(rr * rr)), N(s.div(2))],
            explanation: `In radians, arc length s = rθ = ${rr} × ${kPi(th)} = ${kPi(s)}, so k = ${N(s)}. Trap: using the degree formula with θ in radians.`,
            check: (z) => plug(z, (v) => eqz(v * Math.PI, rr * th.val() * Math.PI)),
          };
        }
        return {
          prompt: `A central angle of ${N(th)} radians intercepts an arc on a circle with radius ${rr}. What is the length of the arc?`,
          answer: N(s), value: s,
          distractors: [N(th.mul(rr * rr)), N(s.div(2)), N(F(rr).div(th)), N(s.mul(2))],
          explanation: `s = rθ = ${rr} × ${N(th)} = ${N(s)}. (No π here — the angle is just ${N(th)} radians.)`,
          check: (z) => plug(z, (v) => eqz(v, rr * th.val())),
        };
      }
      const sL = r.int(2, 30);
      const t2 = F(sL, rr);
      return {
        prompt: `An arc of length ${sL} is intercepted by a central angle in a circle of radius ${rr}. What is the measure of the central angle, in radians?`,
        answer: N(t2), value: t2,
        distractors: [N(F(rr, sL)), N(F(sL * rr)), N(F(sL, 2 * rr)), N(t2.mul(2))],
        explanation: `θ = s/r = ${sL}/${rr} = ${N(t2)} radians. Trap: dividing r by s.`,
        check: (z) => plug(z, (v) => eqz(v * rr, sL)),
      };
    },
  },
  {
    id: 'cir.completeSq', diff: 3,
    gen: (r) => {
      const h = r.int(-9, 9), k = r.int(-9, 9), rr = r.int(1, 12);
      if (h === 0 && k === 0) return null;
      const A = -2 * h, B = -2 * k, Cc = h * h + k * k - rr * rr;
      const ask = r.pick(['radius', 'center', 'r2'] as const);
      const tm = (c: number, v: string) => (c === 0 ? '' : c > 0 ? ` + ${c === 1 ? '' : c}${v}` : ` ${MINUS} ${c === -1 ? '' : -c}${v}`);
      const eq = `x² + y²${tm(A, 'x')}${tm(B, 'y')}${Cc === 0 ? '' : Cc > 0 ? ' + ' + Cc : ' ' + MINUS + ' ' + -Cc} = 0`;
      if (ask === 'center') {
        return {
          prompt: `The equation of a circle in the xy-plane is ${eq}. What are the coordinates of the center of the circle?`,
          answer: pair(h, k), mcOnly: true,
          distractors: [pair(-h, -k), pair(A, B), pair(2 * h, 2 * k), pair(k, h)],
          explanation: `Complete the square: (x² ${A >= 0 ? '+' : MINUS} ${Math.abs(A)}x + ${h * h}) + (y² ${B >= 0 ? '+' : MINUS} ${Math.abs(B)}y + ${k * k}) = ${-Cc + h * h + k * k}. So (${shift('x', h)})² + (${shift('y', k)})² = ${rr * rr}, center ${pair(h, k)}. Trap: flipping the signs or not halving the coefficients.`,
          check: (s) => { const p = s.replace(/[()]/g, '').split(',').map((z) => Number(z.replace(MINUS, '-'))); return eqz(p[0], -A / 2) && eqz(p[1], -B / 2); },
        };
      }
      const val = ask === 'radius' ? rr : rr * rr;
      return {
        prompt: `The graph of ${eq} in the xy-plane is a circle. What is ${ask === 'radius' ? 'the radius' : 'the square of the radius'} of the circle?`,
        answer: String(val), value: val,
        distractors: ask === 'radius' ? [String(rr * rr), D(Math.sqrt(Math.abs(Cc)), 2), String(-Cc > 0 ? -Cc : rr + 2), String(rr + 1)] : [String(rr), String(-Cc), String(h * h + k * k), String(rr * rr + Cc)],
        explanation: `Complete the square: add (${N(A / 2)})² = ${h * h} and (${N(B / 2)})² = ${k * k} to both sides. (${shift('x', h)})² + (${shift('y', k)})² = ${-Cc} + ${h * h} + ${k * k} = ${rr * rr}. So r² = ${rr * rr}${ask === 'radius' ? ` and r = ${rr}` : ''}. Trap: reading r² = ${-Cc} straight from the constant. Desmos: graph it and check.`,
        check: (s) => plug(s, (v) => { const r2 = (A / 2) ** 2 + (B / 2) ** 2 - Cc; return ask === 'radius' ? eqz(v * v, r2) && v > 0 : eqz(v, r2); }),
      };
    },
  },
  {
    id: 'cir.pointPos', diff: 3, pGrid: 0,
    gen: (r) => {
      const h = r.int(-6, 6), k = r.int(-6, 6), rr = r.int(2, 9);
      const kind = r.pick(['inside', 'on', 'outside'] as const);
      let px = 0, py = 0, tries = 0;
      for (;;) {
        px = h + r.int(-rr - 3, rr + 3); py = k + r.int(-rr - 3, rr + 3);
        const d2 = (px - h) ** 2 + (py - k) ** 2;
        const cls = d2 < rr * rr ? 'inside' : d2 === rr * rr ? 'on' : 'outside';
        if (cls === kind) break;
        if (++tries > 400) return null;
      }
      const lab = { inside: 'Inside the circle', on: 'On the circle', outside: 'Outside the circle' };
      return {
        prompt: `A circle in the xy-plane has equation ${circEq(h, k, rr * rr)}. Where is the point ${pair(px, py)} located relative to the circle?`,
        answer: lab[kind], order: 'keep',
        distractors: [lab.inside, lab.on, lab.outside, 'It cannot be determined from the information given.'].filter((z) => z !== lab[kind]),
        explanation: `Plug the point into the left side: (${N(px)} − ${N(h)})² + (${N(py)} − ${N(k)})² = ${(px - h) ** 2 + (py - k) ** 2}. Compare with r² = ${rr * rr}: ${kind === 'inside' ? 'less → inside' : kind === 'on' ? 'equal → on the circle' : 'greater → outside'}.`,
        check: (s) => { const d2 = (px - h) ** 2 + (py - k) ** 2; return s === (d2 < rr * rr ? lab.inside : d2 === rr * rr ? lab.on : lab.outside); },
      };
    },
  },
  {
    id: 'cir.tangent', diff: 3,
    gen: (r) => {
      const [a, b, c] = triple(r, 3); // radius a, tangent b, distance c
      const ask = r.pick(['tan', 'dist', 'radius'] as const);
      const val = ask === 'tan' ? b : ask === 'dist' ? c : a;
      return {
        prompt: ask === 'tan' ? `Point P is outside a circle with center O and radius ${a}. Segment PT is tangent to the circle at point T, and OP = ${c}. What is the length of PT?` : ask === 'dist' ? `Segment PT is tangent to a circle with center O at point T. The radius of the circle is ${a}, and PT = ${b}. What is the distance from P to O?` : `Segment PT is tangent to a circle with center O at point T. If PT = ${b} and PO = ${c}, what is the radius of the circle?`,
        answer: String(val), value: val,
        distractors: ask === 'tan' ? [String(c - a), String(c + a), D(Math.sqrt(c * c + a * a), 2), String(c)] : ask === 'dist' ? [String(a + b), D(Math.sqrt(Math.abs(b * b - a * a)), 2), String(b), String(c + 1)] : [String(c - b), String(b), D(Math.sqrt(b * b + c * c), 2), String(a + 1)],
        explanation: `A tangent is perpendicular to the radius at the point of tangency, so triangle OTP has a right angle at T: OT² + PT² = OP². ${ask === 'tan' ? `PT = √(${c}² − ${a}²) = ${b}.` : ask === 'dist' ? `OP = √(${a}² + ${b}²) = ${c}.` : `r = √(${c}² − ${b}²) = ${a}.`} Trap: subtracting lengths without squaring.`,
        check: (s) => plug(s, (v) => ask === 'tan' ? eqz(v * v + a * a, c * c) : ask === 'dist' ? eqz(v * v, a * a + b * b) : eqz(v * v + b * b, c * c)),
      };
    },
  },
  {
    id: 'cir.chord', diff: 3,
    gen: (r) => {
      const [d, half, rr] = triple(r, 3);
      const ask = r.pick(['chord', 'dist', 'radius'] as const);
      const val = ask === 'chord' ? 2 * half : ask === 'dist' ? d : rr;
      return {
        prompt: ask === 'chord' ? `A chord of a circle with radius ${rr} is ${d} units from the center of the circle. What is the length of the chord?` : ask === 'dist' ? `In a circle with radius ${rr}, a chord has length ${2 * half}. What is the distance from the center of the circle to the chord?` : `A chord of length ${2 * half} is ${d} units from the center of a circle. What is the radius of the circle?`,
        answer: String(val), value: val,
        distractors: ask === 'chord' ? [String(half), String(2 * (rr - d)), D(2 * Math.sqrt(rr * rr + d * d), 2), String(rr + d)] : ask === 'dist' ? [D(Math.sqrt(rr * rr - 4 * half * half > 0 ? rr * rr - 4 * half * half : rr), 2), String(rr - half), String(half), String(d + 1)] : [D(Math.sqrt(4 * half * half + d * d), 2), String(half + d), String(2 * half), String(rr + 1)],
        explanation: `The perpendicular from the center bisects the chord, forming a right triangle with the radius as hypotenuse: (half-chord)² + (distance)² = r². ${ask === 'chord' ? `Half-chord = √(${rr}² − ${d}²) = ${half}, so the chord is ${2 * half}.` : ask === 'dist' ? `Half-chord = ${half}, so distance = √(${rr}² − ${half}²) = ${d}.` : `r = √(${half}² + ${d}²) = ${rr}.`} Trap: using the full chord instead of half.`,
        check: (s) => plug(s, (v) => ask === 'chord' ? eqz((v / 2) ** 2 + d * d, rr * rr) : ask === 'dist' ? eqz(v * v + half * half, rr * rr) : eqz(v * v, half * half + d * d)),
      };
    },
  },
  {
    id: 'cir.arcFraction', diff: 3,
    gen: (r) => {
      const th = F(r.int(1, 11), r.pick([3, 4, 5, 6, 8, 12]));
      if (th.val() >= 2) return null;
      const C = r.int(2, 30) * th.d * 2;
      const frac = th.div(2);
      const ask = r.chance(0.5) ? 'frac' : 'len';
      const val = ask === 'frac' ? frac : frac.mul(C);
      return {
        prompt: ask === 'frac' ? `A central angle of a circle measures ${kPi(th)} radians. What fraction of the circle's circumference is the arc it intercepts?` : `A circle has a circumference of ${C}. What is the length of the arc intercepted by a central angle of ${kPi(th)} radians?`,
        answer: N(val), value: val,
        distractors: ask === 'frac' ? [N(th), N(th.div(360).mul(180)), N(F(1).sub(frac)), N(frac.mul(2).div(3))] : [N(th.mul(C)), N(th.mul(C).div(Math.round(Math.PI * 1000) / 1000 > 3 ? 1 : 1).div(4)), N(F(C).sub(val)), N(val.mul(2))],
        explanation: `A full circle is 2π radians, so the arc is (${kPi(th)})/(2π) = ${N(frac)} of the circle.${ask === 'len' ? ` Arc = ${N(frac)} × ${C} = ${N(val)}.` : ''} Trap: forgetting to divide by 2π (using π as a full turn).`,
        check: (s) => plug(s, (v) => eqz(v, (th.val() * Math.PI / (2 * Math.PI)) * (ask === 'frac' ? 1 : C))),
      };
    },
  },
  {
    id: 'cir.diameterEnds', diff: 3, pGrid: 0,
    gen: (r) => {
      const h = r.int(-7, 7), k = r.int(-7, 7);
      const [dx, dy] = r.pick([[3, 4], [4, 3], [5, 12], [12, 5], [6, 8], [1, 2], [2, 1], [0, 5], [5, 0], [2, 3]]);
      const p1 = [h - dx, k - dy], p2 = [h + dx, k + dy];
      const R2 = dx * dx + dy * dy;
      return {
        prompt: `The endpoints of a diameter of a circle in the xy-plane are ${pair(p1[0], p1[1])} and ${pair(p2[0], p2[1])}. Which equation represents the circle?`,
        answer: circEq(h, k, R2),
        distractors: [circEq(h, k, 4 * R2), circEq(-h, -k, R2), circEq(p1[0], p1[1], 4 * R2), circEq(h, k, Math.round(Math.sqrt(R2) * 2))],
        explanation: `Center = midpoint = ${pair(h, k)}. Radius² = distance from center to an endpoint squared = ${dx}² + ${dy}² = ${R2}. Equation: ${circEq(h, k, R2)}. Trap: using the full diameter's length squared (${4 * R2}).`,
        check: (s) => { const [lhs, rr] = s.split('='); const at = (x: number, y: number) => evSafe(lhs, { x, y }) - evSafe(rr, { x, y }); return approx(at(p1[0], p1[1]), 0) && approx(at(p2[0], p2[1]), 0) && approx(at((p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2), -R2); },
      };
    },
  },
];

export const GEOMETRY: SkillDef[] = [
  { skill: 'area_volume', domain: 'geometry_trig', abbr: 'arv', count: 400, templates: arv },
  { skill: 'lines_angles_triangles', domain: 'geometry_trig', abbr: 'lat', count: 260, templates: lat },
  { skill: 'right_triangles_trig', domain: 'geometry_trig', abbr: 'rtt', count: 450, templates: rtt },
  { skill: 'circles', domain: 'geometry_trig', abbr: 'cir', count: 300, templates: cir },
];
void cap; void simpRad; void sup;
