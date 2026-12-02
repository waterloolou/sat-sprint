import { genConventions } from './conventions';
import * as B from './banks';
import * as D1 from './data/bank1';
import * as D2 from './data/bank2';
import * as D3 from './data/bank3';
import c1 from './data/conv1';
import c2 from './data/conv2';
import c3 from './data/conv3';
import c4 from './data/conv4';
export function allConvPassages(): string[] {
  return [
    ...c1, ...c2, ...c3, ...c4,
    ...B.icPairs(D1.IC), ...B.noness(D1.NONESS), ...B.subjects(D1.SUBJ), ...B.lists(D1.LISTS), ...B.intros(D1.INTRO), ...B.restrictives(D1.RESTR),
    ...B.numbered(D2.NUM), ...D2.FORM, ...B.numbered(D3.NUM2), ...D3.FORM2,
  ];
}
export function convQuestions() { return genConventions(allConvPassages()); }
