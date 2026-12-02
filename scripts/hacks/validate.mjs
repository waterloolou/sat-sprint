import fs from 'fs';
const types = fs.readFileSync(new URL('../../src/types.ts', import.meta.url), 'utf8');
const block = types.match(/export type SkillId =([\s\S]*?);/)[1];
const SKILLS = [...block.matchAll(/'([a-z_]+)'/g)].map(m => m[1]);
const hacks = JSON.parse(fs.readFileSync(new URL('../../src/data/hacks.json', import.meta.url), 'utf8'));
const errs = [];
if (!Array.isArray(hacks) || hacks.length < 100) errs.push(`count ${hacks.length} < 100`);
const ids = new Set(); const perSkill = {}; const perSec = {}; const perTier = {};
for (const h of hacks) {
  const t = h.id || '(no id)';
  if (ids.has(h.id)) errs.push(`dup id ${t}`); ids.add(h.id);
  if (!/^h-[a-z0-9]+(-[a-z0-9]+)*$/.test(h.id)) errs.push(`bad id ${t}`);
  for (const k of ['id','title','section','spotIt','doIt','tier']) if (typeof h[k] !== 'string' || !h[k].trim()) errs.push(`${t}: empty ${k}`);
  if (h.title && h.title.split(/\s+/).length > 6) errs.push(`${t}: title >6 words`);
  if (!['rw','math'].includes(h.section)) errs.push(`${t}: section`);
  if (!['gold','silver','bronze'].includes(h.tier)) errs.push(`${t}: tier`);
  if (!Array.isArray(h.skills) || !h.skills.length) errs.push(`${t}: skills`);
  for (const s of h.skills || []) { if (!SKILLS.includes(s)) errs.push(`${t}: bad skill ${s}`); perSkill[s] = (perSkill[s]||0)+1; }
  if (!h.example || !h.example.prompt?.trim() || !h.example.solution?.trim()) errs.push(`${t}: example`);
  if (h.example?.choices && h.example.choices.length !== 4) errs.push(`${t}: choices != 4`);
  if (h.example?.choices && new Set(h.example.choices).size !== 4) errs.push(`${t}: duplicate choices`);
  const steps = h.doIt.split('\n').length; if (steps < 2 || steps > 5) errs.push(`${t}: doIt steps ${steps}`);
  if (/[\\$]{2}|\\frac|\*\*|`/.test(JSON.stringify(h))) errs.push(`${t}: latex/markdown`);
  perSec[h.section] = (perSec[h.section]||0)+1; perTier[h.tier] = (perTier[h.tier]||0)+1;
}
for (const s of SKILLS) if (!perSkill[s]) errs.push(`skill not covered: ${s}`);
const weak = ['boundaries','form_structure_sense','central_ideas','inferences','rhetorical_synthesis','transitions','right_triangles_trig','area_volume','ratios_rates_units','systems_linear','probability','sample_stats_moe'];
for (const s of weak) if ((perSkill[s]||0) < 5) errs.push(`weak skill ${s} has only ${perSkill[s]||0}`);
console.log('total', hacks.length, perSec, perTier);
console.log(SKILLS.map(s => `${s}:${perSkill[s]||0}`).join('  '));
if (errs.length) { console.log('ERRORS:\n' + errs.join('\n')); process.exit(1); } else console.log('OK');
