// Structured banks, set 3: pronoun/possessive alternations + more form and boundary items.
export const NUM2 = `
plain|plain ~ museum|museums ~ After a two-year renovation, [the city's art museum|the city's two art museums] reopened {P:pos} doors to the public last weekend.
col|plain ~ committee|judges ~ [The prize committee|The prize judges] will announce {P:pos} decision on Friday morning.
plain|plain ~ tree|trees ~ In autumn, [the maple|the maples] along the street lose {P:pos} leaves within a few days.
col|plain ~ company|founders ~ [The small software company|The company's two founders] donated part of {P:pos} profits to local schools.
plain|plain ~ lizard|lizards ~ When threatened, [the horned lizard|horned lizards] can squirt blood from {P:pos} eyes to confuse predators.
col|plain ~ band|musicians ~ [The band|The musicians] released {P:pos} first album after years of playing in small clubs.
plain|plain ~ city|cities ~ [The coastal city|The coastal cities] must protect {P:pos} harbors from rising seas.
plain|plain ~ plant|plants ~ [The carnivorous plant|Carnivorous plants] in the greenhouse {V:trap:pres} insects with {P:pos} sticky leaves.
col|plain ~ team|players ~ [The soccer team|The soccer players] celebrated {P:pos} victory with a parade through the town.
plain|plain ~ satellite|satellites ~ [The satellite|The satellites] will send {P:pos} first images back to Earth next month.
col|plain ~ jury|jurors ~ After three days of discussion, [the jury|the jurors] finally reached {P:pos} verdict.
plain|plain ~ school|schools ~ [The village school|The village schools] received new computers for {P:pos} students this year.
plain|plain ~ glacier|glaciers ~ Scientists measure how fast [the glacier is|the glaciers are] losing ice by tracking stakes drilled into {P:pos} surface.
col|plain ~ orchestra|musicians ~ [The orchestra|The orchestra's musicians] dedicated {P:pos} final concert of the season to a retiring violinist.
plain|plain ~ novel|novels ~ [Her first novel|Her first two novels] sold poorly, but critics later praised {P:obj} as [an overlooked masterpiece|overlooked masterpieces].
plain|plain ~ fossil|fossils ~ [The fossil|The fossils] found in the quarry [is|are] so fragile that researchers must handle {P:obj} with special tools.
plain|plain ~ painting|paintings ~ [The damaged painting|The damaged paintings] will be restored before the museum displays {P:obj} again.
plain|plain ~ bridge|bridges ~ Engineers inspected [the old bridge|the old bridges] and declared {P:obj} safe for traffic.
plain|plain ~ manuscript|manuscripts ~ Because [the manuscript is|the manuscripts are] fragile, librarians allow visitors to view {P:obj} only behind glass.
plain|plain ~ seed|seeds ~ The farmer soaked [the bean seed|the bean seeds] overnight before planting {P:obj} in the garden.
plain|plain ~ bat|bats ~ [The fruit bat|Fruit bats] {V:play:pres} an important role in rain forests because {P:subj} [spreads|spread] seeds over long distances.
plain|plain ~ machine|machines ~ [The new printing machine|The new printing machines] {V:be:pres} faster than the old ones, but {P:subj} [requires|require] more maintenance.
plain|plain ~ volcano|volcanoes ~ Although [the volcano|the volcanoes] on the island {V:be:pres} dormant, {P:subj} could erupt again.
plain|plain ~ river|rivers ~ Once [the river|the rivers] {V:reach:pres} the plain, {P:subj} [slows|slow] down and spread into wide channels.
plain|plain ~ lantern|lanterns ~ [The paper lantern|The paper lanterns] glowed for hours after {P:subj} [was|were] lit.
plain|plain ~ owl|owls ~ [The barn owl|Barn owls] can hunt in complete darkness because {P:pos} hearing is extremely sensitive.
plain|plain ~ dog|dogs ~ The trainer rewarded [the young dog|the young dogs] each time {P:subj} followed a command.
plain|plain ~ instrument|instruments ~ [The ancient flute still produces|The ancient flutes still produce] clear notes, although {P:subj} [is|are] carved from bone more than 40,000 years old.
plain|plain ~ coral|corals ~ [The coral|The corals] on the reef can recover from bleaching if {P:pos} surrounding water cools quickly.
plain|plain ~ planet|planets ~ Astronomers detected [the distant planet|the distant planets] by measuring how {P:subj} dimmed {P:pos} star's light.
plain|plain ~ artist|artists ~ [One|Several] {O:artist:artists} sketches were discovered inside a book donated to the library.
plain|plain ~ farmer|farmers ~ The storm flattened [one|several] {O:farmer:farmers} cornfields just weeks before the harvest.
plain|plain ~ bird|birds ~ The scientist recorded [one|several] {O:bird:birds} songs at dawn and compared them with recordings made at dusk.
plain|plain ~ author|authors ~ The bookstore displayed [one local|several local] {O:author:authors} novels near the entrance.
plain|plain ~ student|students ~ The principal read [one|three] {O:student:students} essays aloud at the graduation ceremony.
plain|plain ~ beekeeper|beekeepers ~ The heat wave reduced [one|many] {O:beekeeper:beekeepers} honey harvests by half.
plain|plain ~ musician|musicians ~ The museum's exhibit includes [one|several] {O:musician:musicians} handwritten scores.
plain|plain ~ explorer|explorers ~ Historians compared [one|two] {O:explorer:explorers} journals to reconstruct the route through the ice.
plain|plain ~ scientist|scientists ~ The journal published [one|several] {O:scientist:scientists} objections to the study's methods.
plain|plain ~ volunteer|volunteers ~ The organizers praised [one|several] {O:volunteer:volunteers} efforts to clean the beach.
plain|plain ~ architect|architects ~ The competition received [one|several] {O:architect:architects} designs for the new library within the first week.
plain|plain ~ player|players ~ Rain soaked [one|all of the] {O:player:players} uniforms during the second half.
plain|plain ~ inventor|inventors ~ The patent office rejected [one|both] {O:inventor:inventors} applications for the device.
plain|plain ~ chef|chefs ~ The festival featured [one|several] {O:chef:chefs} recipes for dishes made from wild mushrooms.
plain|plain ~ poet|poets ~ The anthology opens with [one|several] {O:poet:poets} reflections on growing up near the sea.
plain|plain ~ nation|nations ~ The treaty protected [one|many] {O:nation:nations} fishing rights in the disputed waters.
`.trim().split('\n').filter(Boolean);

export const FORM2 = `
In 1886, the Statue of Liberty {tn|past|s|arrive|In 1886} in New York Harbor as a gift from the people of France.
In 1961, the cosmonaut Yuri Gagarin {tn|past|s|become|In 1961} the first person to orbit Earth.
In the eighteenth century, coffeehouses in London {tn|past|p|serve|In the eighteenth century} as meeting places for merchants and writers.
Last year, the farmers' cooperative {tn|past|s|sell|Last year} more than ten tons of organic apples.
In 1903, the Wright brothers {tn|past|p|make|In 1903} the first powered flights at Kitty Hawk, North Carolina.
In 1848, gold seekers {tn|past|p|rush|In 1848} to California after news of a discovery spread.
Three weeks ago, the hospital {tn|past|s|open|Three weeks ago} a clinic for children with asthma.
In 2015, the New Horizons spacecraft {tn|past|s|fly|In 2015} past Pluto and photographed its icy surface.
In the 1890s, the city {tn|past|s|build|In the 1890s} its first electric streetcar line.
In 1955, Rosa Parks {tn|past|s|refuse|In 1955} to give up her seat on a bus in Montgomery, Alabama.
By the time the firefighters arrived, the neighbors {tn|pastperf|p|rescue|By the time the firefighters arrived} the family's dog.
By 1850, the population of the city {tn|pastperf|s|triple|By 1850} in only two decades.
The explorers {tn|pastperf|p|travel|before they finally reached the river's source} for months before they finally reached the river's source.
When the composer died in 1791, he {tn|pastperf|s|complete|When the composer died in 1791} only part of his final work.
By the time she published her first paper, the young chemist {tn|pastperf|s|work|By the time she published her first paper} in the lab for six years.
Next year, the observatory {tn|fut|s|begin|Next year} a survey of nearby stars.
Next summer, the archaeologists {tn|fut|p|return|Next summer} to the site to continue digging.
Beginning in 2027, the state {tn|fut|s|require|Beginning in 2027} all new buildings to include solar panels.
Tonight, the planets Venus and Jupiter {tn|fut|p|appear|Tonight} close together in the western sky.
After surviving the shipwreck, {dm|the sailor|the sailor spent eight months on an uninhabited island|eight months^ on an uninhabited island were spent by the sailor|an uninhabited island^ became the sailor's home for eight months|the sailor's eight months^ were spent on an uninhabited island}.
Designed to withstand earthquakes, {dm|the tower|the tower sways slightly instead of cracking during tremors|engineers^ made the tower sway slightly instead of cracking|the tower's design^ lets it sway slightly instead of cracking|tremors^ cause the tower to sway slightly instead of cracking}.
Watching the waves for hours, {dm|the painter|the painter tried to capture the exact color of the sea|the exact color^ of the sea was what the painter tried to capture|the sea's exact color^ was difficult for the painter to capture|the painter's goal^ was to capture the exact color of the sea}.
Native to the cloud forests of Ecuador, {dm|the orchid|the orchid blooms for only a single day|a single day^ is all the orchid blooms|the orchid's flowers^ last for only a single day|botanists^ have seen the orchid bloom for only a single day}.
Exhausted after the long climb, {dm|the hikers|the hikers rested beside a mountain lake|a mountain lake^ was where the hikers rested|the hikers' rest^ took place beside a mountain lake|the mountain lake^ offered the hikers a place to rest}.
Founded in 1636, {dm|Harvard University|Harvard University is the oldest institution of higher learning in the United States|the oldest institution^ of higher learning in the United States is Harvard University|Harvard University's campus^ is the oldest in the United States|the United States^ is home to Harvard University, its oldest college}.
Capable of running at more than 100 kilometers per hour, {dm|the cheetah|the cheetah is the fastest land animal|the fastest land animal^ is the cheetah|the cheetah's speed^ makes it the fastest land animal|scientists^ consider the cheetah the fastest land animal}.
Encouraged by her teachers, {dm|the young scientist|the young scientist entered her project in the national competition|her project^ was entered in the national competition|the national competition^ received the young scientist's project|the young scientist's project^ was entered in the national competition}.
Carved from a single piece of jade, {dm|the small statue|the small statue was found in a royal tomb|archaeologists^ found the small statue in a royal tomb|a royal tomb^ held the small statue|the royal tomb's treasures^ included the small statue}.
Having lost most of its forests by 1900, {dm|the country|the country began an ambitious replanting program|an ambitious replanting program^ was begun by the country|the country's government^ began an ambitious replanting program|trees^ were replanted across the country in an ambitious program}.
Rising more than eight hundred meters above the city, {dm|the Burj Khalifa|the Burj Khalifa is visible from nearly a hundred kilometers away|visitors^ can see the Burj Khalifa from nearly a hundred kilometers away|the Burj Khalifa's spire^ is visible from nearly a hundred kilometers away|the city^ is dominated by the Burj Khalifa, visible from afar}.
Fascinated by insects since childhood, {dm|the entomologist|the entomologist has described more than two hundred new species of beetles|more than two hundred new species^ of beetles have been described by the entomologist|the entomologist's work^ has identified more than two hundred new beetles|beetles^ are what the entomologist has studied since childhood}.
The orchestra's new conductor, who studied in Vienna and later taught at a conservatory in Seoul, {fin|pres|s|plan|The orchestra's new conductor} to perform works by living composers.
The ruins of the ancient port, discovered by divers off the coast of Egypt in the 1990s, {fin|pres|p|lie|The ruins of the ancient port} about six meters beneath the surface.
The mangrove trees along the shore, which can survive in salty water, {fin|pres|p|protect|The mangrove trees along the shore} the coast from erosion.
The first edition of the dictionary, compiled over nine years by a single scholar, {fin|past|s|contain|The first edition of the dictionary} more than 40,000 definitions.
Several students in the robotics club, including two who had never built a robot before, {fin|past|p|win|Several students in the robotics club} awards at the regional competition.
The spider's web, spun in a single night and strung between two branches, {fin|pres|s|catch|The spider's web} dozens of insects each day.
The mural on the side of the library, painted by students over three summers, {fin|pres|s|show|The mural} scenes from the town's history.
The trade winds, which blow steadily from east to west near the equator, {fin|past|p|carry|The trade winds} sailing ships across the Atlantic for centuries.
The researchers surveyed farmers in four countries, {nf|find} that most had changed their planting dates because of warmer springs.
The museum moved the fragile tapestry to a darker room, {nf|protect} its colors from fading.
The inventor improved the design of the lightbulb, {nf|make} it last far longer than earlier versions.
The team installed cameras along the trail, {nf|capture} images of rarely seen mountain lions.
The artist painted over her early canvases, {nf|hide} several portraits that were rediscovered only recently.
The heavy rains swelled the river, {nf|force} officials to close two roads near the bank.
The ship's captain changed course near the island, {nf|avoid} a dangerous reef.
The economist compared housing prices in thirty cities, {nf|conclude} that zoning rules had a strong effect.
After decades of neglect, the garden was restored by volunteers, {nf|make} it one of the most visited sites in the city.
The tower is so tall that {its|its} top is often hidden by clouds.
If the weather holds, {its|it's} going to be a perfect night for viewing the meteor shower.
The museum is proud of {its|its} collection of ancient coins.
Scientists say {its|it's} unclear why the frogs disappeared from the pond.
The hawk spread {its|its} wings and rose on the warm air.
The new phone is popular, but {its|its} battery drains quickly.
The volunteers brought {thr|their} own tools to the cleanup event.
The researchers believe {thr|they're} close to finding a cure for the disease.
Over {thr|there}, beyond the hills, lies the old mining town.
The players say {thr|they're} ready for the championship game.
Students can leave {thr|their} backpacks in the lockers near the gym.
Is {thr|there} enough time to finish the experiment before the lab closes?
The tour guide asked the visitors to put away {thr|their} phones during the performance.
The new park includes walking trails, a playground, and {x|par|a pond~"A pond" is a noun phrase that matches "walking trails" and "a playground."|swimming in a pond~This breaks the series of noun phrases.|people can fish~This adds a clause and breaks the parallel series.|to fish in a pond~"To fish" is an infinitive and breaks the parallel series.} stocked with fish.
The coach told the team to stretch before practice, to drink water often, and {x|par|to rest~"To rest" matches the other infinitives in the series ("to stretch," "to drink").|resting~"Resting" breaks the series of infinitives.|they should rest~This adds a clause, breaking the series.|rest~"Rest" drops "to" and breaks the parallel pattern set by "to stretch" and "to drink."} on weekends.
The professor is known for her clear explanations, her generous office hours, and {x|par|her sense of humor~"Her sense of humor" is a noun phrase matching "her clear explanations" and "her generous office hours."|being funny~"Being funny" breaks the series of noun phrases.|she is funny~This adds a clause and breaks the series.|funnily~"Funnily" is an adverb and breaks the series.}.
The temperature in Phoenix in July is higher than {x|cmp|that in San Diego~"That in San Diego" compares a temperature with a temperature.|San Diego~This illogically compares a temperature to a city.|San Diego's~"San Diego's" without a noun is unclear and does not clearly name what is being compared.|in San Diego~Without "that," this phrase supplies no noun to compare with "temperature."}.
The cello's range is lower than {x|cmp|that of the violin~"That of the violin" compares range with range.|the violin~This illogically compares a range to an instrument.|a violin~This illogically compares a range to an instrument.|those of the violin~"Those" is plural, but it stands for the singular "range."}.
The bell had {x|irr|rung~"Had rung" uses the past participle of "ring."|rang~"Rang" is the simple past and cannot follow "had."|ringed~"Ringed" is not the past participle of "ring" (it means "encircled").|ring~"Ring" is the base form, not the participle.} three times before the ceremony began.
By noon, the swimmers had {x|irr|swum~"Had swum" uses the past participle of "swim."|swam~"Swam" is the simple past and cannot follow "had."|swimmed~"Swimmed" is not a standard form.|swim~"Swim" is the base form, not the participle.} across the lake twice.
The ice on the pond had {x|irr|frozen~"Had frozen" uses the past participle of "freeze."|froze~"Froze" is the simple past and cannot follow "had."|freezed~"Freezed" is not a standard form.|freeze~"Freeze" is the base form, not the participle.} solid by the end of December.
How did the ancient Polynesians navigate across thousands of kilometers of open {qdir|ocean|they} read the stars, the swells, and the flight paths of seabirds.
What makes some songs impossible to forget after a single {qdir|listen|researchers} think the answer lies in simple, repeated patterns.
Why do cats purr when they are {qdir|content|scientists} are still not entirely sure.
Can a city grow without destroying the farmland around {qdir|it|planners} in Portland, Oregon, tried to answer this question with a growth boundary.
Who first domesticated the {qdir|horse|evidence} from teeth and bones points to herders on the steppes of Central Asia.
How much water does a single mature oak tree release into the air each {qdir|day|the} answer, according to one study, is more than a hundred liters.
The museum's curators wondered whether the painting had been cut down from a larger {qind|canvas|they} found an answer when they examined its edges under ultraviolet light.
The students asked how bees decide where to build a new {qind|hive|their} teacher showed them a video of scout bees performing dances.
Researchers have long debated why the dinosaurs grew so {qind|large|one} theory points to the warm climate and abundant plants of the time.
Engineers needed to know how much weight the old bridge could still {qind|support|they} placed sensors on its beams and ran heavy trucks across it.
The historian investigated why the town had been abandoned in the fourteenth {qind|century|records} from a nearby monastery mention a deadly flood.
The novel's narrator wonders whether her brother will ever return to the {qind|village|the} reader learns the answer only in the final chapter.
The tour visits three cities: Kyoto, Japan; Busan, South {semis|Korea|and} Taipei, Taiwan.
The conference featured speakers from Nairobi, Kenya; Lima, {semis|Peru|and} Oslo, Norway.
The band's tour will include stops in Austin, Texas; Denver, {semis|Colorado|and} Portland, Maine.
The committee includes Ana Ruiz, a biologist; Tom Lee, a {semis|chemist|and} Mira Patel, an engineer.
The exhibit displays three objects: a compass, which guided sailors; a quadrant, which measured {semis|latitude|and} a telescope, which spotted distant ships.
The study compared students in three schools: one in a large city, with crowded classrooms; one in a suburb, with modern {semis|facilities|and} one in a rural town, with very small classes.
The menu offers three courses: soup, made with local vegetables; fish, caught that {semis|morning|and} a dessert of fresh berries.
The award has gone to Clara Wu, a pianist; Omar Haddad, a {semis|poet|and} Lucía Gómez, a sculptor.
`.trim().split('\n').filter(Boolean);
