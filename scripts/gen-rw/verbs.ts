// Minimal English verb conjugator for the conventions generator.
export interface VForms { base: string; s: string; past: string; part: string; ing: string; }

const IRR: Record<string, [string, string]> = {
  // lemma: [past, participle]
  be: ['was', 'been'], have: ['had', 'had'], do: ['did', 'done'], go: ['went', 'gone'], make: ['made', 'made'],
  take: ['took', 'taken'], give: ['gave', 'given'], find: ['found', 'found'], show: ['showed', 'shown'],
  grow: ['grew', 'grown'], know: ['knew', 'known'], see: ['saw', 'seen'], write: ['wrote', 'written'],
  begin: ['began', 'begun'], become: ['became', 'become'], build: ['built', 'built'], bring: ['brought', 'brought'],
  choose: ['chose', 'chosen'], draw: ['drew', 'drawn'], drive: ['drove', 'driven'], eat: ['ate', 'eaten'],
  fall: ['fell', 'fallen'], feel: ['felt', 'felt'], fly: ['flew', 'flown'], hold: ['held', 'held'], keep: ['kept', 'kept'],
  lead: ['led', 'led'], leave: ['left', 'left'], lose: ['lost', 'lost'], meet: ['met', 'met'], pay: ['paid', 'paid'],
  rise: ['rose', 'risen'], run: ['ran', 'run'], sell: ['sold', 'sold'], send: ['sent', 'sent'], set: ['set', 'set'],
  speak: ['spoke', 'spoken'], spend: ['spent', 'spent'], stand: ['stood', 'stood'], teach: ['taught', 'taught'],
  tell: ['told', 'told'], think: ['thought', 'thought'], throw: ['threw', 'thrown'], understand: ['understood', 'understood'],
  wear: ['wore', 'worn'], win: ['won', 'won'], break: ['broke', 'broken'], catch: ['caught', 'caught'], buy: ['bought', 'bought'],
  come: ['came', 'come'], freeze: ['froze', 'frozen'], hide: ['hid', 'hidden'], seek: ['sought', 'sought'],
  spread: ['spread', 'spread'], shed: ['shed', 'shed'], cut: ['cut', 'cut'], put: ['put', 'put'], read: ['read', 'read'],
  sing: ['sang', 'sung'], bear: ['bore', 'borne'], weave: ['wove', 'woven'], light: ['lit', 'lit'], sink: ['sank', 'sunk'],
  swim: ['swam', 'swum'], dig: ['dug', 'dug'], forget: ['forgot', 'forgotten'], get: ['got', 'gotten'], undergo: ['underwent', 'undergone'],
  overcome: ['overcame', 'overcome'], withstand: ['withstood', 'withstood'], mislead: ['misled', 'misled'], feed: ['fed', 'fed'],
  arise: ['arose', 'arisen'], strike: ['struck', 'struck'], shine: ['shone', 'shone'], lie: ['lay', 'lain'], say: ['said', 'said'],
  mean: ['meant', 'meant'], hear: ['heard', 'heard'], sit: ['sat', 'sat'], drink: ['drank', 'drunk'], shake: ['shook', 'shaken'],
  forecast: ['forecast', 'forecast'], uphold: ['upheld', 'upheld'], rebuild: ['rebuilt', 'rebuilt'], rewrite: ['rewrote', 'rewritten'],
};

const DOUBLE = new Set(['plan', 'stop', 'drop', 'ship', 'map', 'tap', 'grip', 'trap', 'admit', 'commit', 'permit', 'occur', 'refer',
  'prefer', 'control', 'patrol', 'propel', 'compel', 'expel', 'regret', 'submit', 'transmit', 'emit', 'omit', 'equip', 'rob',
  'skip', 'swim', 'run', 'begin', 'win', 'sit', 'set', 'cut', 'put', 'get', 'dig', 'forget', 'recur', 'confer', 'deter', 'trim', 'chop',
  'scan', 'strip', 'wrap', 'step', 'clap', 'snap', 'spin', 'trek', 'star', 'stir', 'blur', 'shop', 'tag', 'jog', 'hum', 'beg', 'flip',
  'slip', 'drip', 'pin', 'plot', 'knit', 'outnumber_x', 'program', 'quiz', 'thin']);

export function forms(lemma: string): VForms {
  if (lemma === 'be') return { base: 'be', s: 'is', past: 'was', part: 'been', ing: 'being' };
  if (lemma === 'have') return { base: 'have', s: 'has', past: 'had', part: 'had', ing: 'having' };
  if (lemma === 'do') return { base: 'do', s: 'does', past: 'did', part: 'done', ing: 'doing' };
  if (lemma === 'go') return { base: 'go', s: 'goes', past: 'went', part: 'gone', ing: 'going' };
  // multiword phrasal verbs: conjugate first word
  if (lemma.includes(' ')) {
    const [h, ...rest] = lemma.split(' ');
    const f = forms(h);
    const t = ' ' + rest.join(' ');
    return { base: f.base + t, s: f.s + t, past: f.past + t, part: f.part + t, ing: f.ing + t };
  }
  const l = lemma;
  let s: string;
  if (/(s|sh|ch|x|z|o)$/.test(l)) s = l + 'es';
  else if (/[^aeiou]y$/.test(l)) s = l.slice(0, -1) + 'ies';
  else s = l + 's';
  let reg: string;
  if (/e$/.test(l)) reg = l + 'd';
  else if (/[^aeiou]y$/.test(l)) reg = l.slice(0, -1) + 'ied';
  else if (DOUBLE.has(l)) reg = l + l[l.length - 1] + 'ed';
  else reg = l + 'ed';
  let ing: string;
  if (/ie$/.test(l)) ing = l.slice(0, -2) + 'ying';
  else if (/(ee|oe|ye)$/.test(l)) ing = l + 'ing';
  else if (/e$/.test(l)) ing = l.slice(0, -1) + 'ing';
  else if (DOUBLE.has(l)) ing = l + l[l.length - 1] + 'ing';
  else ing = l + 'ing';
  const irr = IRR[l];
  return { base: l, s, past: irr ? irr[0] : reg, part: irr ? irr[1] : reg, ing };
}

// Number-marked forms used by agreement questions.
export function agree(lemma: string, num: 's' | 'p', tense: 'pres' | 'perf' | 'prog' | 'past'): string {
  const f = forms(lemma);
  if (lemma === 'be') {
    if (tense === 'pres') return num === 's' ? 'is' : 'are';
    if (tense === 'past') return num === 's' ? 'was' : 'were';
    if (tense === 'perf') return num === 's' ? 'has been' : 'have been';
    return num === 's' ? 'is being' : 'are being';
  }
  if (tense === 'pres') return num === 's' ? f.s : f.base;
  if (tense === 'perf') return (num === 's' ? 'has ' : 'have ') + f.part;
  if (tense === 'prog') return (num === 's' ? 'is ' : 'are ') + f.ing;
  // past is not number-marked except for be; use progressive past
  return (num === 's' ? 'was ' : 'were ') + f.ing;
}
