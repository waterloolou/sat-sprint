import { RawQ, WIC_PROMPT, BLANK, clean } from './lib';

export function genWic(lines: string[]): RawQ[] {
  return lines.map((L) => {
    const p = L.split('|').map((s) => s.trim());
    if (p.length !== 7) throw new Error('bad wic line ' + L);
    const [d, a, w1, w2, w3, passage, reason] = p;
    const parse = (x: string) => { const i = x.indexOf('='); return [x.slice(0, i).trim(), x.slice(i + 1).trim()]; };
    const [ans, def] = parse(a);
    const ws = [w1, w2, w3].map(parse);
    if (passage.split('^').length !== 2) throw new Error('need one ^ ' + L);
    return {
      skill: 'words_in_context',
      difficulty: Number(d) as 1 | 2 | 3,
      passage: clean(passage.replace('^', BLANK)),
      prompt: WIC_PROMPT,
      correct: ans,
      wrongs: ws.map((w) => w[0]),
      why: `"${ans}" means ${def}. ${reason}`,
      whyWrong: ws.map(([w, dd]) => `"${w}" means ${dd}, which does not fit the logic of the text.`),
      lead: 'Strategy: Cover the choices, use the clues in the text to predict a word for the blank, then pick the choice whose dictionary meaning matches your prediction.',
      source: 'authored',
      tag: 'completion',
    } as RawQ;
  });
}

export function genMeaning(lines: string[]): RawQ[] {
  return lines.map((L) => {
    const p = L.split('|').map((s) => s.trim());
    if (p.length !== 8) throw new Error('bad meaning line ' + L);
    const [d, word, passage, right, m1, m2, m3, reason] = p;
    if (!new RegExp('\\b' + word, 'i').test(passage)) throw new Error('word missing ' + word);
    return {
      skill: 'words_in_context',
      difficulty: Number(d) as 1 | 2 | 3,
      passage,
      prompt: `As used in the text, what does the word "${word}" most nearly mean?`,
      correct: right,
      wrongs: [m1, m2, m3],
      why: reason,
      whyWrong: [m1, m2, m3].map((m) => `"${word}" can mean "${m}" in other contexts, but that meaning does not make sense in this sentence.`),
      lead: 'Strategy: Replace the word with each choice and reread the sentence. The right answer keeps the sentence\'s meaning; the others are real meanings of the word that belong to different contexts.',
      source: 'authored',
      tag: 'meaning',
    } as RawQ;
  });
}
