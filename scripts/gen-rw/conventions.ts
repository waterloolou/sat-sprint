// Standard English Conventions generator.
// Passages are authored with inline slots: {kind|arg|arg...}. Each slot becomes one question:
// that slot is blanked, every other slot is rendered in its correct form.
import { RawQ, CONV_PROMPT, BLANK, cap, mulberry32, hashStr, clean } from './lib';
import { agree, forms } from './verbs';

type Opt = { t: string; why: string };
interface Built { correct: string; why: string; wrongs: Opt[]; lead: string; skill: 'boundaries' | 'form_structure_sense'; base: number; tag: string; }

const SUBJ = new Set(['I', 'he', 'she', 'we', 'they', 'who']);

const SVA_LEAD: Record<string, string> = {
  plain: 'Rule: A verb must agree in number with its subject. Singular subjects take singular verbs (is, has, suggests); plural subjects take plural verbs (are, have, suggest).',
  int: 'Rule: A verb agrees with its subject, not with a noun inside a phrase that comes between them. Cross out the interrupting phrase and match the verb to the subject that is left.',
  col: 'Rule: A collective noun (team, committee, colony, jury, collection, series) names a single group and usually takes a singular verb.',
  each: 'Rule: Each, every, either, neither, one, and words ending in -body or -one are grammatically singular, even when followed by "of the [plural noun]."',
  inv: 'Rule: In an inverted sentence (one that begins with "there," "here," or a prepositional phrase), the subject comes after the verb. Find it, then match the verb to it.',
  cmp: 'Rule: Two or more subjects joined by "and" form a compound subject, which is plural.',
  nor: 'Rule: When subjects are joined by "or" or "nor," the verb agrees with the subject closer to it.',
  rel: 'Rule: In a relative clause (that, which, who), the verb agrees with the noun the relative pronoun refers to.',
  ger: 'Rule: A gerund phrase or a clause used as a subject (for example, "Collecting rare seeds" or "What the team found") is singular.',
  title: 'Rule: The title of a single work is singular, even if it contains plural words.',
  num: 'Rule: "The number of [plural noun]" is singular, but "a number of [plural noun]" is plural; amounts treated as a single quantity are singular.',
};

const SVA_NOTE: Record<string, (h: string, n: string) => string> = {
  plain: (h, n) => `The subject is "${h}," which is ${n}.`,
  int: (h, n) => `The subject is "${h}," which is ${n}; the noun(s) in the interrupting phrase between the subject and the verb do not affect agreement.`,
  col: (h) => `"${h}" is a collective noun that names one group, so it is singular.`,
  each: (h) => `"${h}" is grammatically singular.`,
  inv: (h, n) => `The sentence is inverted: the subject, "${h}," follows the verb and is ${n}.`,
  cmp: (h) => `The compound subject "${h}" is joined by "and," so it is plural.`,
  nor: (h, n) => `With "or"/"nor," the verb agrees with the nearer subject, "${h}," which is ${n}.`,
  rel: (h, n) => `The relative pronoun refers back to "${h}," which is ${n}.`,
  ger: (h) => `The subject "${h}" is a single activity or idea, so it is singular.`,
  title: (h) => `"${h}" is the title of one work, so it is singular.`,
  num: (h, n) => `The subject "${h}" is ${n}.`,
};

const SVA_BASE: Record<string, number> = { plain: 1, int: 2.2, col: 2.4, each: 2.1, inv: 2.8, cmp: 2, nor: 3, rel: 3, ger: 2.4, title: 2.6, num: 2.8 };

const X_CODES: Record<string, { skill: 'boundaries' | 'form_structure_sense'; lead: string; base: number; tag: string; wrong: string }> = {
  par: { skill: 'form_structure_sense', base: 2.4, tag: 'parallelism', lead: 'Rule: Items in a list or pair joined by a conjunction must have the same grammatical form (parallel structure).', wrong: 'This choice breaks parallel structure with the other items in the series.' },
  cmp: { skill: 'form_structure_sense', base: 2.6, tag: 'comparison', lead: 'Rule: Comparisons must be logical—compare like with like (for example, one city\'s rainfall with another city\'s rainfall, not with the other city itself).', wrong: 'This choice creates an illogical comparison or uses the wrong comparative form.' },
  irr: { skill: 'form_structure_sense', base: 2, tag: 'verb form', lead: 'Rule: Perfect tenses (has/have/had + verb) and passive constructions require the past participle, which for irregular verbs differs from the simple past (had begun, not had began).', wrong: 'This choice uses an incorrect verb form for this construction.' },
  who: { skill: 'form_structure_sense', base: 2.6, tag: 'pronoun case', lead: 'Rule: Use "who" for subjects and "whom" for objects; use "whose" for possession and "who\'s" only to mean "who is."', wrong: 'This choice uses the wrong form of the relative pronoun.' },
  mood: { skill: 'form_structure_sense', base: 2.8, tag: 'verb form', lead: 'Rule: Verb forms must fit the structure of the sentence (for example, a verb after a helping verb such as "can" or "will" takes its base form).', wrong: 'This choice uses a verb form that does not fit the sentence structure.' },
  pnr: { skill: 'form_structure_sense', base: 2.4, tag: 'pronoun', lead: 'Rule: A pronoun must clearly agree in number and person with the noun it refers to.', wrong: 'This choice does not agree with its antecedent.' },
  pos: { skill: 'form_structure_sense', base: 2.2, tag: 'possessive', lead: 'Rule: Apostrophes show possession or form contractions; plain plurals take no apostrophe.', wrong: 'This choice uses an apostrophe (or omits one) incorrectly.' },
  sva: { skill: 'form_structure_sense', base: 2.4, tag: 'agreement', lead: SVA_LEAD.plain, wrong: 'This verb does not agree in number with its subject.' },
  punc: { skill: 'boundaries', base: 2.4, tag: 'punctuation', lead: 'Rule: Punctuation must match the structure of the sentence—independent clauses need a period, semicolon, or comma + coordinating conjunction; nonessential elements need matching marks; nothing separates a subject from its verb or a verb from its object.', wrong: 'This choice punctuates the sentence incorrectly.' },
  app: { skill: 'boundaries', base: 2.6, tag: 'restrictive vs nonrestrictive', lead: 'Rule: Essential (restrictive) information that identifies which one is meant takes no commas; nonessential information is set off by a matching pair of commas or dashes.', wrong: 'This choice punctuates the essential/nonessential element incorrectly.' },
};

function opp(n: string) { return n === 's' ? 'p' : 's'; }
function numWord(n: string) { return n === 's' ? 'singular' : 'plural'; }

function build(kind: string, a: string[], rnd: () => number): Built {
  switch (kind) {
    case 'ic': {
      const [A, B] = a;
      const semi = rnd() < 0.55;
      const correct = semi ? `${A}; ${B}` : `${A}. ${cap(B)}`;
      return {
        skill: 'boundaries', base: 1.4, tag: 'independent clauses',
        lead: 'Rule: Two independent clauses (each could stand alone as a sentence) must be separated by a period or a semicolon, or joined by a comma plus a coordinating conjunction (for, and, nor, but, or, yet, so).',
        correct,
        why: `The words before the blank and the words after it each form a complete independent clause, so a ${semi ? 'semicolon' : 'period'} correctly separates them.`,
        wrongs: [
          { t: `${A}, ${B}`, why: 'A comma alone cannot join two independent clauses; this creates a comma splice.' },
          { t: `${A} ${B}`, why: 'With no punctuation between the two independent clauses, this creates a run-on (fused) sentence.' },
          { t: `${A} and ${B}`, why: 'When "and" joins two independent clauses, a comma is required before it; without the comma, this is a run-on.' },
        ],
      };
    }
    case 'fb': {
      const [c, A, B] = a;
      const pool: Opt[] = [
        { t: `${A} ${c} ${B}`, why: `Without a comma before "${c}," the two independent clauses run together.` },
        { t: `${A} ${c}, ${B}`, why: `The comma belongs before the conjunction "${c}," not after it.` },
        { t: `${A}, ${c}, ${B}`, why: `The comma before "${c}" is right, but no comma belongs after the conjunction.` },
        { t: `${A}; ${c}, ${B}`, why: `A semicolon should not be paired with the coordinating conjunction "${c}" here, and no comma belongs after the conjunction.` },
      ];
      const wr = pool.sort(() => rnd() - 0.5).slice(0, 3);
      return {
        skill: 'boundaries', base: 1.5, tag: 'FANBOYS',
        lead: 'Rule: When a coordinating conjunction (FANBOYS: for, and, nor, but, or, yet, so) joins two independent clauses, put a comma before the conjunction and none after it.',
        correct: `${A}, ${c} ${B}`,
        why: `Both sides of "${c}" are independent clauses, so a comma goes before the conjunction.`,
        wrongs: wr,
      };
    }
    case 'colist': {
      const [A, B] = a;
      return {
        skill: 'boundaries', base: 1.6, tag: 'colon before list',
        lead: 'Rule: Use a colon after a complete independent clause to introduce a list, an example, or an explanation.',
        correct: `${A}: ${B}`,
        why: 'The words before the blank form a complete independent clause that announces a list, so a colon is the correct mark to introduce it.',
        wrongs: [
          { t: `${A}; ${B}`, why: 'A semicolon must separate two independent clauses, but what follows is a list, not a clause.' },
          { t: `${A} ${B}`, why: 'With no punctuation, the list runs directly into the clause that introduces it.' },
          { t: `${A}, ${B}`, why: 'A comma makes the list read as if it were more items in a series; a colon is the mark that introduces a list after a complete clause.' },
        ],
      };
    }
    case 'noco': {
      const [A, B] = a;
      return {
        skill: 'boundaries', base: 2, tag: 'no punctuation verb/object',
        lead: 'Rule: Do not put any punctuation between a verb (or a preposition) and the words that complete it, even when those words form a list. A colon can only follow a complete independent clause.',
        correct: `${A} ${B}`,
        why: `"${A}" needs the words that follow it to complete its meaning, so no punctuation should separate them.`,
        wrongs: [
          { t: `${A}: ${B}`, why: `A colon must follow a complete independent clause; the clause ending in "${A}" is not complete without what follows.` },
          { t: `${A}; ${B}`, why: 'A semicolon must separate two independent clauses; here it would cut the clause off from the words that complete it.' },
          { t: `${A}, ${B}`, why: `A comma would needlessly separate "${A}" from the words that complete it.` },
        ],
      };
    }
    case 'nosv': {
      const [A, B] = a;
      return {
        skill: 'boundaries', base: 2.2, tag: 'no punctuation subject/verb',
        lead: 'Rule: Never separate a subject from its verb with a single punctuation mark, no matter how long the subject is.',
        correct: `${A} ${B}`,
        why: `Everything before "${B}" is the subject of the verb "${B}," so no punctuation should come between them.`,
        wrongs: [
          { t: `${A}, ${B}`, why: 'A single comma would separate the subject from its verb.' },
          { t: `${A}; ${B}`, why: 'A semicolon must separate two independent clauses, but the words before it are only the subject.' },
          { t: `${A}—${B}`, why: 'A single dash would interrupt the subject and its verb; dashes either come in pairs around extra information or set off a final element.' },
        ],
      };
    }
    case 'colexp': {
      const [A, B] = a;
      return {
        skill: 'boundaries', base: 2.5, tag: 'colon before explanation',
        lead: 'Rule: A colon can follow a complete independent clause to introduce an explanation, definition, or example, even if what follows is only a phrase.',
        correct: `${A}: ${B}`,
        why: 'The clause before the blank is complete and sets up the phrase after it, which explains or names what was just mentioned, so a colon fits.',
        wrongs: [
          { t: `${A}; ${B}`, why: 'A semicolon requires an independent clause on both sides, but what follows is only a phrase.' },
          { t: `${A} ${B}`, why: 'Without punctuation, the explanatory phrase runs into the clause, and the sentence no longer reads correctly.' },
          { t: `${A}. ${cap(B)}`, why: 'A period would leave the phrase that follows as a sentence fragment.' },
        ],
      };
    }
    case 'close':
    case 'open': {
      const [o, A, B] = a;
      const isComma = o === ',';
      const mark = (m: string) => (m === '—' ? `${A}—${B}` : `${A}${m} ${B}`);
      const role = kind === 'close' ? 'closes' : 'opens';
      const other = kind === 'close' ? 'opened' : 'closed';
      const name = isComma ? 'comma' : 'dash';
      const wr: Opt[] = [];
      wr.push(isComma
        ? { t: mark('—'), why: `The nonessential element is ${other} with a comma, so it can't be ${kind === 'close' ? 'closed' : 'opened'} with a dash; the marks must match.` }
        : { t: mark(','), why: `The nonessential element is ${other} with a dash, so it can't be ${kind === 'close' ? 'closed' : 'opened'} with a comma; the marks must match.` });
      wr.push({ t: mark(';'), why: 'A semicolon cannot set off a nonessential element; it is used between independent clauses.' });
      wr.push({ t: `${A} ${B}`, why: `Without a ${name} here, the nonessential element is not properly set off from the rest of the sentence.` });
      return {
        skill: 'boundaries', base: kind === 'close' ? 2.1 : 2.5, tag: isComma ? 'comma pair' : 'dash pair',
        lead: 'Rule: A nonessential element (extra information that could be removed without breaking the sentence) must be set off by a matching pair of marks: two commas, two dashes, or two parentheses.',
        correct: isComma ? `${A}, ${B}` : `${A}—${B}`,
        why: `The ${name} here ${role} a nonessential element whose other boundary is also marked with a ${name}, so the pair matches.`,
        wrongs: wr,
      };
    }
    case 'intro': {
      const [A, B] = a;
      return {
        skill: 'boundaries', base: 1.2, tag: 'introductory element',
        lead: 'Rule: Use a comma to separate an introductory phrase or dependent clause from the main clause that follows it.',
        correct: `${A}, ${B}`,
        why: 'The words before the blank form an introductory element that cannot stand alone, so a comma separates it from the main clause.',
        wrongs: [
          { t: `${A}; ${B}`, why: 'A semicolon must join two independent clauses, but the introductory element before the blank cannot stand alone.' },
          { t: `${A}: ${B}`, why: 'A colon must follow an independent clause, and the introductory element is not one.' },
          { t: `${A}. ${cap(B)}`, why: 'A period would leave the introductory element as a sentence fragment.' },
        ],
      };
    }
    case 'restr': {
      const [A, B] = a;
      return {
        skill: 'boundaries', base: 2.6, tag: 'restrictive element',
        lead: 'Rule: Restrictive (essential) information, such as a name that tells you exactly which person or thing is meant, is not set off with commas.',
        correct: `${A} ${B}`,
        why: `"${B}" identifies exactly which ${A.split(' ').slice(-1)[0]} the text means, so it is essential and takes no commas.`,
        wrongs: [
          { t: `${A}, ${B},`, why: `Commas around "${B}" would mark it as removable extra information, but it is needed to identify who or what is meant.` },
          { t: `${A}, ${B}`, why: `A single comma separates the essential "${B}" from the noun it identifies and is left unmatched.` },
          { t: `${A} ${B},`, why: 'A single comma after the name is unmatched and needlessly cuts the noun phrase off from the rest of the sentence.' },
        ],
      };
    }
    case 'qdir': {
      const [A, B] = a;
      return {
        skill: 'boundaries', base: 2, tag: 'question mark',
        lead: 'Rule: A direct question ends with a question mark. An indirect question, one reported inside a statement (often with "whether," "how," or "why" and normal subject-verb order), ends with a period.',
        correct: `${A}? ${cap(B)}`,
        why: 'The sentence before the blank asks a direct question (it uses question word order), so it must end with a question mark.',
        wrongs: [
          { t: `${A}. ${cap(B)}`, why: 'The sentence is a direct question, so a period is the wrong end mark.' },
          { t: `${A}, ${B}`, why: 'A comma neither ends the question nor can join it to the next independent clause; this is a comma splice.' },
          { t: `${A}; ${B}`, why: 'A semicolon cannot end a direct question; a question mark is required.' },
        ],
      };
    }
    case 'qind': {
      const [A, B] = a;
      return {
        skill: 'boundaries', base: 2.3, tag: 'indirect question',
        lead: 'Rule: An indirect question, one reported inside a statement (often with "whether," "if," "how," or "why" and normal subject-verb order), ends with a period, not a question mark.',
        correct: `${A}. ${cap(B)}`,
        why: 'The sentence only reports a question; it is a statement in normal word order, so it ends with a period.',
        wrongs: [
          { t: `${A}? ${cap(B)}`, why: 'The sentence is an indirect question (a statement about a question), so it does not take a question mark.' },
          { t: `${A}, ${B}`, why: 'A comma cannot join these two independent clauses; this is a comma splice.' },
          { t: `${A} ${B}`, why: 'With no punctuation, the two independent clauses run together.' },
        ],
      };
    }
    case 'ca': {
      const [adv, A, B] = a;
      const semi = rnd() < 0.6;
      return {
        skill: 'boundaries', base: 2.1, tag: 'conjunctive adverb',
        lead: 'Rule: Words such as however, therefore, moreover, consequently, and instead are conjunctive adverbs, not conjunctions. When one begins a new independent clause, put a semicolon or period before it and a comma after it.',
        correct: semi ? `${A}; ${adv}, ${B}` : `${A}. ${cap(adv)}, ${B}`,
        why: `Each side is an independent clause, so a ${semi ? 'semicolon' : 'period'} goes before "${adv}" and a comma follows it.`,
        wrongs: [
          { t: `${A}, ${adv}, ${B}`, why: `"${adv}" is not a conjunction, so commas alone cannot join the two independent clauses; this is a comma splice.` },
          { t: `${A}; ${adv} ${B}`, why: `The semicolon is right, but "${adv}" needs a comma after it when it introduces the clause.` },
          { t: `${A} ${adv}, ${B}`, why: 'Nothing separates the first independent clause from the second, creating a run-on.' },
        ],
      };
    }
    case 'semis': {
      const [A, B] = a;
      return {
        skill: 'boundaries', base: 2.6, tag: 'semicolons in series',
        lead: 'Rule: When the items in a list already contain commas, separate the items with semicolons so readers can tell where each item ends.',
        correct: `${A}; ${B}`,
        why: 'Each item in this list contains its own comma, so semicolons are needed between items.',
        wrongs: [
          { t: `${A}, ${B}`, why: 'Because the items already contain commas, separating them with commas makes it unclear where one item ends and the next begins.' },
          { t: `${A}: ${B}`, why: 'A colon introduces a list; it is not used between items in one.' },
          { t: `${A} ${B}`, why: 'With no punctuation, two separate items run together.' },
        ],
      };
    }
    // ---------------- FORM, STRUCTURE, AND SENSE ----------------
    case 'sva': {
      const [n, t, lemma, head, cat = 'plain'] = a;
      const correct = agree(lemma, n as any, t as any);
      const tenses = lemma === 'be' ? ['pres', 'past', 'perf'] : ['pres', 'perf', 'prog'];
      const o = opp(n);
      const wr = tenses.map((tt) => agree(lemma, o as any, tt as any)).map((w) => ({ t: w, why: `"${w}" is a ${numWord(o)} verb form, but the subject, "${head}," is ${numWord(n)}.` }));
      return {
        skill: 'form_structure_sense', base: SVA_BASE[cat] ?? 2, tag: 'subject-verb agreement:' + cat,
        lead: SVA_LEAD[cat] ?? SVA_LEAD.plain,
        correct,
        why: `${SVA_NOTE[cat](head, numWord(n))} The ${numWord(n)} verb "${correct}" agrees with it.`,
        wrongs: wr,
      };
    }
    case 'pn': {
      const [type, ant] = a;
      const lead = 'Rule: A pronoun must agree in number with the noun it refers to (its antecedent). Possessive pronouns never take apostrophes: its, their, whose. "It\'s" means "it is," and "they\'re" means "they are."';
      const S = `the singular "${ant}"`, P = `the plural "${ant}"`;
      const sets: Record<string, [string, string, Opt[]]> = {
        pos_s: ['its', `The possessive pronoun refers to ${S}, so the singular "its" is correct.`, [
          { t: 'their', why: `"Their" is plural, but it refers to ${S}.` },
          { t: "it's", why: '"It\'s" is a contraction of "it is" or "it has," not a possessive.' },
          { t: "they're", why: '"They\'re" means "they are"; it is neither possessive nor singular.' }]],
        pos_p: ['their', `The possessive pronoun refers to ${P}, so the plural "their" is correct.`, [
          { t: 'its', why: `"Its" is singular, but it refers to ${P}.` },
          { t: "it's", why: '"It\'s" is a contraction of "it is" or "it has," and it is singular.' },
          { t: "they're", why: '"They\'re" is a contraction of "they are," not a possessive.' }]],
        subj_s: ['it', `The pronoun refers to ${S}, so the singular "it" is needed.`, [
          { t: 'they', why: `"They" is plural, but it refers to ${S}.` },
          { t: 'these', why: `"These" is plural, but it refers to ${S}.` },
          { t: 'those', why: `"Those" is plural, but it refers to ${S}.` }]],
        subj_p: ['they', `The pronoun refers to ${P}, so the plural subject pronoun "they" is needed.`, [
          { t: 'it', why: `"It" is singular, but it refers to ${P}.` },
          { t: 'this', why: `"This" is singular, but it refers to ${P}.` },
          { t: 'that', why: `"That" is singular, but it refers to ${P}.` }]],
        obj_s: ['it', `The pronoun refers to ${S}, so the singular "it" is needed.`, [
          { t: 'them', why: `"Them" is plural, but it refers to ${S}.` },
          { t: 'they', why: `"They" is plural and is a subject pronoun, but an object is needed here.` },
          { t: 'these', why: `"These" is plural, but it refers to ${S}.` }]],
        obj_p: ['them', `The pronoun refers to ${P} and acts as an object, so "them" is needed.`, [
          { t: 'it', why: `"It" is singular, but it refers to ${P}.` },
          { t: 'itself', why: `"Itself" is singular and reflexive; it doesn't match ${P}.` },
          { t: 'they', why: '"They" is a subject pronoun, but the pronoun here is an object.' }]],
      };
      const [c, why, wr] = sets[type];
      return { skill: 'form_structure_sense', base: type.startsWith('pos') ? 1.9 : 2.2, tag: 'pronoun agreement', lead, correct: c, why, wrongs: wr };
    }
    case 'case': {
      const [f] = a;
      const groups: Record<string, string[]> = {
        me: ['me', 'I', 'myself', 'mine'], I: ['I', 'me', 'myself', 'mine'], him: ['him', 'he', 'himself', 'his'], he: ['he', 'him', 'himself', 'his'],
        her: ['her', 'she', 'herself', 'hers'], she: ['she', 'her', 'herself', 'hers'], us: ['us', 'we', 'ourselves', 'ours'], we: ['we', 'us', 'ourselves', 'ours'],
        them: ['them', 'they', 'themselves', 'theirs'], they: ['they', 'them', 'themselves', 'theirs'],
      };
      const g = groups[f];
      const isSubj = SUBJ.has(f);
      const role = isSubj ? 'a subject' : 'an object (of a verb or preposition)';
      return {
        skill: 'form_structure_sense', base: 2, tag: 'pronoun case',
        lead: 'Rule: Use subject pronouns (I, he, she, we, they) as subjects and object pronouns (me, him, her, us, them) as objects of verbs and prepositions. Test a compound by dropping the other person: "gave it to ___" or "___ built it."',
        correct: f,
        why: `The pronoun functions as ${role}, so the ${isSubj ? 'subject' : 'object'} pronoun "${f}" is correct. (Drop the other noun in the pair and "${f}" still sounds right.)`,
        wrongs: [
          { t: g[1], why: `"${g[1]}" is ${isSubj ? 'an object' : 'a subject'} pronoun, but the pronoun here acts as ${role}.` },
          { t: g[2], why: `Reflexive pronouns like "${g[2]}" are used only when the same person is both doing and receiving an action in the clause; that isn't the case here.` },
          { t: g[3], why: `"${g[3]}" is a possessive pronoun, but nothing is being possessed here.` },
        ],
      };
    }
    case 'ps':
    case 'pp':
    case 'pl': {
      const [sg, pl] = a;
      const lead = 'Rule: Use an apostrophe only to show possession or to form a contraction. Singular possessive: "the bird\'s nest." Plural possessive (plural ending in s): "the birds\' nests." A plain plural that owns nothing has no apostrophe: "the birds sang."';
      if (kind === 'ps') return {
        skill: 'form_structure_sense', base: 1.8, tag: 'singular possessive', lead, correct: `${sg}'s`,
        why: `The text refers to one ${sg} that possesses the noun that follows, so the singular possessive "${sg}'s" is needed.`,
        wrongs: [
          { t: `${pl}'`, why: `"${pl}'" is a plural possessive, but the text refers to only one ${sg}.` },
          { t: pl, why: `"${pl}" is a plain plural with no apostrophe, so it doesn't show possession.` },
          { t: `${pl}'s`, why: `"${pl}'s" is not a standard possessive form.` }],
      };
      if (kind === 'pp') return {
        skill: 'form_structure_sense', base: 2.3, tag: 'plural possessive', lead, correct: `${pl}'`,
        why: `The text refers to more than one ${sg}, and they possess the noun that follows, so the plural possessive "${pl}'" is needed.`,
        wrongs: [
          { t: `${sg}'s`, why: `"${sg}'s" is a singular possessive, but the text refers to more than one ${sg}.` },
          { t: pl, why: `"${pl}" is a plain plural; without an apostrophe it doesn't show possession.` },
          { t: `${pl}'s`, why: `"${pl}'s" is not a standard possessive form.` }],
      };
      return {
        skill: 'form_structure_sense', base: 1.9, tag: 'plural vs possessive', lead, correct: pl,
        why: `Nothing belongs to the ${pl} here; the word is simply plural, so it takes no apostrophe.`,
        wrongs: [
          { t: `${sg}'s`, why: `"${sg}'s" is a singular possessive, but nothing is possessed and the text refers to more than one.` },
          { t: `${pl}'`, why: `"${pl}'" is a plural possessive, but the ${pl} don't possess anything in this sentence.` },
          { t: `${pl}'s`, why: `"${pl}'s" is not a standard form, and no possession is shown here.` }],
      };
    }
    case 'pnn': {
      const [s1, p1, s2, p2, which] = a;
      const lead = 'Rule: Use an apostrophe only to show possession. Singular owner: "the bird\'s nests." Plural owners ending in s: "the birds\' nests." The thing owned is usually a plain plural with no apostrophe.';
      if (which === 'pp') return {
        skill: 'form_structure_sense', base: 2.7, tag: 'plural possessive', lead, correct: `${p1}' ${p2}`,
        why: `Several ${p1} possess the ${p2}, so "${p1}" needs a plural possessive apostrophe, and "${p2}" is a plain plural.`,
        wrongs: [
          { t: `${s1}'s ${p2}`, why: `"${s1}'s" refers to only one ${s1}, but the text makes clear there is more than one.` },
          { t: `${p1} ${p2}`, why: `Without an apostrophe, "${p1}" doesn't show that the ${p2} belong to them.` },
          { t: `${p1}' ${s2}'s`, why: `"${s2}'s" wrongly adds a possessive apostrophe to the thing owned, which owns nothing.` }],
      };
      return {
        skill: 'form_structure_sense', base: 2.6, tag: 'singular possessive', lead, correct: `${s1}'s ${p2}`,
        why: `One ${s1} possesses the ${p2}, so "${s1}'s" is singular possessive, and "${p2}" is a plain plural.`,
        wrongs: [
          { t: `${p1}' ${p2}`, why: `"${p1}'" is plural possessive, but the text refers to just one ${s1}.` },
          { t: `${p1} ${p2}`, why: `Without an apostrophe, there is no possession shown, and "${p1}" wrongly makes the owner plural.` },
          { t: `${s1}'s ${s2}'s`, why: `"${s2}'s" wrongly adds a possessive apostrophe to the thing owned, which owns nothing.` }],
      };
    }
    case 'its': {
      const [f] = a;
      const lead = 'Rule: "Its" (no apostrophe) is possessive: "the bird flapped its wings." "It\'s" is a contraction of "it is" or "it has." "Its\'" is never correct.';
      if (f === 'its') return {
        skill: 'form_structure_sense', base: 1.3, tag: "its/it's", lead, correct: 'its',
        why: 'The sentence needs a singular possessive pronoun, and "its" is the possessive form.',
        wrongs: [
          { t: "it's", why: '"It\'s" means "it is" or "it has," which makes no sense here.' },
          { t: "its'", why: '"Its\'" is not a word in Standard English.' },
          { t: 'their', why: '"Their" is plural, but the pronoun refers to a singular noun.' }],
      };
      return {
        skill: 'form_structure_sense', base: 1.5, tag: "its/it's", lead, correct: "it's",
        why: 'The sentence needs "it is" here, and "it\'s" is the contraction of "it is."',
        wrongs: [
          { t: 'its', why: '"Its" is a possessive pronoun, but the sentence needs a subject and verb ("it is").' },
          { t: "its'", why: '"Its\'" is not a word in Standard English.' },
          { t: "they're", why: '"They\'re" means "they are," which is plural and does not fit this singular context.' }],
      };
    }
    case 'thr': {
      const [f] = a;
      const meaning: Record<string, string> = { their: 'the possessive "their" (belonging to them)', "they're": 'the contraction "they\'re" (they are)', there: '"there," which indicates a place or introduces a clause ("there are/were")' };
      const all = ['their', "they're", 'there', 'theirs'];
      return {
        skill: 'form_structure_sense', base: 1.4, tag: "their/they're/there",
        lead: 'Rule: "Their" shows possession, "they\'re" means "they are," "there" indicates a place or begins a "there is/are" clause, and "theirs" stands alone as a possessive pronoun (the book is theirs).',
        correct: f,
        why: `The sentence calls for ${meaning[f]}.`,
        wrongs: all.filter((x) => x !== f).map((w) => ({ t: w, why: w === 'theirs' ? '"Theirs" stands alone and cannot come before a noun or act as "they are."' : `This is ${meaning[w]}, which does not fit the sentence.` })),
      };
    }
    case 'tn': {
      const [t, n, lemma, cue] = a;
      const f = forms(lemma);
      const pres = agree(lemma, n as any, 'pres');
      const perf = agree(lemma, n as any, 'perf');
      const past = lemma === 'be' ? agree('be', n as any, 'past') : f.past;
      const lead = 'Rule: Verb tense must fit the time frame set by the text. Look for time cues (dates, "by the time," "next year") and for the tense of the other verbs.';
      if (t === 'past') return {
        skill: 'form_structure_sense', base: 1.7, tag: 'verb tense', lead, correct: past,
        why: `The cue "${cue}" and the surrounding past-tense verbs show that this action was completed in the past, so the simple past "${past}" is needed.`,
        wrongs: [
          { t: pres, why: `The present tense "${pres}" is inconsistent with the past time frame ("${cue}").` },
          { t: 'will ' + f.base, why: `The future tense "will ${f.base}" contradicts the past time frame ("${cue}").` },
          { t: perf, why: `The present perfect "${perf}" isn't used for an action tied to a specific finished time such as "${cue}."` }],
      };
      if (t === 'pastperf') return {
        skill: 'form_structure_sense', base: 2.6, tag: 'verb tense', lead, correct: 'had ' + f.part,
        why: `The action was already complete before another past event ("${cue}"), so the past perfect "had ${f.part}" is needed.`,
        wrongs: [
          { t: perf, why: `The present perfect "${perf}" links the action to the present, but the text describes a time before another past event.` },
          { t: 'will have ' + f.part, why: `The future perfect "will have ${f.part}" refers to the future, not to the past.` },
          { t: pres, why: `The present tense "${pres}" does not fit the past time frame.` }],
      };
      return {
        skill: 'form_structure_sense', base: 1.6, tag: 'verb tense', lead, correct: 'will ' + f.base,
        why: `The cue "${cue}" points to the future, so the future tense "will ${f.base}" is needed.`,
        wrongs: [
          { t: past, why: `The simple past "${past}" contradicts the future time frame ("${cue}").` },
          { t: 'had ' + f.part, why: `The past perfect "had ${f.part}" describes the past, not the future.` },
          { t: perf, why: `The present perfect "${perf}" describes something that has already happened, not a future event.` }],
      };
    }
    case 'dm': {
      const [subject, correct, ...ws] = a;
      return {
        skill: 'form_structure_sense', base: 2.5, tag: 'dangling modifier',
        lead: 'Rule: An introductory modifying phrase describes whatever noun comes right after the comma. The noun it logically describes must be placed immediately after the phrase; otherwise the modifier dangles.',
        correct: correct.replace(/\^/g, ''),
        why: `The introductory phrase describes ${subject}, and this choice places ${subject} immediately after the comma.`,
        wrongs: ws.map((w) => {
          const np = w.includes('^') ? w.split('^')[0] : w.split(' ').slice(0, 3).join(' ');
          return { t: w.replace(/\^/g, ''), why: `This choice places "${np}" right after the introductory phrase, illogically suggesting that "${np}" is what the phrase describes rather than ${subject}.` };
        }),
      };
    }
    case 'fin': {
      const [t, n, lemma, subject] = a;
      const f = forms(lemma);
      const c = t === 'pres' ? agree(lemma, n as any, 'pres') : lemma === 'be' ? agree('be', n as any, 'past') : f.past;
      return {
        skill: 'form_structure_sense', base: 2.6, tag: 'finite verb',
        lead: 'Rule: Every sentence needs a main (finite) verb that pairs with its subject. Forms ending in -ing, "to" + verb, and "having" + verb cannot serve as a sentence\'s main verb on their own.',
        correct: c,
        why: `The subject "${subject}" needs a main verb, and "${c}" is a finite verb that completes the sentence.`,
        wrongs: [
          { t: f.ing, why: `"${f.ing}" is a nonfinite (-ing) form; without a helping verb it leaves the sentence without a main verb, creating a fragment.` },
          { t: 'to ' + f.base, why: `The infinitive "to ${f.base}" cannot serve as a main verb, so the sentence would be a fragment.` },
          { t: 'having ' + f.part, why: `"Having ${f.part}" is a participle, not a main verb, so the sentence would be a fragment.` }],
      };
    }
    case 'nf': {
      const [lemma] = a;
      const f = forms(lemma);
      return {
        skill: 'form_structure_sense', base: 2.4, tag: 'nonfinite verb',
        lead: 'Rule: A sentence already containing a subject and main verb can add a descriptive phrase after a comma using a nonfinite -ing form. A second finite verb cannot be attached with just a comma.',
        correct: f.ing,
        why: `The sentence already has a subject and main verb, so the nonfinite "${f.ing}" correctly begins a phrase that describes the result or manner of the main action.`,
        wrongs: [
          { t: f.s, why: `"${f.s}" is a finite verb with no subject of its own; attaching it after a comma creates an ungrammatical second predicate.` },
          { t: f.past, why: `"${f.past}" would act as a second main verb with no subject or conjunction, which is ungrammatical here.` },
          { t: 'it ' + f.past, why: `"It ${f.past}..." forms an independent clause, and joining it to the first clause with only a comma creates a comma splice.` }],
      };
    }
    case 'x': {
      const [code, c, ...ws] = a;
      const X = X_CODES[code];
      if (!X) throw new Error('bad x code ' + code);
      const parse = (s: string) => { const [t, why] = s.split('~'); return { t, why: why || X.wrong }; };
      const cc = parse(c);
      return {
        skill: X.skill, base: X.base, tag: X.tag, lead: X.lead, correct: cc.t,
        why: cc.why === X.wrong ? 'This choice follows the rule.' : cc.why,
        wrongs: ws.map(parse),
      };
    }
  }
  throw new Error('unknown slot kind ' + kind);
}

interface Tok { s?: string; kind?: string; args?: string[] }

function parse(p: string): Tok[] {
  const out: Tok[] = [];
  const re = /\{([a-z]+)\|([^{}]*)\}/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(p))) {
    if (m.index > last) out.push({ s: p.slice(last, m.index) });
    out.push({ kind: m[1], args: m[2].split('|') });
    last = m.index + m[0].length;
  }
  if (last < p.length) out.push({ s: p.slice(last) });
  return out;
}

export function genConventions(passages: string[]): RawQ[] {
  const out: RawQ[] = [];
  for (const p of passages) {
    const toks = parse(p);
    const seed = hashStr(p);
    // precompute correct renderings for every slot (deterministic)
    const builtAll = toks.map((t, i) => (t.kind ? build(t.kind, t.args!, mulberry32(seed + i)) : null));
    toks.forEach((t, i) => {
      if (!t.kind) return;
      const b = builtAll[i]!;
      const text = toks.map((u, j) => (j === i ? BLANK : u.kind ? builtAll[j]!.correct.trim() : u.s)).join('');
      const passage = clean(text);
      // sanity: wrong choices distinct from correct
      b.correct = b.correct.trim();
      b.wrongs.forEach((w) => (w.t = w.t.trim()));
      const all = [b.correct, ...b.wrongs.map((w) => w.t)];
      if (new Set(all).size !== 4) throw new Error('dup choices in ' + p + ' :: ' + all.join(' / '));
      const words = passage.split(/\s+/).length;
      out.push({
        skill: b.skill,
        score: b.base + Math.min(0.8, words / 120) + (mulberry32(seed + i * 7)() - 0.5) * 0.6,
        passage,
        prompt: CONV_PROMPT,
        correct: b.correct,
        wrongs: b.wrongs.map((w) => w.t),
        why: b.why,
        whyWrong: b.wrongs.map((w) => w.why),
        lead: b.lead,
        source: 'template',
        tag: b.tag,
      });
    });
  }
  return out;
}

// For non-blank rendering checks
export function renderAllCorrect(p: string): string {
  const toks = parse(p);
  const seed = hashStr(p);
  return clean(toks.map((t, i) => (t.kind ? build(t.kind, t.args!, mulberry32(seed + i)).correct : t.s)).join(''));
}
