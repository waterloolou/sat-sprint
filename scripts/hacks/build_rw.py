from common import H

# ---------------- BOUNDARIES ----------------
H("h-semicolon-period-test", "Semicolon = period test", "rw", ["boundaries"],
  "A blank sits between two chunks of a sentence and the choices swap ; , : and nothing.",
  "Cover the punctuation and ask: could each side stand alone as a sentence?\nIf both sides are complete, a period or semicolon works (a lone comma does not).\nIf either side is a fragment, a semicolon is wrong.",
  "The lab's newest microscope arrived in March___ researchers began using it within a week.",
  "Both sides are complete sentences ('The lab's newest microscope arrived in March' / 'researchers began using it within a week'). A semicolon works like a period, so '; researchers' is right. A lone comma creates a comma splice, no punctuation is a run-on, and ', and,' adds an extra comma.",
  ["March, researchers", "March; researchers", "March researchers", "March, and, researchers"],
  "~30s", "gold")

H("h-colon-needs-full-sentence", "Colon: full sentence first", "rw", ["boundaries"],
  "A colon appears in the choices, usually right before a list, an example, or an explanation.",
  "Check the words BEFORE the colon: they must be a complete sentence.\nCheck what comes AFTER: it should explain, list, or reveal something.\nIf the words before are not complete (e.g. 'such as:', 'includes:'), the colon is wrong.",
  "The recipe needs only three ingredients___ flour, water, and salt.",
  "'The recipe needs only three ingredients' is a complete sentence and what follows lists the three ingredients, so 'ingredients: flour' is right. A semicolon needs a full sentence after it; 'which flour' makes no sense; no punctuation runs the list straight into the clause.",
  ["ingredients: flour", "ingredients; flour", "ingredients, which flour", "ingredients flour"],
  "~30s", "gold")

H("h-comma-fanboys", "Comma needs a FANBOYS", "rw", ["boundaries"],
  "Two complete sentences are joined and the choices vary between a comma, a conjunction, or both.",
  "Two full sentences joined by a comma need a FANBOYS word (for, and, nor, but, or, yet, so) right after the comma.\nThe pattern is: sentence, + FANBOYS + sentence.\nNo comma after the FANBOYS word.",
  "The bridge was closed for repairs___ commuters took the ferry instead.",
  "Both sides are complete, so a comma alone is a splice. ', so commuters' gives the correct 'comma + FANBOYS' join. 'so, commuters' and ', so, commuters' put a wrong comma after 'so'.",
  [", commuters", ", so commuters", " so, commuters", ", so, commuters"],
  "~30s", "gold")

H("h-matching-pair-punctuation", "Match the opening mark", "rw", ["boundaries"],
  "An extra phrase in the sentence opens with a dash or comma, and the blank is where it ends.",
  "Find where the extra (nonessential) phrase began.\nClose it with the SAME mark: dash with dash, comma with comma, parenthesis with parenthesis.\nNever mix a dash with a comma.",
  "The painter Rosa Bonheur—famous for her large animal portraits___ received the Legion of Honour in 1865.",
  "The extra phrase opened with a dash, so it must close with a dash: '—received'. A comma, a semicolon, or nothing leaves the dash unmatched.",
  [", received", "—received", "; received", " received"],
  "~25s", "silver")

H("h-delete-the-extra", "Delete the extra phrase", "rw", ["boundaries"],
  "A descriptive phrase sits in the middle of the sentence between a subject and its verb.",
  "Mentally delete the phrase between the marks.\nIf the sentence still reads correctly, the phrase is nonessential and needs a mark on BOTH sides.\nThe closing mark must match the opening one.",
  "The Atacama Desert, one of the driest places on Earth___ receives less than 1 mm of rain a year in some areas.",
  "Delete 'one of the driest places on Earth' and you get 'The Atacama Desert receives...', which works. The phrase opened with a comma, so it must close with a comma: ', receives'.",
  [", receives", " receives", "; receives", "— receives"],
  "~25s", "silver")

H("h-no-comma-subject-verb", "Never split subject from verb", "rw", ["boundaries"],
  "A long subject is followed by a blank right before the main verb.",
  "Find the main subject and the main verb.\nA single comma (or semicolon or colon) between them is always wrong.\nIf no extra phrase needs to be closed, pick no punctuation.",
  "The results of the three-year study on coral bleaching___ surprised even the lead author.",
  "The subject is 'The results of the three-year study on coral bleaching' and the verb is 'surprised'. Nothing needs to be closed off, so no punctuation goes between them: ' surprised'.",
  [", surprised", " surprised", "; surprised", ": surprised"],
  "~20s", "silver")

H("h-title-name-no-commas", "No commas for title + name", "rw", ["boundaries"],
  "A job title or description sits right before a person's name with no 'a' or 'the'.",
  "Descriptor directly before a name with no article ('physicist Lise Meitner') = no commas.\nWith an article after the name ('Lise Meitner, a physicist,') = commas on both sides.\nDon't put a comma between the title and the name.",
  "In 1938___ Lise Meitner helped explain nuclear fission.",
  "'Physicist Lise Meitner' works like a title, so there are no commas: 'physicist Lise Meitner helped'. Commas around the name, or after it, cut the title off from the name or the subject off from its verb.",
  [", physicist Lise Meitner helped", ", physicist, Lise Meitner, helped", ", physicist, Lise Meitner helped", ", physicist Lise Meitner, helped"],
  "~20s", "silver")

H("h-however-semicolon", "However between sentences: ; ,", "rw", ["boundaries", "transitions"],
  "The choices put punctuation around a conjunctive adverb (however, therefore, moreover, instead).",
  "Ask whether a complete sentence comes before AND after the adverb.\nIf so, use a semicolon (or period) before it and a comma after: '; however,'.\nIf the adverb interrupts just one sentence, use commas on both sides.",
  "The first prototype failed___ the second one flew for ten minutes.",
  "Both sides are complete sentences, and 'however' is not a FANBOYS word, so it cannot join them with commas. '; however, the' is right. ', however,' is a comma splice.",
  ["; however, the", ", however, the", ", however the", " however, the"],
  "~25s", "gold")

H("h-dependent-clause-comma", "Because-clause first: just comma", "rw", ["boundaries"],
  "The sentence starts with because, although, when, if, since, or while, and the blank is where the opening clause ends.",
  "An opening clause that starts with a subordinating word is a fragment by itself.\nJoin it to the main sentence with a comma only.\nA semicolon, period, or colon here would leave a fragment.",
  "Because the river flooded every spring___ farmers built their houses on stilts.",
  "'Because the river flooded every spring' cannot stand alone, so a semicolon, period, or colon is wrong. The opening clause takes a comma: 'spring, farmers'.",
  ["spring, farmers", "spring; farmers", "spring. Farmers", "spring: farmers"],
  "~20s", "silver")

H("h-semicolon-super-comma", "Semicolons split comma-heavy lists", "rw", ["boundaries"],
  "A list where each item already has a comma inside it (City, Country; dates; names with titles).",
  "When list items have commas inside them, separate the items with semicolons.\nKeep the commas inside each item.\nMatch the separators the sentence already uses.",
  "The tour stops in Lima, Peru___ Quito, Ecuador; and Bogotá, Colombia.",
  "The items ('Lima, Peru', 'Quito, Ecuador') have commas inside them, and the later items are already split with a semicolon. So the first split also needs a semicolon: '; Quito'.",
  ["Peru; Quito", "Peru, Quito", "Peru: Quito", "Peru Quito"],
  "~20s", "bronze")

# ---------------- FORM, STRUCTURE, SENSE ----------------
H("h-sva-cross-out", "Cross out the middle phrase", "rw", ["form_structure_sense"],
  "The choices are verb forms (is/are, was/were, has/have) and a long phrase separates the subject from the blank.",
  "Cross out prepositional phrases (of..., in..., with...) and anything between commas.\nFind the real subject and decide whether it is singular or plural.\nMatch the verb, then check the tense against the passage.",
  "The collection of ancient coins displayed in the museum's east wing ___ drawn thousands of visitors since it opened.",
  "Cross out 'of ancient coins displayed in the museum's east wing'. The subject is 'collection', which is singular, and 'since it opened' calls for present perfect, so 'has' is right. 'have' agrees with 'coins', which is the trap.",
  ["has", "have", "were", "are"],
  "~30s", "gold")

H("h-sva-inverted", "Flip inverted sentences", "rw", ["form_structure_sense"],
  "The sentence starts with a place phrase or with 'There' and the verb comes BEFORE its subject.",
  "Rearrange the sentence so the subject comes first ('A flute was among the artifacts').\nMatch the verb to the noun that comes AFTER the blank.\nIgnore the plural noun in the opening phrase.",
  "Among the artifacts found at the site in 2019 ___ a carved bone flute.",
  "Flipped, it reads 'A carved bone flute ___ among the artifacts.' The subject 'flute' is singular and the dig was in the past, so 'was' is right. 'artifacts' is the plural trap.",
  ["was", "were", "are", "have been"],
  "~25s", "silver")

H("h-each-neither-singular", "Each, either, neither: singular", "rw", ["form_structure_sense"],
  "The subject starts with each, every, either, neither, one of, or none of.",
  "Each, every, either, neither, and 'one of' all take a singular verb.\nIgnore the plural noun after 'of'.\nPick the singular verb form (-s for present tense).",
  "Neither of the proposed bridge designs ___ the city's new safety standard.",
  "'Neither' is singular, so the verb is 'meets'. 'meet', 'have met', and 'are meeting' all agree with 'designs', which is the trap.",
  ["meets", "meet", "have met", "are meeting"],
  "~20s", "silver")

H("h-group-noun-it", "Groups and companies are 'it'", "rw", ["form_structure_sense"],
  "Pronoun choices (it/they, its/their) refer back to a company, team, council, or other single group.",
  "Find the noun the pronoun replaces.\nA company, council, team, school, or species counts as one thing, so use it or its.\nUse they or their only for a plural noun.",
  "The city council announced that ___ would vote on the new budget next week.",
  "The pronoun replaces 'the city council', a single group, so 'it' is right. 'they' is the trap because a council has many members.",
  ["it", "they", "them", "one"],
  "~20s", "silver")

H("h-apostrophe-owns-next", "Apostrophe = owns next noun", "rw", ["form_structure_sense"],
  "The choices are versions of one noun: birds / bird's / birds' / birds's.",
  "Does the word own the noun after it? If not, use no apostrophe.\nIf it does, singular owner = 's and plural owner ending in s = s'.\nFor pronouns, it's = it is and its = belongs to it.",
  "Researchers filmed all twelve birds in the study to measure how quickly the ___ wings beat during flight.",
  "The wings belong to the birds, and there are twelve of them (plural), so the plural possessive 'birds'' is right. 'bird's' would mean one bird; 'birds' shows no ownership.",
  ["birds", "bird's", "birds'", "birds's"],
  "~25s", "gold")

H("h-dangling-modifier", "Opening phrase names the doer", "rw", ["form_structure_sense"],
  "The sentence starts with an -ing or -ed phrase and a comma, and the choices are different ways to finish it.",
  "Ask who did the action in the opening phrase.\nThat person or thing must come right after the comma.\nEliminate choices that begin with 'it', 'there', or the wrong noun.",
  "Having studied the migration data for years, ___",
  "Dr. Okafor did the studying, so 'Dr. Okafor' must come right after the comma: 'Dr. Okafor noticed a clear pattern.' The other choices make 'the patterns', 'a pattern', or 'it' the thing that studied the data.",
  ["the patterns became obvious to Dr. Okafor.", "Dr. Okafor noticed a clear pattern.", "a clear pattern was noticed by Dr. Okafor.", "it was clear to Dr. Okafor that a pattern existed."],
  "~30s", "gold")

H("h-tense-anchor", "Anchor tense to time clues", "rw", ["form_structure_sense"],
  "The choices are the same verb in different tenses (make / made / have made / will make).",
  "Look for a date, 'currently', 'since', or the tense of nearby verbs.\nA past date means simple past; 'since' or 'for' means present perfect.\nMatch the verbs around the blank.",
  "In 1903, the Wright brothers ___ their first powered flight near Kitty Hawk.",
  "'In 1903' is a finished past time, so the answer is simple past 'made'. 'have made' does not work with a specific past date.",
  ["make", "made", "have made", "will make"],
  "~15s", "silver")

H("h-parallel-lists", "Lists must match form", "rw", ["form_structure_sense"],
  "The blank is the last item in a list or comparison (X, Y, and ___).",
  "Look at the form of the first item (to + verb, -ing, or a noun).\nMake the blank item use the same form.\nIn comparisons, compare like with like ('Lima's climate vs Quito's', not 'vs Quito').",
  "The program teaches students to write code, to design circuits, and ___",
  "The first two items are 'to write' and 'to design', so the third item should be 'to build robots.'",
  ["to build robots.", "building robots.", "robots are built.", "they build robots."],
  "~20s", "silver")

# ---------------- CENTRAL IDEAS ----------------
H("h-goldilocks-main-idea", "Goldilocks: not too narrow/broad", "rw", ["central_ideas"],
  "The question asks for the main idea or central idea of the text.",
  "Eliminate choices that cover just one detail (too narrow).\nEliminate choices that go beyond the text (too broad or too extreme).\nThe answer covers the whole passage and nothing more.",
  "Urban beekeeping has spread rapidly in many European cities. Some ecologists warn, however, that honeybee hives can crowd out wild bee species that compete for the same limited flowers in parks and gardens. In one survey, wild bee numbers were lowest in neighborhoods with the most hives. Which choice best states the main idea of the text?",
  "'Survey counted bees' covers one detail (too narrow). 'Honeybees are Europe's most important pollinators' is not in the text. 'Ban beekeeping' is too extreme. The answer covers the whole passage: urban beekeeping may harm wild bees through competition for flowers.",
  ["Honeybees are the most important pollinators in Europe.", "Urban beekeeping may harm wild bees by increasing competition for flowers.", "A survey counted wild bees in several city neighborhoods.", "Ecologists want beekeeping banned in all cities."],
  "~30s", "gold")

H("h-pivot-word-main-idea", "The 'but' is the point", "rw", ["central_ideas"],
  "The passage starts with an older view ('For decades, historians assumed...') and then turns with 'yet', 'however', or 'but'.",
  "Spot the turn word.\nThe author's main point is whatever comes AFTER the turn.\nThe older view is background, so choices restating it are traps.",
  "For decades, historians assumed that the town's medieval walls were built to repel invaders. Yet recent analysis of tax records shows that merchants paid for the walls and that the gates were where tolls were collected, suggesting the walls mainly served to control trade. Which choice best states the main idea?",
  "The turn is 'Yet', and what follows it is the claim: the walls were probably built mainly to regulate commerce, not for defense. The 'repel invaders' choices restate the older view the author is overturning.",
  ["The walls were probably built mainly to regulate trade rather than for defense.", "The walls were too weak to stop medieval invaders.", "Merchants were the wealthiest group in the medieval town.", "Historians rarely consult tax records."],
  "~30s", "gold")

H("h-predict-8-words", "Summarize in 8 words", "rw", ["central_ideas"],
  "Any central idea question, especially on a dense science passage.",
  "Before reading the choices, sum up the passage in your head in about 8 words.\nMatch your summary to the choices.\nThe answer usually uses different words than the passage.",
  "Octopuses have no skeleton, and their only hard body part is a small beak. As a result, an octopus can squeeze through any opening larger than that beak, letting it escape enclosures that would hold most animals of similar size. Which choice best states the main idea?",
  "A good 8-word summary is 'No hard parts, so octopuses squeeze out anywhere.' That matches the choice saying their soft bodies let them escape tight spaces. The other choices are single details or claims the text doesn't make.",
  ["Because octopuses lack hard body parts apart from the beak, they can escape through very small openings.", "An octopus's beak is the strongest part of its body.", "Most animals cannot escape from enclosures.", "Octopuses are more intelligent than other animals their size."],
  "~25s", "silver")

H("h-extreme-word-kill", "Extreme words kill answers", "rw", ["central_ideas", "inferences"],
  "The choices include absolute words like always, never, proves, all, only, or completely.",
  "Circle absolute words in the choices.\nKeep a choice with an absolute word only if the text is just as absolute.\nScientific passages tend to hedge ('may', 'suggests'), and the right answer does too.",
  "Some studies suggest that short naps can improve memory in adults, although results vary with nap length and time of day. Which choice best states the main idea?",
  "The text hedges with 'suggest' and 'results vary'. 'Proves', 'always', and 'all adults should' are more absolute than the text. The answer is 'Short naps may aid adult memory, but the effect depends on conditions.'",
  ["Research proves that naps always improve memory.", "Short naps may aid adult memory, but the effect depends on conditions.", "All adults should nap every afternoon.", "Nap length has no effect on memory."],
  "~20s", "silver")

H("h-literary-feeling-shift", "Track the character's shift", "rw", ["central_ideas", "text_structure_purpose"],
  "A literary passage (novel or story excerpt) asks for the main idea or what happens to a character.",
  "Note how the character feels at the start and at the end.\nThe main idea is usually the CHANGE between the two, plus what caused it.\nEliminate choices that describe only the start or only the setting.",
  "Inés had rehearsed her speech for weeks, yet when she stepped onto the stage her hands shook and the first line vanished from her mind. Then she spotted her grandfather in the front row, nodding slowly, and the words came back to her one by one. Which choice best states the main idea?",
  "Start: panic. End: calm. Cause: seeing her grandfather. The answer is 'Inés's nervousness eases when she sees a supportive family member.' 'She forgot her speech' covers only the start.",
  ["Inés's nervousness eases when she sees a supportive family member.", "Inés forgets her speech because she did not rehearse.", "Inés's grandfather is a skilled public speaker.", "The stage is too crowded for Inés to perform."],
  "~25s", "silver")

# ---------------- INFERENCES ----------------
H("h-must-be-true", "Pick what MUST be true", "rw", ["inferences"],
  "The question asks what can be inferred, what is most strongly suggested, or which choice most logically follows.",
  "Treat it like a logic puzzle: the answer must follow from the text with no extra assumptions.\nFor each choice, ask whether it could be false even if the text is true. If so, eliminate it.\nThe answer is often modest and a bit boring.",
  "Every plant in Plot A received Fertilizer X. Some of the plants in Plot A grew taller than 1 meter. Based on the text, which choice must be true?",
  "Only 'At least some plants that received Fertilizer X grew taller than 1 meter' has to be true. 'X causes growth' assumes causation, 'all plants' goes past 'some', and the text says nothing about plants that didn't get X.",
  ["Fertilizer X causes plants to grow taller.", "At least some plants that received Fertilizer X grew taller than 1 meter.", "All plants in Plot A grew taller than 1 meter.", "Plants without Fertilizer X grew less than 1 meter."],
  "~30s", "gold")

H("h-complete-the-chain", "Finish the last sentence's logic", "rw", ["inferences"],
  "A blank appears at the END of the passage, often after 'therefore', 'so', or 'suggesting that'.",
  "Reread the last two sentences: they hold the premises.\nPut them together into the conclusion they lead to.\nPick the choice that completes that conclusion, not just any true-sounding fact.",
  "Ash from each volcanic eruption has a distinctive chemical signature. So when researchers find ash with the signature of a known eruption in a layer of Greenland ice, they can conclude that ______",
  "Premises: each eruption leaves a unique ash fingerprint, and that ash is found in one ice layer. Conclusion: the layer formed around the time of that eruption. The other choices add claims the text never sets up.",
  ["the layer formed at about the time of that eruption.", "volcanoes in Greenland erupt more often than elsewhere.", "the ash damaged the ice.", "all ice layers contain volcanic ash."],
  "~30s", "silver")

H("h-scope-match", "Match the study's scope", "rw", ["inferences", "evidence_textual"],
  "The passage describes a study of a specific group (adult mice, one region, 40 volunteers).",
  "Note exactly who or what was studied, and under what conditions.\nEliminate choices that widen the scope (all animals, all ages, everywhere).\nPrefer the choice that stays inside the study's limits.",
  "In a study of 40 adult zebrafish, fish kept in cold water regrew fin tissue more slowly than fish kept in warm water. Which choice is best supported?",
  "The study covers adult zebrafish and temperature only, so 'Water temperature may affect how fast adult zebrafish regenerate fin tissue' is right. 'All fish', 'young zebrafish', and 'cold water kills' go beyond the study.",
  ["Water temperature may affect how fast adult zebrafish regenerate fin tissue.", "All fish regenerate tissue more slowly in cold water.", "Young zebrafish cannot regenerate fins.", "Cold water is fatal to zebrafish."],
  "~25s", "silver")

H("h-no-outside-facts", "Outside knowledge is a trap", "rw", ["inferences"],
  "One choice sounds historically or scientifically true but isn't mentioned in the passage.",
  "Back up every part of your answer with words from the passage.\nIf a choice depends on a fact you know from outside the text, eliminate it.\nWatch for choices that contradict a key word in the text (e.g. 'deliberately').",
  "A 19th-century ship captain's letters mention the ship's tea cargo many times but never mention the opium that customs records show the ship also carried. Some historians argue that the captain left out the opium deliberately, ______",
  "'Deliberately' rules out 'he didn't know'. Claims about tea profits or the laws of the time come from outside the text. The answer is the one that builds on the passage: 'perhaps because he expected the letters to be read by people who disapproved of that trade.'",
  ["perhaps because he expected the letters to be read by people who disapproved of that trade.", "since he was unaware that opium was on board.", "because opium was illegal in every country at the time.", "because tea was more profitable than opium."],
  "~30s", "silver")

H("h-hedge-wins", "Cautious answers usually win", "rw", ["inferences", "central_ideas"],
  "The passage reports a correlation or one observation, and the choices make claims of different strength.",
  "A correlation supports 'is associated with' or 'may'. It doesn't support 'causes' or 'proves'.\nEliminate choices that claim more certainty than the data gives.\nOf the choices left, pick the one closest to the observation.",
  "Researchers found that lizards on islands with many predators had longer hind legs than lizards of the same species on predator-free islands. Which choice is best supported?",
  "The data shows an association, so 'Predation pressure may be linked to hind-leg length in this species' is right. 'Long legs drive predators away' reverses the logic, and the 'all lizards' and 'no long legs' choices go too far.",
  ["Predation pressure may be linked to hind-leg length in this species.", "Long legs cause predators to leave an island.", "All lizard species evolve longer legs when predators are present.", "No lizard on a predator-free island has long legs."],
  "~25s", "silver")

# ---------------- RHETORICAL SYNTHESIS ----------------
H("h-read-goal-ignore-notes", "Read the goal, skip notes", "rw", ["rhetorical_synthesis"],
  "Bullet-point notes and the question 'The student wants to ___. Which choice most effectively uses relevant information...?'",
  "Skip the notes and read the goal in the question first.\nUnderline the key phrase of the goal (e.g. 'emphasize the length').\nPick the only choice that does exactly that. Every choice is accurate, so the goal decides.",
  "Notes: The Tamsin Bridge opened in 1912. It is 340 meters long. Engineer Marta Ilić designed it. At the time it was the longest bridge in its region. It replaced a ferry. Goal: emphasize the bridge's length compared with other bridges at the time.",
  "The goal is length compared with other bridges, so the answer must include the comparison: 'When it opened in 1912, the 340-meter Tamsin Bridge was the longest bridge in its region.' The choices about Ilić and the ferry are true but don't meet the goal.",
  ["When it opened in 1912, the 340-meter Tamsin Bridge was the longest bridge in its region.", "The Tamsin Bridge, designed by Marta Ilić, opened in 1912.", "The Tamsin Bridge replaced a ferry service in 1912.", "Marta Ilić designed a 340-meter bridge."],
  "~40s", "gold")

H("h-synthesis-contrast-both", "Contrast needs both + difference", "rw", ["rhetorical_synthesis"],
  "The goal uses 'contrast', 'difference', or 'distinguish' between two things.",
  "The answer must name BOTH things.\nIt must state a DIFFERENCE in the exact area the goal names (e.g. 'how they are made').\nLook for whereas, while, unlike, or but.",
  "Notes: Adobe bricks are made of clay and straw. Adobe bricks dry in the sun. Fired bricks are baked in a kiln. Fired bricks resist water better. Goal: contrast how the two kinds of brick are made.",
  "Only 'Whereas adobe bricks are dried in the sun, fired bricks are baked in a kiln' names both bricks and contrasts how they are MADE. The water-resistance choice is a difference, but not about how the bricks are made.",
  ["Whereas adobe bricks are dried in the sun, fired bricks are baked in a kiln.", "Adobe bricks are made of clay and straw.", "Fired bricks resist water better than adobe bricks do.", "Both adobe and fired bricks are used in construction."],
  "~35s", "silver")

H("h-synthesis-similarity", "Similarity: both + 'both'", "rw", ["rhetorical_synthesis"],
  "The goal says 'emphasize a similarity' or 'show what the two have in common'.",
  "The answer mentions both items and a shared trait.\nLook for both, like, similarly, or also.\nEliminate choices that describe only one item, or that describe a difference.",
  "Notes: Novel A, published in 1921, is narrated by a ten-year-old boy. Novel B, published in 1968, is narrated by a young girl. Novel A is set in Lisbon. Novel B is set in Montréal. Goal: emphasize a similarity between the two novels.",
  "The shared trait is a child narrator: 'Both Novel A and Novel B are narrated by children.' The choices about different cities and years point out differences.",
  ["Both Novel A and Novel B are narrated by children.", "Novel A is set in Lisbon, while Novel B is set in Montréal.", "Novel B was published 47 years after Novel A.", "Novel A is narrated by a ten-year-old boy."],
  "~30s", "silver")

H("h-synthesis-unfamiliar-audience", "Unfamiliar audience? Define it", "rw", ["rhetorical_synthesis"],
  "The goal mentions an audience 'unfamiliar with' a term, person, or thing.",
  "The answer must explain what the thing IS (a short description or appositive).\nEliminate choices that assume the reader already knows the term.\nIf two choices both define it, pick the one that also fits the rest of the goal.",
  "Notes: Mudskippers are fish. They live on tidal mudflats. They use their fins to move across mud. They can spend long periods out of water. Goal: introduce mudskippers to an audience unfamiliar with them.",
  "The reader needs to know what a mudskipper is: 'The mudskipper, a fish that uses its fins to move across tidal mudflats, can spend long periods out of water.' The other choices assume the reader already knows it's a fish.",
  ["The mudskipper, a fish that uses its fins to move across tidal mudflats, can spend long periods out of water.", "Mudskippers can spend long periods out of water.", "Mudskippers' fins help them on mudflats.", "Mudskippers live on tidal mudflats."],
  "~30s", "silver")

H("h-synthesis-method-vs-finding", "Method, finding, or both?", "rw", ["rhetorical_synthesis"],
  "The goal names one specific part of a study: its method, its conclusion, its aim, or its sample.",
  "Method = HOW they did it (survey, experiment, sample size).\nFinding = WHAT they found.\nPick the choice that delivers the named part. True choices about the other part are wrong.",
  "Notes: Researcher Priya Nand surveyed 500 commuters in 2022. She asked about stress levels and how they traveled. Cyclists reported lower stress than drivers. Goal: present the study's methodology.",
  "The methodology is the survey of 500 commuters about stress and travel: 'Nand surveyed 500 commuters about their stress levels and how they traveled to work.' The choice about lower stress for cyclists is the finding, not the method.",
  ["Nand surveyed 500 commuters about their stress levels and how they traveled to work.", "Nand found that cyclists reported lower stress than drivers.", "Cycling may reduce stress, according to Nand.", "In 2022, Nand published a study about commuting."],
  "~30s", "silver")

H("h-synthesis-every-word", "Check every word of goal", "rw", ["rhetorical_synthesis"],
  "Two choices both seem to meet the goal.",
  "Split the goal into parts (e.g. 'emphasize' + 'the cost' + 'to a general audience').\nCheck each remaining choice against every part.\nThe choice that meets all the parts wins, even if it is longer.",
  "Notes: A new fictional water filter costs $12. It removes 99% of bacteria. Older filters cost $40. Goal: emphasize the new filter's affordability relative to older filters.",
  "The goal has two parts: affordability AND a comparison with older filters. Only 'At $12, the new filter costs less than a third of what older $40 filters do' does both. '$12 filter' alone has no comparison.",
  ["At $12, the new filter costs less than a third of what older $40 filters do.", "The new filter costs $12.", "The new filter removes 99% of bacteria.", "Older filters cost $40 and remove bacteria."],
  "~30s", "bronze")

# ---------------- TRANSITIONS ----------------
H("h-same-or-switch", "Same direction or switch?", "rw", ["transitions"],
  "A blank begins a sentence and the choices are transition words.",
  "Read the sentence before and the sentence after, then decide: same direction, opposite direction, cause and effect, or example?\nSay a plain word in your head ('but', 'so', 'also').\nPick the choice that matches that relationship.",
  "The new battery recharged in only ten minutes. ______, it lost nearly half its capacity after 200 charging cycles.",
  "Fast charging is good and losing capacity is bad, so the direction switches. The answer is 'However'. 'Similarly', 'Therefore', and 'For example' don't switch direction.",
  ["However", "Similarly", "Therefore", "For example"],
  "~20s", "gold")

H("h-transition-twins", "Synonym twins are both wrong", "rw", ["transitions"],
  "Two choices mean the same thing (Therefore/Thus, However/Nevertheless, Also/Additionally).",
  "If two choices are true synonyms, neither can be the single answer.\nEliminate both, then pick from the two left.\nCheck the relationship with the 'same or switch' test.",
  "The new glue held for weeks in dry conditions. ______, it failed within hours once the air became humid.",
  "'Therefore' and 'Thus' mean the same thing, so both are out. Of 'However' and 'Additionally', the sentences contrast, so the answer is 'However'.",
  ["Therefore", "Thus", "However", "Additionally"],
  "~15s", "silver")

H("h-cause-effect-test", "'So' test for result words", "rw", ["transitions"],
  "The choices include As a result, Consequently, Therefore, or Thus.",
  "Swap in the word 'so' between the two sentences.\nIf 'sentence 1, so sentence 2' makes sense, a result transition fits.\nIf the second sentence is just more information, it doesn't fit.",
  "The river's water level dropped sharply during the drought. ______, cargo ships had to carry lighter loads to avoid running aground.",
  "'The water dropped, so ships carried lighter loads' makes sense, so the answer is 'As a result'.",
  ["As a result", "Nevertheless", "In comparison", "For instance"],
  "~15s", "silver")

H("h-example-test", "Example word needs general claim", "rw", ["transitions"],
  "The sentence after the blank names one specific case (a particular species, city, or person).",
  "Check that the sentence before makes a GENERAL claim.\nIf the next sentence is one case of that claim, use For example or For instance.\nIf it is a new, separate point, an example word is wrong.",
  "Many desert plants store water in unusual ways. ______, the barrel cactus holds water in its thick, expandable stem.",
  "The first sentence is general ('many desert plants') and the second gives one case (the barrel cactus), so the answer is 'For instance'.",
  ["For instance", "However", "Consequently", "Meanwhile"],
  "~15s", "silver")

H("h-sequence-transition", "Steps in time: next, then", "rw", ["transitions"],
  "The passage describes a process or events in order (first, then, finally).",
  "Check whether the second sentence happens AFTER the first.\nIf so, pick a time word: Next, Subsequently, Later, Afterward.\nMeanwhile means at the same time, not after.",
  "The engineers first tested the drone indoors. ______, they flew it over an open field to see how it handled wind.",
  "'First' signals a sequence and the field test comes after, so the answer is 'Next'.",
  ["Next", "Likewise", "Instead", "In other words"],
  "~15s", "bronze")

H("h-restate-vs-add", "Restating or adding?", "rw", ["transitions"],
  "The choices mix 'In other words / That is' with 'Moreover / In addition'.",
  "If the second sentence says the SAME idea in plainer words, use That is or In other words.\nIf it adds a NEW point, use Moreover, In addition, or Furthermore.\nAsk yourself whether you learned anything new.",
  "The plant is pollinated at night. ______, it depends on animals such as moths and bats that are active after dark.",
  "'Depends on night-active animals' restates 'pollinated at night' in more concrete terms, so the answer is 'That is'. 'Moreover' would need a new point.",
  ["That is", "Moreover", "Nonetheless", "Similarly"],
  "~20s", "bronze")

H("h-concession-transition", "Concede, then push back", "rw", ["transitions"],
  "The passage admits a point and then insists on the opposite (true, X... still, Y).",
  "Look for a sentence that grants something ('admittedly', 'it is true that').\nThe next sentence pushes back, so use Still, Even so, Nonetheless, or Nevertheless.\n'Even so' fits best when the push-back keeps the earlier argument going.",
  "Admittedly, the restored theater cost twice its original budget. ______, ticket sales in its first year were enough to repay the city's investment.",
  "The first sentence admits a weakness and the second pushes back with a strength, so the answer is 'Even so'.",
  ["Even so", "Therefore", "Likewise", "For example"],
  "~15s", "bronze")

# ---------------- WORDS IN CONTEXT ----------------
H("h-predict-the-word", "Predict a word first", "rw", ["words_in_context"],
  "There's a blank in the passage and the question asks for the most logical and precise word.",
  "Cover the choices.\nFind the clue in the sentence (often after a colon or 'because') and fill in your own simple word.\nPick the choice closest to your word.",
  "The critic praised the documentary's ______ approach: it presented each side of the dispute without favoring either one.",
  "The clue after the colon is 'without favoring either', so predict 'fair'. That matches 'evenhanded'.",
  ["evenhanded", "ambitious", "sentimental", "hesitant"],
  "~25s", "gold")

H("h-common-word-odd-meaning", "Easy word, unusual meaning", "rw", ["words_in_context"],
  "The question asks what a familiar word (check, sound, charge, plastic) 'most nearly means'.",
  "Assume the obvious meaning is the trap.\nReplace the word with a blank and predict a word from context.\nPlug each choice back into the sentence.",
  "The new dam helped check the spread of floodwaters into nearby farms. As used in the text, what does 'check' most nearly mean?",
  "Blank it out: 'helped ___ the spread' means 'stop' or 'limit', so the answer is 'restrain'. 'Examine' is the obvious meaning and the trap.",
  ["restrain", "examine", "mark", "pay"],
  "~20s", "silver")

H("h-charge-of-blank", "Positive or negative blank?", "rw", ["words_in_context"],
  "A contrast word (though, despite, unlike) sits near the blank.",
  "Decide whether the blank needs a positive or negative word.\nA contrast word means the blank is the OPPOSITE of the other half.\nEliminate choices with the wrong charge.",
  "Though the inventor's early designs were ______, her later machines were celebrated for their reliability.",
  "'Though' means the blank is the opposite of 'reliable', so it is negative. The answer is 'flawed'.",
  ["flawed", "admired", "expensive", "original"],
  "~20s", "silver")

# ---------------- TEXT STRUCTURE & PURPOSE ----------------
H("h-underlined-job", "What job does it do?", "rw", ["text_structure_purpose"],
  "The question asks for the function of an underlined sentence.",
  "Read the sentence before and after the underlined one.\nName its job in a verb: introduces, gives evidence, challenges, concedes, or concludes.\nPick the choice with that verb and the right target.",
  "Many people assume that cats are indifferent to their owners. [In one experiment, cats briefly separated from their owners and then reunited showed attachment behaviors similar to those seen in dogs and human infants.] Such findings complicate the popular view. Which choice best describes the function of the bracketed sentence?",
  "The bracketed sentence gives evidence that goes against the assumption in sentence 1, so it 'presents evidence that challenges a common assumption'.",
  ["It presents evidence that challenges a common assumption.", "It states the assumption the text supports.", "It explains why dogs form stronger attachments than cats.", "It summarizes the text's conclusion."],
  "~25s", "silver")

H("h-label-each-sentence", "Label each sentence's role", "rw", ["text_structure_purpose"],
  "The question asks which choice best describes the overall structure of the text.",
  "Give each sentence a one-word label (claim, test, result, revision).\nMatch your sequence of labels to the choice.\nEliminate choices that get the order wrong or add a step.",
  "A team proposed that a lake's algae blooms were caused by farm runoff. They measured nitrogen levels in streams feeding the lake. The levels were low, contradicting their idea. They now suspect warming water temperatures instead. Which choice best describes the overall structure?",
  "The labels are hypothesis, test, contradicting result, new hypothesis. That matches 'It describes a hypothesis, a test that undermines it, and a revised explanation.'",
  ["It describes a hypothesis, a test that undermines it, and a revised explanation.", "It presents two competing theories and declares one correct.", "It describes a problem and lists several solutions.", "It explains a process step by step."],
  "~25s", "silver")

H("h-purpose-verb-tone", "Purpose = verb + tone", "rw", ["text_structure_purpose"],
  "The question asks for the main purpose of the text, and every choice starts with a verb (criticize, describe, argue, explain).",
  "Decide the author's attitude first: neutral, approving, or critical.\nEliminate verbs with the wrong attitude (e.g. 'criticize' for a neutral description).\nThen check that the object of the verb matches the topic.",
  "The text describes how a fictional town replaced streetlights with motion-activated LEDs, listing the steps the town took and noting that energy use fell by 30%. What is its main purpose?",
  "The tone is neutral and the text reports what happened, so the verb is 'describe'. The answer is 'To describe how a town changed its street lighting and the result.' 'Criticize' and 'argue that all towns must' are the wrong tone.",
  ["To describe how a town changed its street lighting and the result.", "To criticize the town for wasting energy.", "To argue that all towns must install LEDs.", "To compare LEDs with solar panels."],
  "~20s", "bronze")

# ---------------- CROSS-TEXT ----------------
H("h-cross-text-stance", "Text 2 answers Text 1", "rw", ["cross_text"],
  "There are two short texts, and the question asks how Text 2's author would respond to a claim in Text 1.",
  "Find the one claim in Text 1 the question points to.\nFind Text 2's view on that same issue (agrees, disagrees, or qualifies).\nThe answer gives Text 2's reason, not just 'disagrees'.",
  "Text 1: Some economists argue that a four-day workweek must reduce output because employees have fewer hours to finish tasks. Text 2: In trials at several companies, output stayed the same or rose after staff moved to four days, mainly because employees spent less time in unnecessary meetings. How would the author of Text 2 most likely respond to Text 1?",
  "Text 1 says fewer hours mean less output. Text 2 says the hours were used better. So Text 2 would say 'fewer hours need not lower output, because time can be used more efficiently.'",
  ["By arguing that fewer hours need not lower output, because time can be used more efficiently", "By agreeing that output falls but saying workers are happier", "By claiming that meetings are the most productive part of the week", "By insisting that all companies should adopt a three-day week"],
  "~35s", "silver")

H("h-cross-text-overlap", "Find the shared ground", "rw", ["cross_text"],
  "The question asks what both authors would most likely agree on.",
  "Note where the texts disagree, then look for something BOTH say or assume.\nThe answer is usually a background fact both rely on.\nEliminate any choice that only one author supports.",
  "Text 1: The earliest dinosaur feathers probably evolved for insulation, long before any dinosaur could fly. Text 2: The first feathers were too simple to support flight; they most likely served as displays to attract mates. Both authors would most likely agree that ______",
  "They disagree on insulation vs display, but both say the first feathers weren't for flight. The answer is 'the earliest feathers did not evolve for flight.'",
  ["the earliest feathers did not evolve for flight.", "feathers first evolved to keep dinosaurs warm.", "feathers first evolved to attract mates.", "feathers evolved only in flying dinosaurs."],
  "~30s", "bronze")

# ---------------- TEXTUAL EVIDENCE ----------------
H("h-support-the-hypothesis", "Restate the claim, then match", "rw", ["evidence_textual"],
  "The question asks which finding would most directly support (or weaken) a hypothesis or claim.",
  "Put the claim in your own words as 'X causes or relates to Y'.\nSupport = a finding where X and Y move together as the claim predicts.\nWeaken = X with no Y, or Y with no X. Eliminate findings about only X or only Y.",
  "A biologist hypothesizes that frogs near loud highways call at a higher pitch so they can be heard over traffic noise. Which finding would most directly support this hypothesis?",
  "The claim is that more noise leads to higher pitch. The answer pairs the two in the same species: 'Frogs of the same species called at higher pitches near noisy roads than near quiet ponds.' The other choices mention only noise or only pitch, or they are about a different species.",
  ["Frogs of the same species called at higher pitches near noisy roads than near quiet ponds.", "Traffic noise has increased over the past decade.", "Some frog species have naturally high-pitched calls.", "Frogs near highways are smaller than frogs elsewhere."],
  "~30s", "silver")

H("h-quote-matches-trait", "Quote must show the trait", "rw", ["evidence_textual"],
  "The question asks which quotation best illustrates a claim about a poem or novel.",
  "Underline the exact trait in the claim (e.g. 'overwhelming', 'hopeful').\nFor each quotation, ask whether it SHOWS that trait.\nEliminate quotations that are just on topic.",
  "Claim: In the poem, the speaker portrays the city as overwhelming. Which quotation best illustrates this claim? (lines from an original poem)",
  "Only 'A thousand voices crash on me at once / until my own is lost beneath the roar' shows being overwhelmed. The others mention the city without that feeling.",
  ["\"A thousand voices crash on me at once / until my own is lost beneath the roar.\"", "\"The city wakes at six, the bakers first.\"", "\"I walked along the river after work.\"", "\"The bridges are painted green each spring.\""],
  "~25s", "silver")

# ---------------- QUANTITATIVE EVIDENCE ----------------
H("h-claim-then-table", "Read the claim, then table", "rw", ["evidence_quantitative"],
  "A table or graph with the question 'Which choice most effectively uses data from the table to complete the example/claim?'",
  "Skip the graph at first and read the claim in the sentence just before the blank.\nWork out what data would prove that exact claim.\nCheck only the relevant rows and columns. Many choices are accurate but don't support the claim.",
  "Table: Region electricity generation (GWh). 2019: solar 120, wind 300. 2023: solar 410, wind 320. Claim: solar generation grew far faster than wind generation. Which choice completes the claim?",
  "The claim compares GROWTH, so you need start and end values for both. The answer is 'solar rose from 120 to 410 GWh, while wind rose only from 300 to 320 GWh.' 'Wind was higher in 2019' is true but doesn't support the claim.",
  ["solar rose from 120 to 410 GWh, while wind rose only from 300 to 320 GWh.", "wind generation was higher than solar in 2019.", "solar generation was 410 GWh in 2023.", "wind generation reached 320 GWh in 2023."],
  "~40s", "gold")

H("h-check-every-clause", "Every clause must check out", "rw", ["evidence_quantitative"],
  "The choices are long data sentences with two parts joined by 'and', 'while', or 'whereas'.",
  "Split each choice into its parts.\nCheck each part against the graph, since one false part kills the choice.\nMake sure the choice also matches the claim (e.g. 'partially correct').",
  "A researcher predicted that both species A and B would decline. Data: species A fell from 40 to 25 sites; species B rose from 30 to 36 sites. Claim: the prediction was only partially correct. Which choice best supports this?",
  "'Partially correct' means one species fell and one didn't. The answer is 'species A declined from 40 to 25 sites, but species B increased from 30 to 36.' 'Both declined' has a false part.",
  ["species A declined from 40 to 25 sites, but species B increased from 30 to 36.", "both species declined over the period.", "species B was found at 36 sites.", "species A was found at more sites than species B at the start."],
  "~35s", "silver")

H("h-percent-vs-count-trap", "Percent ≠ count", "rw", ["evidence_quantitative", "percentages"],
  "The graph shows percentages, but the claim is about numbers of people (or the other way around).",
  "Check the axis label and units before anything else.\nA higher percent of a smaller group can still be a smaller count.\nConvert if you need to (percent × total).",
  "Town A: 20% of 5,000 residents cycle to work. Town B: 15% of 20,000 residents cycle to work. Claim: Town B has more cyclists in total, despite its lower rate. Which choice supports the claim?",
  "Counts: A = 0.20 × 5,000 = 1,000 and B = 0.15 × 20,000 = 3,000. The answer is 'Town B has about 3,000 cyclists, compared with about 1,000 in Town A.'",
  ["Town B has about 3,000 cyclists, compared with about 1,000 in Town A.", "Town A's cycling rate is higher than Town B's.", "Both towns have cycling rates below 25%.", "Town B's rate is 15%."],
  "~30s", "bronze")

# ---------------- GENERAL R&W ----------------
H("h-rw-bank-time-conventions", "Bank time on grammar", "rw", ["boundaries", "form_structure_sense", "transitions"],
  "Each R&W module runs 27 questions in 32 minutes (about 71 s each), and conventions and transitions come near the end of the module.",
  "Aim for under 30 s on boundary, agreement, and transition questions.\nSpend the saved time on inference and cross-text questions.\nIf a reading question passes 90 s, guess, flag it, and come back.",
  "You've spent 2 minutes on an inference question and 8 questions are left with 7 minutes. What should you do?",
  "Pick your best remaining choice, flag the question, and move on. The last questions are mostly quick conventions questions (about 20–30 s each), so 8 questions take about 4 minutes. That leaves about 3 minutes to come back to the flagged one.",
  None, "~3 min/module", "silver")

H("h-rw-one-word-kills", "One wrong word kills it", "rw", ["central_ideas", "inferences", "text_structure_purpose"],
  "You're stuck between two reading choices that both seem pretty good.",
  "Read each choice word by word, looking for a single word the text doesn't support.\nCommon killers are the wrong subject, the wrong time, 'all', 'only', or 'first'.\nThe right answer has zero unsupported words.",
  "Text: A 2020 survey found that most surveyed teachers in one district used video lessons at least weekly. Choice: 'Most teachers nationwide used video lessons weekly in 2020.' Keep or kill?",
  "Kill it. 'Nationwide' isn't supported, because the survey covered one district. One unsupported word makes the whole choice wrong.",
  None, "~20s", "silver")
