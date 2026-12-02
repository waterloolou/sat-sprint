import type { CTPair } from '../authored';
const R = 'Based on the texts, how would the author of Text 2 most likely respond to the view presented in Text 1?';
const A = 'Based on the texts, both authors would most likely agree with which statement?';
const D = 'Which choice best describes a difference in how the authors of Text 1 and Text 2 view the topic?';
const C: CTPair[] = [
{ d: 2, t1: `Some educators argue that students should memorize multiplication tables, since quick recall frees the mind for harder problems.`, t2: `Math researcher Jo Ellis agrees that fast recall helps, but she found that students who first learned why multiplication works remembered the facts longer than students who only drilled them.`, q: [
[R, 'By agreeing that recall matters while suggesting that understanding should come first', 'By rejecting the value of quick recall', 'By arguing that drilling alone works best', 'By claiming students cannot learn multiplication', 'Ellis agrees and adds understanding.', 'She agrees recall helps.', 'Opposite.', 'Absurd.'],
[A, 'Quick recall of multiplication facts is useful.', 'Students should never drill facts.', 'Understanding is unimportant.', 'Multiplication tables are outdated.', 'Both value recall.', 'Not stated.', 'Ellis disagrees.', 'Not stated.'],
[D, 'Text 1 emphasizes memorization, while Text 2 emphasizes understanding as a basis for memory.', 'Text 1 relies on research, while Text 2 relies on opinion.', 'Text 1 opposes recall, while Text 2 supports it.', 'Text 1 discusses reading, while Text 2 discusses math.', 'Memorize vs. understand first.', 'Reversed.', 'Not accurate.', 'Both are math.'],
]},
{ d: 3, t1: `Historian Ali Rahimi argues that the Roman Empire\'s decline was caused mainly by invasions from outside its borders.`, t2: `Historian Nora Bell notes that before the major invasions, the empire had already suffered decades of civil wars, rising taxes, and currency problems. Invasions, she argues, succeeded largely because the empire had already been weakened from within.`, q: [
[R, 'By arguing that internal problems made the invasions effective', 'By denying that invasions occurred', 'By agreeing that invasions alone explain the decline', 'By claiming taxes fell before the invasions', 'Bell emphasizes internal weakness.', 'She accepts invasions.', 'Opposite.', 'Contradicts.'],
[A, 'Invasions played a part in the Roman Empire\'s decline.', 'Civil wars were the only cause.', 'The empire never declined.', 'Currency problems strengthened Rome.', 'Both mention invasions\' role.', 'Too extreme.', 'Contradicts.', 'Opposite.'],
[D, 'Text 1 emphasizes external causes, while Text 2 emphasizes internal weaknesses.', 'Text 1 emphasizes taxes, while Text 2 emphasizes invasions.', 'Text 1 discusses Greece, while Text 2 discusses Rome.', 'Text 1 says Rome grew stronger, while Text 2 says it weakened.', 'External vs. internal.', 'Reversed.', 'Both Rome.', 'Not accurate.'],
]},
];
export default C;
