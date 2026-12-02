// Registry of authored data files for passage-based skills.
import { RawQ } from './lib';
import { fromPSets, fromItems, fromRSets, fromETPairs, fromCTPairs, PSet, Item, RSet, ETPair, CTPair } from './authored';
import * as fs from 'fs';
import * as path from 'path';

const C = 'Which choice most logically completes the text?';
const ET_PROMPTS: Record<string, string> = { c: C };
const CT_PROMPTS: Record<string, string> = {};

function load<T>(prefix: string): T[] {
  const dir = path.join(__dirname, 'data');
  const files = fs.readdirSync(dir).filter((f) => f.startsWith(prefix) && f.endsWith('.ts')).sort();
  const out: T[] = [];
  for (const f of files) out.push(...(require(path.join(dir, f)).default as T[]));
  return out;
}

export function loadAuthored(): RawQ[] {
  return [
    ...fromPSets(load<PSet>('ci')),
    ...fromItems('inferences', load<Item>('inf'), { c: C }),
    ...fromETPairs(load<ETPair>('etp')),
    ...fromItems('evidence_textual', load<Item>('etq'), ET_PROMPTS),
    ...fromCTPairs(load<CTPair>('ct')),
    ...fromRSets(load<RSet>('rs')),
  ];
}
