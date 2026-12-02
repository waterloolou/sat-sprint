// Evidence (quantitative): programmatic tables with carefully constrained claims.
import { RawQ, mulberry32, hashStr, shuffle, pick } from './lib';

interface CondScen {
  who: string; // researcher description, e.g. "Ecologist Mira Halvorsen"
  last: string; // surname
  intro: string; // one sentence of context
  ent: string; // plural entity noun, e.g. "flower species"
  ents: string[]; // 4 entity names
  m: string; // measure phrase, e.g. "average bee visits per hour"
  unit?: string;
  a: string; b: string; // condition labels (column headers)
  aPh: string; bPh: string; // condition phrases for prose, e.g. "in shaded plots"
  lo: number; hi: number; // value range
}
interface YearScen {
  who: string; last: string; intro: string; ent: string; ents: string[]; m: string; years: string[]; lo: number; hi: number;
}

const COND: CondScen[] = [
  { who: 'Ecologist Mira Halvorsen', last: 'Halvorsen', intro: 'studied how shade affects pollinator activity in a meadow.', ent: 'flower species', ents: ['clover', 'aster', 'lupine', 'yarrow'], m: 'average bee visits per hour', a: 'Partial shade', b: 'Full sun', aPh: 'in partial shade', bPh: 'in full sun', lo: 4, hi: 40 },
  { who: 'Agronomist Tomás Reyna', last: 'Reyna', intro: 'tested a new organic fertilizer on four crops.', ent: 'crops', ents: ['wheat', 'barley', 'oats', 'rye'], m: 'yield (bushels per acre)', a: 'Without fertilizer', b: 'With fertilizer', aPh: 'without the fertilizer', bPh: 'with the fertilizer', lo: 30, hi: 90 },
  { who: 'Psychologist Lena Ostrowski', last: 'Ostrowski', intro: 'measured how background music affects memory.', ent: 'age groups', ents: ['ages 10-14', 'ages 15-19', 'ages 20-24', 'ages 25-29'], m: 'average number of words recalled', a: 'Background music', b: 'Silence', aPh: 'with background music', bPh: 'in silence', lo: 8, hi: 30 },
  { who: 'Marine biologist Kofi Asante', last: 'Asante', intro: 'compared fish populations at protected and unprotected reef sites.', ent: 'fish species', ents: ['parrotfish', 'grouper', 'snapper', 'wrasse'], m: 'average number of fish counted per survey', a: 'Unprotected sites', b: 'Protected sites', aPh: 'at unprotected sites', bPh: 'at protected sites', lo: 5, hi: 60 },
  { who: 'Urban planner Aiko Tanaka', last: 'Tanaka', intro: 'examined how new bike lanes affected cycling in four neighborhoods.', ent: 'neighborhoods', ents: ['Eastgate', 'Riverside', 'Hillcrest', 'Old Town'], m: 'average daily cyclists', a: 'Before bike lanes', b: 'After bike lanes', aPh: 'before the bike lanes were built', bPh: 'after the bike lanes were built', lo: 80, hi: 900 },
  { who: 'Nutrition researcher Priya Raman', last: 'Raman', intro: 'studied how cooking method affects vitamin C in vegetables.', ent: 'vegetables', ents: ['broccoli', 'spinach', 'cabbage', 'peppers'], m: 'vitamin C (mg per 100 g)', a: 'Boiled', b: 'Steamed', aPh: 'when boiled', bPh: 'when steamed', lo: 10, hi: 95 },
  { who: 'Entomologist Rafael Duarte', last: 'Duarte', intro: 'counted butterflies in gardens with and without native plants.', ent: 'butterfly species', ents: ['monarch', 'swallowtail', 'painted lady', 'fritillary'], m: 'average sightings per week', a: 'Nonnative plants', b: 'Native plants', aPh: 'in gardens with mostly nonnative plants', bPh: 'in gardens with mostly native plants', lo: 2, hi: 35 },
  { who: 'Economist Sofia Lindgren', last: 'Lindgren', intro: 'examined how a city\'s free-admission days affected museum attendance.', ent: 'museums', ents: ['art museum', 'science center', 'history museum', 'children\'s museum'], m: 'average daily visitors', a: 'Regular days', b: 'Free-admission days', aPh: 'on regular days', bPh: 'on free-admission days', lo: 200, hi: 3000 },
  { who: 'Plant biologist Yusuf Okoro', last: 'Okoro', intro: 'grew seedlings under two types of light.', ent: 'plant species', ents: ['basil', 'lettuce', 'tomato', 'pepper'], m: 'average height after four weeks (cm)', a: 'Fluorescent light', b: 'LED light', aPh: 'under fluorescent light', bPh: 'under LED light', lo: 6, hi: 45 },
  { who: 'Education researcher Hannah Weiss', last: 'Weiss', intro: 'studied whether a daily reading program improved test scores.', ent: 'schools', ents: ['Lincoln', 'Maple Grove', 'Westfield', 'Cedar Park'], m: 'average reading score (out of 100)', a: 'Before program', b: 'After program', aPh: 'before the program', bPh: 'after the program', lo: 55, hi: 95 },
  { who: 'Ornithologist Grace Mbeki', last: 'Mbeki', intro: 'compared nesting success in forests with and without predator controls.', ent: 'bird species', ents: ['warbler', 'thrush', 'vireo', 'flycatcher'], m: 'percentage of nests that fledged chicks', a: 'No predator control', b: 'Predator control', aPh: 'without predator control', bPh: 'with predator control', lo: 15, hi: 85 },
  { who: 'Materials scientist Daniel Cho', last: 'Cho', intro: 'tested how a protective coating affects corrosion in metals exposed to salt spray.', ent: 'metals', ents: ['steel', 'iron', 'bronze', 'brass'], m: 'average corrosion depth after one year (micrometers)', a: 'Coated', b: 'Uncoated', aPh: 'with the coating', bPh: 'without the coating', lo: 5, hi: 120 },
  { who: 'Sociologist Amara Nwosu', last: 'Nwosu', intro: 'surveyed library use before and after a branch extended its evening hours.', ent: 'age groups', ents: ['teens', 'young adults', 'adults', 'seniors'], m: 'average weekly visits per 100 residents', a: 'Before extended hours', b: 'After extended hours', aPh: 'before the extended hours', bPh: 'after the extended hours', lo: 6, hi: 50 },
  { who: 'Hydrologist Elena Varga', last: 'Varga', intro: 'measured how much rainwater different surfaces absorbed during storms.', ent: 'surfaces', ents: ['grass lawn', 'gravel', 'porous pavement', 'mulch bed'], m: 'percentage of rainfall absorbed', a: 'Heavy storm', b: 'Light storm', aPh: 'during heavy storms', bPh: 'during light storms', lo: 20, hi: 95 },
  { who: 'Zoologist Marcus Bell', last: 'Bell', intro: 'observed primates in enclosures with and without puzzle feeders.', ent: 'primate species', ents: ['capuchins', 'macaques', 'gibbons', 'tamarins'], m: 'average minutes spent foraging per day', a: 'Standard feeding', b: 'Puzzle feeders', aPh: 'with standard feeding', bPh: 'with puzzle feeders', lo: 30, hi: 240 },
  { who: 'Soil scientist Ines Moreau', last: 'Moreau', intro: 'compared earthworm populations in tilled and untilled fields.', ent: 'farms', ents: ['Farm A', 'Farm B', 'Farm C', 'Farm D'], m: 'earthworms per square meter', a: 'Tilled fields', b: 'Untilled fields', aPh: 'in tilled fields', bPh: 'in untilled fields', lo: 20, hi: 300 },
  { who: 'Public health researcher Omar Haddad', last: 'Haddad', intro: 'tracked how often residents used parks before and after new lighting was installed.', ent: 'parks', ents: ['Elm Park', 'Lakeview Park', 'Bryant Park', 'Pine Hollow'], m: 'average evening visitors', a: 'Before lighting', b: 'After lighting', aPh: 'before the lighting', bPh: 'after the lighting', lo: 20, hi: 400 },
  { who: 'Marine chemist Julia Santos', last: 'Santos', intro: 'measured shell growth in shellfish raised in normal and acidified seawater.', ent: 'shellfish species', ents: ['oysters', 'mussels', 'clams', 'scallops'], m: 'average shell growth over six months (mm)', a: 'Acidified seawater', b: 'Normal seawater', aPh: 'in acidified seawater', bPh: 'in normal seawater', lo: 3, hi: 30 },
  { who: 'Musicologist Arjun Kapoor', last: 'Kapoor', intro: 'surveyed concert audiences about whether pre-concert talks changed their enjoyment.', ent: 'concert types', ents: ['symphony', 'chamber music', 'opera', 'jazz'], m: 'average enjoyment rating (out of 100)', a: 'Without talk', b: 'With talk', aPh: 'without a pre-concert talk', bPh: 'with a pre-concert talk', lo: 30, hi: 100 },
  { who: 'Forest ecologist Nadia Petrova', last: 'Petrova', intro: 'counted tree seedlings in burned and unburned plots one year after a wildfire.', ent: 'tree species', ents: ['lodgepole pine', 'aspen', 'Douglas fir', 'spruce'], m: 'seedlings per plot', a: 'Unburned plots', b: 'Burned plots', aPh: 'in unburned plots', bPh: 'in burned plots', lo: 3, hi: 80 },
  { who: 'Transportation analyst Luis Ortega', last: 'Ortega', intro: 'compared commute times by bus before and after dedicated bus lanes opened.', ent: 'routes', ents: ['Route 4', 'Route 9', 'Route 12', 'Route 20'], m: 'average commute time (minutes)', a: 'After bus lanes', b: 'Before bus lanes', aPh: 'after the bus lanes', bPh: 'before the bus lanes', lo: 15, hi: 70 },
  { who: 'Biologist Chen Wei', last: 'Chen', intro: 'measured how temperature affects the hatching time of frog eggs.', ent: 'frog species', ents: ['wood frog', 'leopard frog', 'tree frog', 'bullfrog'], m: 'average days to hatching', a: '22 degrees C', b: '15 degrees C', aPh: 'at 22 degrees Celsius', bPh: 'at 15 degrees Celsius', lo: 4, hi: 30 },
  { who: 'Linguist Fatima Zahra', last: 'Zahra', intro: 'tested how quickly speakers learned new vocabulary using two methods.', ent: 'languages', ents: ['Spanish', 'Swahili', 'Korean', 'Finnish'], m: 'average words learned per week', a: 'Flashcards', b: 'Conversation practice', aPh: 'with flashcards', bPh: 'with conversation practice', lo: 10, hi: 60 },
  { who: 'Atmospheric scientist Erik Nilsson', last: 'Nilsson', intro: 'measured air pollution on streets with and without tree cover.', ent: 'neighborhoods', ents: ['Northside', 'Millbrook', 'Harbor View', 'Southgate'], m: 'average fine-particle level (micrograms per cubic meter)', a: 'Tree-lined streets', b: 'Streets without trees', aPh: 'on tree-lined streets', bPh: 'on streets without trees', lo: 8, hi: 45 },
  { who: 'Animal behaviorist Rosa Lindqvist', last: 'Lindqvist', intro: 'recorded how long shelter dogs took to be adopted with and without professional photos.', ent: 'dog sizes', ents: ['small', 'medium', 'large', 'extra-large'], m: 'average days until adoption', a: 'Professional photos', b: 'Phone photos', aPh: 'with professional photos', bPh: 'with phone photos', lo: 5, hi: 90 },
  { who: 'Geologist Hana Kim', last: 'Kim', intro: 'measured erosion on hillside plots with and without plant cover.', ent: 'hillsides', ents: ['Ridge 1', 'Ridge 2', 'Ridge 3', 'Ridge 4'], m: 'soil lost per year (kg per plot)', a: 'Planted plots', b: 'Bare plots', aPh: 'on planted plots', bPh: 'on bare plots', lo: 5, hi: 90 },
  { who: 'Sleep researcher Oliver Grant', last: 'Grant', intro: 'studied how a no-screens-before-bed rule affected teenagers\' sleep.', ent: 'grade levels', ents: ['9th grade', '10th grade', '11th grade', '12th grade'], m: 'average minutes of sleep per night', a: 'Screens allowed', b: 'No screens', aPh: 'when screens were allowed', bPh: 'under the no-screens rule', lo: 330, hi: 540 },
  { who: 'Ecologist Beatriz Lopes', last: 'Lopes', intro: 'counted frogs in ponds with and without fish.', ent: 'frog species', ents: ['spring peeper', 'green frog', 'chorus frog', 'pickerel frog'], m: 'average tadpoles per square meter', a: 'Ponds with fish', b: 'Ponds without fish', aPh: 'in ponds with fish', bPh: 'in ponds without fish', lo: 3, hi: 70 },
  { who: 'Engineer Samir Patel', last: 'Patel', intro: 'tested how insulation affected heating costs in four types of homes.', ent: 'home types', ents: ['cottage', 'row house', 'ranch', 'duplex'], m: 'monthly winter heating cost (dollars)', a: 'Insulated', b: 'Uninsulated', aPh: 'with insulation', bPh: 'without insulation', lo: 60, hi: 400 },
  { who: 'Behavioral economist Lucia Ferrante', last: 'Ferrante', intro: 'tested whether placing fruit near cafeteria registers changed students\' choices.', ent: 'schools', ents: ['Adams', 'Bayview', 'Crestwood', 'Dalton'], m: 'pieces of fruit sold per day', a: 'Usual placement', b: 'Near registers', aPh: 'with the usual placement', bPh: 'with fruit near the registers', lo: 20, hi: 250 },
  { who: 'Wildlife biologist Joseph Running Bear', last: 'Running Bear', intro: 'measured how often deer used wildlife crossings built over highways.', ent: 'crossing sites', ents: ['Site 1', 'Site 2', 'Site 3', 'Site 4'], m: 'average deer crossings per month', a: 'First year', b: 'Third year', aPh: 'in the first year', bPh: 'in the third year', lo: 10, hi: 300 },
  { who: 'Food scientist Mei Watanabe', last: 'Watanabe', intro: 'tested how storage temperature affected the shelf life of fruits.', ent: 'fruits', ents: ['strawberries', 'peaches', 'grapes', 'cherries'], m: 'days before spoiling', a: 'Room temperature', b: 'Refrigerated', aPh: 'at room temperature', bPh: 'when refrigerated', lo: 2, hi: 30 },
  { who: 'Art historian Daniel Ruiz', last: 'Ruiz', intro: 'tracked how long museum visitors looked at paintings with and without audio guides.', ent: 'paintings', ents: ['portrait', 'landscape', 'still life', 'abstract work'], m: 'average viewing time (seconds)', a: 'No audio guide', b: 'With audio guide', aPh: 'without an audio guide', bPh: 'with an audio guide', lo: 10, hi: 120 },
  { who: 'Astronomer Ingrid Solberg', last: 'Solberg', intro: 'compared how many faint stars observers could see at rural and urban sites.', ent: 'observer groups', ents: ['students', 'amateurs', 'guides', 'researchers'], m: 'average number of stars counted in a set area', a: 'Urban site', b: 'Rural site', aPh: 'at the urban site', bPh: 'at the rural site', lo: 5, hi: 150 },
  { who: 'Coach and researcher Tasha Greene', last: 'Greene', intro: 'studied whether a stretching routine affected sprint times for runners.', ent: 'running clubs', ents: ['Harbor Club', 'Summit Club', 'Valley Club', 'Metro Club'], m: 'number of runners who improved their times', a: 'Without routine', b: 'With routine', aPh: 'without the routine', bPh: 'with the routine', lo: 3, hi: 40 },
];

const YEARS: YearScen[] = [
  { who: 'Historian Clara Duval', last: 'Duval', intro: 'studied the circulation of four newspapers in one nineteenth-century city.', ent: 'newspapers', ents: ['the Courier', 'the Ledger', 'the Gazette', 'the Herald'], m: 'daily circulation (thousands)', years: ['1880', '1890', '1900', '1910'], lo: 20, hi: 400 },
  { who: 'Ecologist Ravi Menon', last: 'Menon', intro: 'tracked populations of wading birds in a restored wetland.', ent: 'bird species', ents: ['heron', 'egret', 'ibis', 'stork'], m: 'number of nesting pairs', years: ['2008', '2012', '2016', '2020'], lo: 10, hi: 300 },
  { who: 'Energy analyst Maya Torres', last: 'Torres', intro: 'examined electricity generation at four small hydroelectric dams in one river basin.', ent: 'dams', ents: ['Cedar Falls Dam', 'Elk Rapids Dam', 'Granite Gorge Dam', 'Willow Bend Dam'], m: 'electricity generated (billion kilowatt-hours)', years: ['2005', '2010', '2015', '2020'], lo: 2, hi: 90 },
  { who: 'Economist Jonah Abrams', last: 'Abrams', intro: 'studied employment in four industries in a mid-sized city.', ent: 'industries', ents: ['manufacturing', 'health care', 'retail', 'education'], m: 'number of workers (thousands)', years: ['1990', '2000', '2010', '2020'], lo: 5, hi: 80 },
  { who: 'Demographer Leila Haddad', last: 'Haddad', intro: 'tracked population in four towns along a new rail line.', ent: 'towns', ents: ['Ashford', 'Brookline', 'Carver', 'Dunmore'], m: 'population (thousands)', years: ['1950', '1960', '1970', '1980'], lo: 4, hi: 90 },
  { who: 'Marine biologist Sione Taufa', last: 'Taufa', intro: 'monitored coral cover at four reef sites.', ent: 'reef sites', ents: ['North Reef', 'Blue Lagoon', 'Coral Point', 'Outer Shoal'], m: 'percentage of seafloor covered by live coral', years: ['2005', '2010', '2015', '2020'], lo: 8, hi: 70 },
  { who: 'Musicologist Iris Feldman', last: 'Feldman', intro: 'studied instrument sales at a regional chain of music stores.', ent: 'instruments', ents: ['guitars', 'violins', 'keyboards', 'drum kits'], m: 'units sold', years: ['2005', '2010', '2015', '2020'], lo: 40, hi: 900 },
  { who: 'Agricultural historian Paulo Mendes', last: 'Mendes', intro: 'studied coffee production at four farming cooperatives in one highland region.', ent: 'cooperatives', ents: ['Alta Vista', 'Buena Tierra', 'Cerro Azul', 'Dos Ríos'], m: 'production (thousands of bags)', years: ['1990', '2000', '2010', '2020'], lo: 1, hi: 40 },
  { who: 'Sociologist Ana Kowalski', last: 'Kowalski', intro: 'examined how residents of one city commuted to work.', ent: 'commuting methods', ents: ['driving alone', 'carpooling', 'public transit', 'cycling'], m: 'share of commuters (percent)', years: ['1990', '2000', '2010', '2020'], lo: 2, hi: 75 },
  { who: 'Wildlife biologist Tara Quinn', last: 'Quinn', intro: 'counted large mammals in a national park.', ent: 'mammal species', ents: ['elk', 'bison', 'wolves', 'moose'], m: 'estimated population', years: ['1995', '2005', '2015', '2025'], lo: 20, hi: 900 },
  { who: 'Education researcher Malik Johnson', last: 'Johnson', intro: 'tracked enrollment in four college majors at a university.', ent: 'majors', ents: ['biology', 'computer science', 'history', 'economics'], m: 'number of students enrolled', years: ['2000', '2008', '2016', '2024'], lo: 80, hi: 1200 },
  { who: 'Ecologist Selin Aydın', last: 'Aydın', intro: 'counted sea otters at four coastal sites.', ent: 'sites', ents: ['Kelp Cove', 'Seal Rock', 'Otter Point', 'Driftwood Bay'], m: 'number of otters counted', years: ['1980', '1995', '2010', '2025'], lo: 5, hi: 90 },
  { who: 'Library scientist Noor Rahman', last: 'Rahman', intro: 'tracked checkouts at a public library by material type.', ent: 'material types', ents: ['print books', 'e-books', 'audiobooks', 'DVDs'], m: 'checkouts (thousands)', years: ['2008', '2013', '2018', '2023'], lo: 5, hi: 400 },
  { who: 'Public health researcher Ken Watanabe', last: 'Watanabe', intro: 'studied vaccination rates in four regions.', ent: 'regions', ents: ['Northern', 'Coastal', 'Central', 'Mountain'], m: 'vaccination rate (percent)', years: ['2000', '2005', '2010', '2015'], lo: 40, hi: 98 },
  { who: 'Ecologist Dara Fitzgerald', last: 'Fitzgerald', intro: 'counted native fish in a river after a dam was removed.', ent: 'fish species', ents: ['salmon', 'steelhead', 'lamprey', 'sturgeon'], m: 'number counted at the survey station', years: ['2012', '2015', '2018', '2021'], lo: 10, hi: 800 },
];

function sing(w: string): string {
  if (/species$/.test(w)) return w;
  if (/ies$/.test(w)) return w.slice(0, -3) + 'y';
  if (/(ches|shes|xes|sses)$/.test(w)) return w.slice(0, -2);
  return w.replace(/s$/, '');
}
function T(e: string) { return /^[A-Z]/.test(e) || /^the /.test(e) ? e : 'the ' + e; }
function TC(e: string) { const t = T(e); return t[0].toUpperCase() + t.slice(1); }
function ri(rnd: () => number, lo: number, hi: number) { return Math.floor(lo + rnd() * (hi - lo + 1)); }
function fmtN(n: number) { return n >= 1000 ? n.toLocaleString('en-US') : String(n); }
function distinctVals(rnd: () => number, n: number, lo: number, hi: number): number[] {
  if (hi - lo + 1 < n * 2) hi = lo + n * 2;
  const s = new Set<number>();
  while (s.size < n) s.add(ri(rnd, lo, hi));
  return [...s];
}

const LEAD = 'Strategy: First pin down exactly what the claim says (which group, which condition, which direction of change). Then check each choice against the table: the answer must be accurate AND directly address the claim. Accurate statements about the wrong group or the wrong comparison are traps.';

function condTable(s: CondScen, A: number[], B: number[]) {
  return {
    headers: [(x => x[0].toUpperCase() + x.slice(1))(sing(s.ent)), s.a, s.b],
    rows: s.ents.map((e, i) => [e, fmtN(A[i]), fmtN(B[i])]),
    caption: `${s.m[0].toUpperCase() + s.m.slice(1)} for four ${s.ent}`,
  };
}

export function genQuant(): RawQ[] {
  const out: RawQ[] = [];
  COND.forEach((s, si) => {
    const rnd = mulberry32(hashStr(s.who) + 17);
    const span = s.hi - s.lo;
    const gap = Math.max(1, Math.round(span * 0.08));
    // T1: B higher than A for every entity (hypothesis supported)
    {
      let A: number[], B: number[];
      let guard = 0;
      do {
        A = distinctVals(rnd, 4, s.lo, s.lo + Math.round(span * 0.6));
        B = A.map((a) => Math.min(s.hi, a + ri(rnd, gap, Math.round(span * 0.35))));
        if (++guard > 20000) throw new Error('T1 ' + s.who);
      } while (new Set(B).size < 4 || B.some((b, i) => b <= A[i]));
      const iMaxA = A.indexOf(Math.max(...A));
      const iMinB = B.indexOf(Math.min(...B));
      let j = (iMaxA + 1) % 4; if (j === iMinB) j = (j + 1) % 4;
      const k = [0, 1, 2, 3].find((x) => x !== iMaxA && x !== j)!;
      out.push({
        skill: 'evidence_quantitative', score: 1.4, source: 'template',
        passage: `${s.who} ${s.intro} ${s.last} recorded the ${s.m} for four ${s.ent} ${s.aPh} and ${s.bPh}. ${s.last} hypothesized that every one of the ${s.ent} would show a higher ${s.m.replace(/ \(.*\)$/, '')} ${s.bPh} than ${s.aPh}.`,
        table: condTable(s, A, B),
        prompt: `Which choice best describes data from the table that support ${s.last}'s hypothesis?`,
        correct: `For each of the four ${s.ent}, the value ${s.bPh} was greater than the value ${s.aPh}.`,
        wrongs: [
          `${TC(s.ents[iMaxA])} had the highest value ${s.aPh} of any of the ${s.ent}.`,
          `The value for ${T(s.ents[j])} was ${fmtN(B[j])} ${s.bPh}, lower than its value of ${fmtN(B[j] + ri(rnd, gap, gap * 3))} ${s.aPh}.`,
          `${TC(s.ents[k])} had a value of ${fmtN(B[k])} ${s.bPh}.`,
        ],
        why: `The hypothesis concerns all four ${s.ent}, and the table shows a higher value ${s.bPh} for every one of them, so this choice directly supports it.`,
        whyWrong: [
          `This is accurate, but it compares the ${s.ent} with one another ${s.aPh}; it says nothing about whether values rose ${s.bPh}.`,
          `This misreads the table: ${T(s.ents[j])}'s value ${s.aPh} was actually ${fmtN(A[j])}, which is lower than its value ${s.bPh}. It would also weaken, not support, the hypothesis.`,
          `This is accurate, but a single value for one of the ${s.ent} cannot show that every one of them increased.`,
        ],
        lead: LEAD, tag: 'all-increase',
      });
    }
    // T2: largest increase vs highest final value (classic trap)
    {
      let A: number[], B: number[], iBig: number, iTop: number;
      let tries = 0;
      do {
        A = distinctVals(rnd, 4, s.lo, s.lo + Math.round(span * 0.55));
        B = A.map((a) => Math.min(s.hi, a + ri(rnd, gap, Math.round(span * 0.4))));
        const inc = B.map((b, i) => b - A[i]);
        iBig = inc.indexOf(Math.max(...inc));
        iTop = B.indexOf(Math.max(...B));
        tries++;
      } while ((new Set(B.map((b, i) => b - A[i])).size < 4 || new Set(B).size < 4 || iBig === iTop || B.some((b, i) => b <= A[i])) && tries < 5000);
      const inc = B.map((b, i) => b - A[i]);
      const other = [0, 1, 2, 3].find((x) => x !== iBig && x !== iTop)!;
      const iMinA = A.indexOf(Math.min(...A));
      out.push({
        skill: 'evidence_quantitative', score: 2.6, source: 'template',
        passage: `${s.who} ${s.intro} ${s.last} recorded the ${s.m} for four ${s.ent} ${s.aPh} and ${s.bPh}. ${s.last} claims that, of the four, ${T(s.ents[iBig])} showed the greatest increase between the two conditions, from the "${s.a}" condition to the "${s.b}" condition.`,
        table: condTable(s, A, B),
        prompt: `Which choice most effectively uses data from the table to support ${s.last}'s claim?`,
        correct: `The value for ${T(s.ents[iBig])} rose from ${fmtN(A[iBig])} to ${fmtN(B[iBig])}, an increase of ${fmtN(inc[iBig])}, which is larger than the increase for any of the other ${s.ent}.`,
        wrongs: [
          `${TC(s.ents[iTop])} had a value of ${fmtN(B[iTop])} ${s.bPh}, the highest of any of the ${s.ent}.`,
          `The value for ${T(s.ents[other])} rose from ${fmtN(A[other])} to ${fmtN(B[other])}.`,
          iMinA === iBig
            ? `${TC(s.ents[iBig])} had the lowest value ${s.aPh} of any of the ${s.ent}.`
            : `${TC(s.ents[iBig])} had a value of ${fmtN(A[iBig])} ${s.aPh}, the lowest of any of the ${s.ent}.`,
        ],
        why: `The claim is about the size of the increase, and this choice gives ${T(s.ents[iBig])}'s increase (${fmtN(inc[iBig])}) and states that it exceeds every other increase, which the table confirms.`,
        whyWrong: [
          `This is accurate but describes the highest value ${s.bPh}, not the greatest increase; ${T(s.ents[iTop])} rose by only ${fmtN(inc[iTop])}.`,
          `This is accurate, but it describes a different group's change (${fmtN(inc[other])}) and doesn't compare it with ${T(s.ents[iBig])}'s.`,
          iMinA === iBig
            ? `Even though this is accurate, a low starting value says nothing about how much the value increased.`
            : `This is inaccurate (the lowest value ${s.aPh} belongs to ${T(s.ents[iMinA])}), and a starting value alone wouldn't show the size of an increase anyway.`,
        ],
        lead: LEAD, tag: 'greatest-change',
      });
    }
    // T3: exception — one entity decreased; complete an example
    {
      let A: number[], B: number[];
      const iDown = ri(rnd, 0, 3);
      let guard = 0;
      do {
        A = distinctVals(rnd, 4, s.lo + gap * 2, s.lo + Math.round(span * 0.6));
        B = A.map((a, i) => (i === iDown ? a - ri(rnd, gap, gap * 2) : Math.min(s.hi, a + ri(rnd, gap, Math.round(span * 0.3)))));
        if (++guard > 20000) throw new Error('T3 ' + s.who);
      } while (new Set(B).size < 4 || B.some((b) => b < s.lo * 0.5));
      const ups = [0, 1, 2, 3].filter((x) => x !== iDown);
      out.push({
        skill: 'evidence_quantitative', score: 2, source: 'template',
        passage: `${s.who} ${s.intro} For most of the four ${s.ent} that ${s.last} examined, the ${s.m.replace(/ \(.*\)$/, '')} was higher ${s.bPh} than ${s.aPh}. However, this pattern did not hold for all of them: ______`,
        table: condTable(s, A, B),
        prompt: 'Which choice most effectively uses data from the table to complete the statement?',
        correct: `the value for ${T(s.ents[iDown])} was ${fmtN(B[iDown])} ${s.bPh}, compared with ${fmtN(A[iDown])} ${s.aPh}.`,
        wrongs: [
          `the value for the ${s.ents[ups[0]]} was ${fmtN(B[ups[0]])} ${s.bPh}, compared with ${fmtN(A[ups[0]])} ${s.aPh}.`,
          `the value for the ${s.ents[ups[1]]} was ${fmtN(B[ups[1]])} ${s.bPh}, compared with ${fmtN(A[ups[1]])} ${s.aPh}.`,
          `the value for ${T(s.ents[iDown])} was ${fmtN(A[iDown])} ${s.bPh}, compared with ${fmtN(B[iDown])} ${s.aPh}.`,
        ],
        why: `The statement needs an exception to the pattern. ${TC(s.ents[iDown])} is the only group whose value was lower ${s.bPh} (${fmtN(B[iDown])}) than ${s.aPh} (${fmtN(A[iDown])}), and this choice reports those values correctly.`,
        whyWrong: [
          `This is accurate, but the ${s.ents[ups[0]]} follows the pattern (its value rose), so it is not an exception.`,
          `This is accurate, but the ${s.ents[ups[1]]} follows the pattern (its value rose), so it is not an exception.`,
          `This reverses the table's values for ${T(s.ents[iDown])}; as written, it would describe an increase, not an exception.`,
        ],
        lead: LEAD, tag: 'exception',
      });
    }
    // T4: entity X higher than entity Y under both conditions
    {
      let A: number[], B: number[], x: number, y: number;
      let tries = 0;
      do {
        A = distinctVals(rnd, 4, s.lo, s.lo + Math.round(span * 0.6));
        B = A.map((a) => Math.min(s.hi, a + ri(rnd, gap, Math.round(span * 0.35))));
        x = ri(rnd, 0, 3); y = (x + 1 + ri(rnd, 0, 2)) % 4;
        tries++;
      } while (!(A[x] > A[y] + gap && B[x] > B[y] + gap) && tries < 5000);
      const z = [0, 1, 2, 3].find((q) => q !== x && q !== y)!;
      out.push({
        skill: 'evidence_quantitative', score: 1.8, source: 'template',
        passage: `${s.who} ${s.intro} ${s.last} recorded the ${s.m} for four ${s.ent} ${s.aPh} and ${s.bPh}. According to ${s.last}, ${T(s.ents[x])} had a higher ${s.m.replace(/ \(.*\)$/, '')} than ${T(s.ents[y])} under both conditions.`,
        table: condTable(s, A, B),
        prompt: `Which choice most effectively uses data from the table to support ${s.last}'s conclusion?`,
        correct: `${TC(s.ents[x])} had values of ${fmtN(A[x])} ${s.aPh} and ${fmtN(B[x])} ${s.bPh}, while ${T(s.ents[y])} had values of ${fmtN(A[y])} and ${fmtN(B[y])}, respectively.`,
        wrongs: [
          `${TC(s.ents[x])} had a value of ${fmtN(B[x])} ${s.bPh}, while ${T(s.ents[y])} had a value of ${fmtN(B[y])}.`,
          `${TC(s.ents[x])} had values of ${fmtN(A[x])} ${s.aPh} and ${fmtN(B[x])} ${s.bPh}, while ${T(s.ents[z])} had values of ${fmtN(A[z])} and ${fmtN(B[z])}, respectively.`,
          `${TC(s.ents[y])} had values of ${fmtN(A[x])} ${s.aPh} and ${fmtN(B[x])} ${s.bPh}, while ${T(s.ents[x])} had values of ${fmtN(A[y])} and ${fmtN(B[y])}, respectively.`,
        ],
        why: `The conclusion requires ${T(s.ents[x])} to beat ${T(s.ents[y])} under both conditions, and this choice gives all four relevant values, showing exactly that.`,
        whyWrong: [
          `This is accurate but covers only one condition; the conclusion is about both conditions.`,
          `This is accurate but compares ${T(s.ents[x])} with ${T(s.ents[z])}, not with ${T(s.ents[y])}.`,
          `This swaps the two groups' values; according to the table, the higher values belong to ${T(s.ents[x])}.`,
        ],
        lead: LEAD, tag: 'both-conditions',
      });
    }
  });

  YEARS.forEach((s) => {
    const rnd = mulberry32(hashStr(s.who) + 99);
    const span = s.hi - s.lo;
    const gap = Math.max(1, Math.round(span * 0.06));
    const Y = s.years;
    const last = Y.length - 1;
    const table = (rows: number[][]) => ({
      headers: [(x => x[0].toUpperCase() + x.slice(1))(sing(s.ent)), ...Y],
      rows: s.ents.map((e, i) => [e, ...rows[i].map(fmtN)]),
      caption: `${s.m[0].toUpperCase() + s.m.slice(1)}, ${Y[0]}–${Y[last]}`,
    });
    const series = (kind: 'up' | 'down' | 'mixed') => {
      let sg = 0;
      for (;;) {
        const v = [ri(rnd, s.lo, s.hi)];
        for (let t = 1; t < Y.length; t++) {
          const step = ri(rnd, gap, gap * 3);
          if (kind === 'up') v.push(v[t - 1] + step);
          else if (kind === 'down') v.push(v[t - 1] - step);
          else v.push(v[t - 1] + (t % 2 ? step : -step));
        }
        if (v.every((x) => x >= Math.max(1, s.lo * 0.5) && x <= s.hi * 1.3)) return v;
        if (++sg > 100000) throw new Error('series ' + s.who + kind);
      }
    };
    const words = (v: number[]) => v.map((x, t) => `${fmtN(x)} in ${Y[t]}`).join(', ').replace(/, ([^,]*)$/, ', and $1');
    // Y1: steady rise
    {
      const iUp = ri(rnd, 0, 3);
      const rows = s.ents.map((_, i) => (i === iUp ? series('up') : series(i % 2 ? 'mixed' : 'down')));
      const iMix = rows.findIndex((r, i) => i !== iUp && !(r.every((x, t) => t === 0 || x > r[t - 1])));
      const iTopFirst = rows.map((r) => r[0]).indexOf(Math.max(...rows.map((r) => r[0])));
      const scr = [...rows[iUp]]; [scr[1], scr[2]] = [scr[2] + gap, scr[1]];
      out.push({
        skill: 'evidence_quantitative', score: 1.6, source: 'template',
        passage: `${s.who} ${s.intro} ${s.last} noted that the ${s.m.replace(/ \(.*\)$/, '')} for ${s.ents[iUp]} increased in every period shown in the table.`,
        table: table(rows),
        prompt: `Which choice most effectively uses data from the table to support ${s.last}'s observation?`,
        correct: `The value for ${s.ents[iUp]} was ${words(rows[iUp])}.`,
        wrongs: [
          `The value for ${s.ents[iMix]} was ${words(rows[iMix])}.`,
          `The value for ${s.ents[iUp]} was ${words(scr)}.`,
          iTopFirst !== iUp ? `In ${Y[0]}, ${s.ents[iTopFirst]} had the highest value of the four ${s.ent}, at ${fmtN(rows[iTopFirst][0])}.` : `In ${Y[0]}, ${s.ents[iUp]} had a value of ${fmtN(rows[iUp][0])}.`,
        ],
        why: `The observation is that ${s.ents[iUp]} rose in every period. This choice accurately lists its values, each higher than the one before.`,
        whyWrong: [
          `This is accurate, but it describes ${s.ents[iMix]}, not ${s.ents[iUp]}, and those values did not rise every period.`,
          `This misreports the table's values for ${s.ents[iUp]}, and as written the values do not rise in every period.`,
          `A single year's value cannot show a steady increase over time.`,
        ],
        lead: LEAD, tag: 'steady-rise',
      });
    }
    // Y2: overtaking
    {
      let rows: number[][], a: number, b: number;
      let tries = 0;
      do {
        rows = s.ents.map(() => series(rnd() < 0.5 ? 'up' : 'mixed'));
        a = ri(rnd, 0, 3); b = (a + 1 + ri(rnd, 0, 2)) % 4;
        tries++;
      } while (!(rows[a][0] < rows[b][0] - gap && rows[a][last] > rows[b][last] + gap) && tries < 20000);
      if (tries >= 20000) throw new Error('overtake failed ' + s.who);
      out.push({
        skill: 'evidence_quantitative', score: 2.5, source: 'template',
        passage: `${s.who} ${s.intro} ${s.last} argues that ${s.ents[a]} overtook ${s.ents[b]} during the period shown, going from a lower ${s.m.replace(/ \(.*\)$/, '')} to a higher one.`,
        table: table(rows),
        prompt: `Which choice most effectively uses data from the table to support ${s.last}'s argument?`,
        correct: `In ${Y[0]}, the value for ${s.ents[a]} (${fmtN(rows[a][0])}) was lower than that for ${s.ents[b]} (${fmtN(rows[b][0])}), but in ${Y[last]}, the value for ${s.ents[a]} (${fmtN(rows[a][last])}) was higher than that for ${s.ents[b]} (${fmtN(rows[b][last])}).`,
        wrongs: [
          `In ${Y[last]}, the value for ${s.ents[a]} was ${fmtN(rows[a][last])}, while the value for ${s.ents[b]} was ${fmtN(rows[b][last])}.`,
          `The value for ${s.ents[a]} was ${fmtN(rows[a][0])} in ${Y[0]} and ${fmtN(rows[a][last])} in ${Y[last]}.`,
          `In ${Y[0]}, the value for ${s.ents[a]} (${fmtN(rows[b][0])}) was higher than that for ${s.ents[b]} (${fmtN(rows[a][0])}).`,
        ],
        why: `Overtaking requires two facts: ${s.ents[a]} started below ${s.ents[b]} and ended above it. This choice gives both, using accurate values from the table.`,
        whyWrong: [
          `This is accurate, but it shows only the final year; without the first year, it doesn't show that ${s.ents[a]} started lower.`,
          `This is accurate, but it never compares ${s.ents[a]} with ${s.ents[b]}.`,
          `This swaps the ${Y[0]} values; according to the table, ${s.ents[a]} was lower, not higher, in ${Y[0]}.`,
        ],
        lead: LEAD, tag: 'overtake',
      });
    }
    // Y3: largest overall decline
    {
      let rows: number[][], iD: number;
      let tries = 0;
      do {
        rows = s.ents.map((_, i) => series(i === 0 ? 'down' : rnd() < 0.4 ? 'down' : rnd() < 0.5 ? 'up' : 'mixed'));
        const ch = rows.map((r) => r[last] - r[0]);
        iD = ch.indexOf(Math.min(...ch));
        tries++;
      } while ((new Set(rows.map((r) => r[last] - r[0])).size < 4 || rows[iD][last] >= rows[iD][0]) && tries < 5000);
      const ch = rows.map((r) => r[last] - r[0]);
      const others = [0, 1, 2, 3].filter((i) => i !== iD);
      const iLowLast = rows.map((r) => r[last]).indexOf(Math.min(...rows.map((r) => r[last])));
      const w3i = others.find((i) => i !== iLowLast) ?? others[0];
      out.push({
        skill: 'evidence_quantitative', score: 2.7, source: 'template',
        passage: `${s.who} ${s.intro} According to ${s.last}, between ${Y[0]} and ${Y[last]}, ${s.ents[iD]} experienced a larger drop in ${s.m.replace(/ \(.*\)$/, '')} than any of the other ${s.ent}.`,
        table: table(rows),
        prompt: `Which choice most effectively uses data from the table to support ${s.last}'s claim?`,
        correct: `The value for ${s.ents[iD]} fell from ${fmtN(rows[iD][0])} to ${fmtN(rows[iD][last])}, a decrease of ${fmtN(-ch[iD])}, greater than the change for any other ${sing(s.ent)} in the table.`,
        wrongs: [
          iLowLast !== iD ? `In ${Y[last]}, ${s.ents[iLowLast]} had the lowest value of the four ${s.ent}, at ${fmtN(rows[iLowLast][last])}.` : `In ${Y[last]}, ${s.ents[iD]} had a value of ${fmtN(rows[iD][last])}.`,
          `The value for ${s.ents[w3i]} changed from ${fmtN(rows[w3i][0])} in ${Y[0]} to ${fmtN(rows[w3i][last])} in ${Y[last]}.`,
          `The value for ${s.ents[iD]} fell from ${fmtN(rows[iD][0])} in ${Y[0]} to ${fmtN(rows[iD][1])} in ${Y[1]}.`,
        ],
        why: `The claim compares overall drops from ${Y[0]} to ${Y[last]}. This choice reports ${s.ents[iD]}'s decline accurately and states that it is the largest, which the table confirms.`,
        whyWrong: [
          iLowLast !== iD ? `This is accurate, but having the lowest final value is not the same as having the largest drop.` : `This is accurate, but a single value cannot show the size of a drop.`,
          `This is accurate, but it describes a different ${sing(s.ent)} and makes no comparison with ${s.ents[iD]}.`,
          `This is accurate, but it covers only ${Y[0]} to ${Y[1]}, not the whole period, and it makes no comparison with the other ${s.ent}.`,
        ],
        lead: LEAD, tag: 'largest-decline',
      });
    }
    // Y4: in the first year X was lowest, by the last year X was highest
    {
      let rows: number[][], x: number;
      let tries = 0;
      do {
        rows = s.ents.map(() => series(rnd() < 0.5 ? 'up' : 'mixed'));
        const f = rows.map((r) => r[0]), l = rows.map((r) => r[last]);
        x = f.indexOf(Math.min(...f));
        tries++;
        if (l.indexOf(Math.max(...l)) === x && new Set(f).size === 4 && new Set(l).size === 4) break;
      } while (tries < 50000);
      if (tries >= 50000) throw new Error('y4 failed ' + s.who);
      const f = rows.map((r) => r[0]);
      const iTopFirst = f.indexOf(Math.max(...f));
      const o = [0, 1, 2, 3].find((i) => i !== x && i !== iTopFirst)!;
      out.push({
        skill: 'evidence_quantitative', score: 2.2, source: 'template',
        passage: `${s.who} ${s.intro} ${s.last} points out that ${s.ents[x]} went from having the lowest ${s.m.replace(/ \(.*\)$/, '')} of the four ${s.ent} in ${Y[0]} to having the highest in ${Y[last]}.`,
        table: table(rows),
        prompt: `Which choice most effectively uses data from the table to support ${s.last}'s point?`,
        correct: `${TC(s.ents[x])} had a value of ${fmtN(rows[x][0])} in ${Y[0]}, lower than any other ${sing(s.ent)}, and ${fmtN(rows[x][last])} in ${Y[last]}, higher than any other.`,
        wrongs: [
          `${TC(s.ents[iTopFirst])} had the highest value of the four ${s.ent} in ${Y[0]}, at ${fmtN(rows[iTopFirst][0])}.`,
          `${TC(s.ents[x])} had a value of ${fmtN(rows[x][last])} in ${Y[last]}.`,
          `${TC(s.ents[o])} had a value of ${fmtN(rows[o][0])} in ${Y[0]} and ${fmtN(rows[o][last])} in ${Y[last]}.`,
        ],
        why: `The point has two parts—lowest in ${Y[0]} and highest in ${Y[last]}—and this choice accurately supports both with values from the table.`,
        whyWrong: [
          `This is accurate, but it is about a different ${sing(s.ent)} and only one year.`,
          `This is accurate, but it gives only the final value and doesn't show that it was the highest or that ${s.ents[x]} started lowest.`,
          `This is accurate, but it describes a different ${sing(s.ent)}.`,
        ],
        lead: LEAD, tag: 'lowest-to-highest',
      });
    }
  });
  return out;
}

export { shuffle, pick };
