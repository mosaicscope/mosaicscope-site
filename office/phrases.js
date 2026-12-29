// Phrase catches. Each entry is "what you wrote|what was meant". Every one is tested.
const list = (s) => s.trim().split("\n").map((l) => l.trim().split("|"));

// saying the same thing twice
export const REDUNDANT = list(`
add up together|add up
adequate enough|adequate
all throughout|throughout
already existing|existing
ask the question|ask
attach together|attach
basic necessities|necessities
best ever to date|best to date
blend together|blend
classify into groups|classify
continue to remain|remain
cooperate together|cooperate
current status quo|status quo
currently underway|underway
depreciate in value|depreciate
direct confrontation|confrontation
each individual|each
eliminate altogether|eliminate
empty out|empty
enclosed herein|enclosed
end product|product
enter into|enter
estimated roughly|estimated
false pretence|pretence
filled to capacity|full
first began|began
first conceived|conceived
follow after|follow
former graduate|graduate
general public|public
grow in size|grow
harmful injuries|injuries
integrate together|integrate
joint collaboration|collaboration
later time|later
meet together|meet
mutually beneficial to both|beneficial to both
never at any time|never
new recruit|recruit
none at all|none
now currently|now
over exaggerate|exaggerate
past experience|experience
past records|records
plan in advance|plan
postpone until later|postpone
present time|present
protest against|protest
reason why is because|reason is
share together|share
since the time when|since
single most|most
spell out in detail|spell out
start off|start
terrible tragedy|tragedy
time period|period
twelve noon|noon
twelve midnight|midnight
write down on paper|write down
actively engaged|engaged
add an additional|add an
all inclusive of everything|all inclusive
baby infant|infant
balance out|balance
bouquet of flowers|bouquet
cancel out|cancel
close down permanently|close down
commute back and forth|commute
compete with one another|compete
component parts|components
cross over to the other side|cross over
current incumbent|incumbent
definite decision|decision
desirable benefits|benefits
disappear from sight|disappear
during the course of the year|during the year
earlier in time|earlier
evolve over time|evolve
exposed opening|opening
face mask covering|face mask
first of all to begin with|first
fly through the air|fly
forever and ever|forever
full to capacity|full
future predictions|predictions
grateful thanks|thanks
hollow tube|tube
incredible to believe|incredible
interdependent on each other|interdependent
introduced for the first time|introduced
invited guests|guests
knowledgeable expert|expert
live studio audience|studio audience
new beginning point|starting point
nostalgia for the past|nostalgia
open trench|trench
outside of the box of|outside
passing fad|fad
past track record|track record
pick and choose between|choose between
plunge down|plunge
poisonous venom|venom
prior history|history
reflect back|reflect
revise again|revise
separate apart|separate
skip over|skip
sworn affidavit|affidavit
terrible disaster|disaster
total destruction|destruction
ultimate end|end
unconfirmed rumour|rumour
undergraduate student|undergraduate
while at the same time|while
`);

// more words than the job needs
export const LONGWINDED = list(`
a great deal of|much
a small number of|few
a sufficient amount of|enough
a total of|all
adjacent to|next to
afford an opportunity|let
along the lines of|like
am of the opinion that|think
are in agreement|agree
are of the same opinion|agree
as a consequence of|because of
as a means of|to
as a result of the fact that|because
as of this date|today
at the conclusion of|after
at the present moment|now
at the present time|now
at this stage in time|now
be in a position to|be able to
bring to a conclusion|end
by means of|by
by virtue of|by
carry out an investigation|investigate
come to a decision|decide
come to the conclusion|conclude
conduct a review of|review
during the course of|during
during the time that|while
for the duration of|during
give an indication of|show
has a tendency to|tends to
has the capacity to|can
have a discussion about|discuss
in a situation in which|when
in a timely manner|promptly
in accordance with|under
in addition to this|also
in advance of|before
in an effort to|to
in association with|with
in close connection with|with
in conjunction with|with
in connection with|about
in excess of|over
in light of the fact that|since
in many cases|often
in most cases|usually
in reference to|about
in regard to|about
in respect of|about
in some cases|sometimes
in terms of the fact that|because
in the absence of|without
in the course of|during
in the neighbourhood of|about
in the process of|now
in the vicinity of|near
in view of the fact that|since
is in possession of|has
is of the opinion that|thinks
it is often the case that|often
it would appear that|apparently
make a recommendation|recommend
make an assumption|assume
make contact with|contact
make reference to|refer to
notwithstanding the fact that|although
of the opinion that|thinking that
on a regular basis|regularly
on a weekly basis|weekly
on behalf of the company|for the company
on the grounds that|because
on the occasion of|when
put an end to|end
reach an agreement|agree
serve to make|make
take action on the issue|act on the issue
until such time as|until
with a view to|to
with reference to|about
with respect to|about
with the result that|so
a considerable number of|many
a couple of different|two
a decreased amount of|less
a great number of|many
a majority of the time|usually
along similar lines|similarly
an adequate number of|enough
an increased number of|more
are of the belief that|believe
arrive at an agreement|agree
as a general rule|generally
as long as it is the case that|if
as of right now|now
ascertain the location of|find
at an early date|soon
at some point in the future|later
be cognisant of|know
be of assistance|help
be that as it may|even so
bring about a reduction in|reduce
by the time that|when
come to an end|end
conduct an analysis of|analyse
conduct an assessment of|assess
draw a conclusion|conclude
draw attention to|point out
due to circumstances beyond our control|unavoidably
excessive number of|too many
firmly of the belief that|convinced that
for the most part|mostly
from the point of view of|for
give an explanation of|explain
has an impact on|affects
have a preference for|prefer
have an effect on|affect
have a need for|need
in a careful manner|carefully
in all likelihood|probably
in close cooperation with|with
in order for us to|so we can
in the final analysis|finally
in the first instance|first
in the not too distant future|soon
in the same way as|like
is indicative of|indicates
is representative of|represents
make an announcement|announce
make an appearance|appear
make an attempt|try
make enquiries about|ask about
make provision for|provide for
not in a position to|unable to
on a monthly basis|monthly
on a yearly basis|yearly
on the part of|by
on two separate occasions|twice
perform an examination of|examine
place an emphasis on|stress
provide a description of|describe
provide an explanation for|explain
reach a conclusion|conclude
take action to prevent|prevent
take into account|consider
there is a chance that|perhaps
under circumstances in which|when
until such a time as|until
with the passage of time|over time
`);

// phrases that are often written the wrong way
export const MISHEARD = list(`
all of the sudden|all of a sudden
all intensive purposes|all intents and purposes
bare with me|bear with me
begs belief to me|beggars belief to me
brought to bare|brought to bear
chomping at the bit|champing at the bit
conscience decision|conscious decision
different tact|different tack
down the pipe line|down the pipeline
first come first serve|first come, first served
full proof|foolproof
just assume|just as soon
make due|make do
of upmost importance|of utmost importance
on tender hooks|on tenterhooks
passed experience|past experience
peaked my curiosity|piqued my curiosity
rain supreme|reign supreme
shoe in|shoo-in
take for granite|take for granted
the proof is in the pudding|the proof of the pudding is in the eating
throws of passion|throes of passion
tide you over until then|tide you over till then
to the manor born|to the manner born
toe the party lion|toe the party line
wet my appetite|whet my appetite
wrecked havoc|wreaked havoc
wrought with danger|fraught with danger
an mute|a mute
different to what then|different from what
each one of them are|each one of them is
criteria is|criteria are
a phenomena|a phenomenon
a criteria|a criterion
most of all else|above all else
a blessing in the skies|a blessing in disguise
an arm and leg|an arm and a leg
anchors away|anchors aweigh
beg to differ on that note that|beg to differ that
bread and breakfeast|bread and breakfast
cease and decist|cease and desist
chester drawers|chest of drawers
circus size|circumcise
coming down the pike line|coming down the pike
cream of the crap|cream of the crop
curled up in the feeble position|curled up in the foetal position
dire straights|dire straits
dull as dish water|dull as ditchwater
each to their owns|each to their own
for all's sake|for all our sakes
from the gecko|from the get-go
getting off scotch free|getting off scot-free
in one foul swoop|in one fell swoop
in the same vain|in the same vein
just deserves|just desserts
lack toast intolerant|lactose intolerant
last stitch effort|last-ditch effort
make ends meat|make ends meet
moot question of fact|moot question
nerve wrecking|nerve-racking
on the spurt of the moment|on the spur of the moment
out of the question of|out of the question
peak of my interest|pique of my interest
pre-madonna|prima donna
self of steam|self-esteem
shutter to think|shudder to think
sleep depravation|sleep deprivation
soft peddle|soft-pedal
the next best think|the next best thing
two peas in a pot|two peas in a pod
up and atom|up and at 'em
vocal chords|vocal cords
whet your whistle|wet your whistle
with all do respect|with all due respect
`);

// tired phrases: no single right replacement, so these are only pointed out
export const CLICHES = `
best of both worlds
the fact of the matter
easier said than done
actions speak louder than words
a blessing in disguise
ball is in your court
barking up the wrong tree
burning the midnight oil
call it a day
cut to the chase
drop in the bucket
elephant in the room
every cloud has a silver lining
get the ball rolling
in a nutshell
level playing field
light at the end of the tunnel
on the ball
once in a blue moon
piece of cake
rule of thumb
see eye to eye
speak volumes
step up to the plate
take it with a grain of salt
the writing on the wall
throw in the towel
under the weather
synergy
open the kimono
drink the kool-aid
bring to the table
in the pipeline
on the radar
thought leader
at this juncture
stands the test of time
the calm before the storm
all walks of life
in today's society
at the drop of a hat
beyond the pale
bite off more than you can chew
by the skin of your teeth
caught between a rock and a hard place
dead as a doornail
fit as a fiddle
in the heat of the moment
it takes two to tango
let the cat out of the bag
like clockwork
missed the boat
no stone unturned
on cloud nine
on thin ice
over the moon
pull out all the stops
quick as a flash
sick and tired
spill the beans
take the bull by the horns
the best thing since sliced bread
time flies
tried and tested
under the radar
`.trim().split("\n");

// claims that will be asked "says who?" unless a source or a number follows
export const UNSUPPORTED = `
studies show
studies have shown
research shows
research has shown
research suggests
experts say
experts agree
experts believe
scientists say
many people say
many people believe
some people say
some would argue
it is widely known
it is well known
it is commonly believed
it has been proven
it is clear that
everyone knows
everybody knows
nobody can deny
there is no doubt that
without a doubt
statistics show
surveys show
data shows that
history has shown
it is generally accepted
sources say
critics say
reportedly
numerous studies
a recent study
recent reports
most people agree
it has been said
it is often said
it is widely believed
it is widely accepted
many experts
most experts
research indicates
studies suggest
studies indicate
evidence suggests
analysts say
observers say
the science is clear
the science is settled
all the research
everyone agrees
no one would deny
it is obvious that
it is a fact that
history tells us
`.trim().split("\n");

// the right word for the sentence around it: [pattern, swap this, for this, why]
export const IN_CONTEXT = [
  [/\b(will|would|can|could|may|might|to) effect (the|our|your|their|my|how|what)\b/i, "effect", "affect", "“Affect” is the verb."],
  [/\b(the|an|no|any|side|positive|negative|an immediate) affect (on|of)\b/i, "affect", "effect", "“Effect” is the noun."],
  [/\b(please|kindly) advice\b/i, "advice", "advise", "“Advise” is the verb."],
  [/\b(my|your|some|good|the|more) advise\b/i, "advise", "advice", "“Advice” is the noun."],
  [/\b(we|i|you|they) (highly )?advice\b/i, "advice", "advise", "“Advise” is the verb."],
  [/\bto loose\b/i, "loose", "lose", "“Lose” means to stop having."],
  [/\b(has|have|had) lead (to|the)\b/i, "lead", "led", "The past of “lead” is “led”."],
  [/\b(has|have|had|was|were) payed\b/i, "payed", "paid", "“Paid” is the past of “pay”."],
  [/\b(has|have|had) went\b/i, "went", "gone", "After “have”, use “gone”."],
  [/\b(has|have|had) ran\b/i, "ran", "run", "After “have”, use “run”."],
  [/\b(has|have|had) wrote\b/i, "wrote", "written", "After “have”, use “written”."],
  [/\b(has|have|had) took\b/i, "took", "taken", "After “have”, use “taken”."],
  [/\b(has|have|had) gave\b/i, "gave", "given", "After “have”, use “given”."],
  [/\b(has|have|had) saw\b/i, "saw", "seen", "After “have”, use “seen”."],
  [/\b(has|have|had) began\b/i, "began", "begun", "After “have”, use “begun”."],
  [/\b(has|have|had) broke\b(?! even)/i, "broke", "broken", "After “have”, use “broken”."],
  [/\b(has|have|had) chose\b/i, "chose", "chosen", "After “have”, use “chosen”."],
  [/\b(i|we|they) seen (the|a|an|it|that|this|them|him|her)\b(?<!\b(?:have|had) \w+ seen .*)/i, "seen", "saw", "Use “saw”, or add “have”."],
  [/\bwho's (car|house|idea|turn|fault|job|name|side)\b/i, "who's", "whose", "“Whose” shows ownership."],
  [/\bwhose (going|coming|there|been|got)\b/i, "whose", "who's", "“Who's” means “who is”."],
  [/\bthere (own|house|car|team|family|work|results)\b(?<!\bover there \w+)/i, "there", "their", "“Their” shows ownership."],
  [/\bto (much|many) (of|to|for|time|money|work)\b(?<!\b(?:up|refers?|come|came|amounts?) to .*)/i, "to", "too", "“Too” means more than enough."],
  [/\bfor (all )?intents and purpose\b/i, "purpose", "purposes", "It is “intents and purposes”."],
  [/\bless (people|students|items|customers|mistakes|words|employees)\b/i, "less", "fewer", "“Fewer” goes with things you can count."],
  [/\bamount of (people|students|items|customers|employees)\b/i, "amount", "number", "“Number” goes with things you can count."],
  [/\b(between you and) i\b/i, " i", " me", "After “between”, use “me”."],
  [/\bme and (my \w+|him|her|them) (are|were|have|will|went)\b/i, "me and", "I and", "As the subject, use “I”."],
  [/\b(a|the) (principle) (reason|aim|cause|concern)\b/i, "principle", "principal", "“Principal” means main."],
  [/\bin principal\b/i, "principal", "principle", "It is “in principle”."],
  [/\b(remain|remained|stay|stayed|sit|sat) stationery\b/i, "stationery", "stationary", "“Stationary” means not moving."],
  [/\b(we|i) (are|am) pleased to except\b/i, "except", "accept", "“Accept” means to agree to."],
  [/\b(everyone|everything) accept (for )?(the|me|him|her|them)\b/i, "accept", "except", "“Except” means leaving out."],
  [/\bthan you (for|very much)\b/i, "than", "thank", "Did you mean “thank you”?"],
  [/\b(we|they|you) was\b/i, "was", "were", "Use “were” here."],
  [/\b(he|she|it) don't\b/i, "don't", "doesn't", "Use “doesn't” here."],
  [/\bthese (kind|type|sort) of\b/i, "these", "this", "Match the number: “this kind of”."],
  [/\b(one of the) (\w+) (is|are) that\b(?<=one of the (?:reason|thing|problem|issue) .*)/i, "one of the reason ", "one of the reasons ", "“One of the” needs a plural."],
  [/\bthe data clearly proves\b/i, "proves", "supports", "Data supports; it rarely proves."],
  [/\b(complimentary) (skills|colours|colors|roles|strengths)\b/i, "complimentary", "complementary", "“Complementary” means they complete each other."],
  [/\bdiscrete (enquiry|inquiry|conversation|manner)\b/i, "discrete", "discreet", "“Discreet” means careful and private."],
];

// Grammar slips with one safe answer: [pattern, what it should be, why]
const BASE = { went: "go", saw: "see", did: "do", came: "come", took: "take", made: "make", got: "get", had: "have", ran: "run", wrote: "write", gave: "give", ate: "eat", knew: "know", thought: "think", told: "tell", found: "find", left: "leave" };
// only where a new clause starts, so "does she go", "let it work" and "I like it like that" are left alone
const CLAUSE = "(?<=(?:^|[.!?;:\\n]\\s*|\\b(?:but|because|so|when|while|although|since|now)\\s+))";
const NOT_AFTER = "(?<!\\b(?:of|in|on|about|with|from|for|to|between|among|under)\\s)";
const third = (v) => (v === "have" ? "has" : v === "do" ? "does" : v === "go" ? "goes" : v === "try" ? "tries" : v === "say" ? "says" : v + "s");
const swapLast = (m, word) => m.replace(/[\p{L}'’]+$/u, word);
export const GRAMMAR = [
  [new RegExp(CLAUSE + "\\b(?:she|he|it) (?:go|do|have|want|need|like|know|think|make|work|say|get|take|come|look|use|find|give|tell|feel|seem|help|show|live|play|try|mean|keep|start)\\b", "i"), (m) => swapLast(m, third(m.split(" ").pop().toLowerCase())), "He, she and it take a verb ending in -s."],
  [/\bthey (?:is|has|does)\b/i, (m) => swapLast(m, { is: "are", has: "have", does: "do" }[m.split(" ").pop().toLowerCase()]), "“They” takes a plural verb."],
  [/(?<!\b\p{L}+ and )\bI (?:has|is|are)\b/u, (m) => swapLast(m, m.endsWith("has") ? "have" : "am"), "This doesn’t agree with “I”."],
  [new RegExp(NOT_AFTER + "\\b(?:the|these|those|our|their) (?:results|findings|figures|numbers|students|reports|files|children|items|changes|costs|sales|rules|tests|members|sentences|answers|reasons) (?:was|is|has)\\b", "i"), (m) => swapLast(m, { was: "were", is: "are", has: "have" }[m.split(" ").pop().toLowerCase()]), "A plural needs a plural verb."],
  [/\b(?:each of (?:the|these|those|our|their) \w+|neither of (?:them|these|those)|one of (?:the|these|those) \w+) (?:have|are|were)\b/i, (m) => swapLast(m, { have: "has", are: "is", were: "was" }[m.split(" ").pop().toLowerCase()]), "The subject is one, so the verb is singular."],
  [/\bthe list of (?:\w+ )?\w+ (?:are|were)\b/i, (m) => swapLast(m, m.endsWith("are") ? "is" : "was"), "The subject is the list, which is singular."],
  [/\bthere (?:is|was) (?:many|several|two|three|four|five|a few|a number of)\b/i, (m) => m.replace(/ is /i, " are ").replace(/ was /i, " were "), "More than one thing needs “are”."],
  [/\b(?:am|is|are|was|were) agree\b/i, () => "agree", "“Agree” is already the verb."],
  [/\b(?:did not|didn['’]t|does not|doesn['’]t|do not|don['’]t) (?:went|saw|came|took|made|got|had|ran|wrote|gave|ate|knew|thought|told)\b/i, (m) => swapLast(m, BASE[m.split(" ").pop().toLowerCase()]), "After “did” or “does”, use the plain form."],
  [/\b(?:I|you|we|they|he|she|it) (?:can|could|will|would|should|must|might) (?:sings|goes|makes|works|helps|gets|takes|comes|knows|needs|wants|gives|shows|runs|says|does|has)\b/i, (m) => swapLast(m, { goes: "go", does: "do", has: "have" }[m.split(" ").pop().toLowerCase()] || m.split(" ").pop().slice(0, -1)), "After “can” or “will”, use the plain form."],
  [/\b(?:I|you|we|they|he|she|it) (?:will|can|must|should|would|could|might) to\b/i, (m) => m.slice(0, -3), "No “to” after this verb."],
  [/\bdepend(?:s|ed|ing)? of\b/i, (m) => m.slice(0, -2) + "on", "Things depend “on” something."],
  [/\b(?:am|is|are|was|were|I['’]m) (?:very |really )?interesting in\b/i, (m) => m.replace(/interesting/i, "interested"), "You are “interested”; the thing is “interesting”."],
  [/\b(?:more|most) (?:better|worse|best|worst|bigger|biggest|smaller|smallest|taller|tallest|easier|easiest|faster|fastest|stronger|strongest|higher|highest|lower|lowest)\b/i, (m) => m.split(" ")[1], "One comparing word is enough."],
  [/\bdiscuss(?:ed|es|ing)? about\b/i, (m) => m.slice(0, -6), "You discuss something, without “about”."],
  [/\blook(?:s|ed|ing)? forward to (?:hear|see|meet|work|receive)\b/i, (m) => swapLast(m, { hear: "hearing", see: "seeing", meet: "meeting", work: "working", receive: "receiving" }[m.split(" ").pop().toLowerCase()]), "After “look forward to”, use -ing."],
  [/\byesterday,? (?:I|we|they|he|she) (?:go|goes|come|comes|see|sees|get|gets|buy|buys|take|takes|make|makes)\b/i, (m) => swapLast(m, { go: "went", goes: "went", come: "came", comes: "came", see: "saw", sees: "saw", get: "got", gets: "got", buy: "bought", buys: "bought", take: "took", takes: "took", make: "made", makes: "made" }[m.split(" ").pop().toLowerCase()]), "Yesterday is in the past."],
  [/\bsince (?:\d+|two|three|four|five|six|seven|eight|nine|ten|many|several) (?:years|months|weeks|days|hours)\b(?! ago)/i, (m) => "for" + m.slice(5), "Use “for” with a length of time."],
  [/\bif (?:I|you|we|they|he|she) would have\b/i, (m) => m.replace(/would have/i, "had"), "After “if”, use “had”."],
  [/\b(?:have|has|had) came\b/i, (m) => swapLast(m, "come"), "After “have”, use “come”."],
  [/\b(?:to|for|with|from|To|For|With|From) [A-Z]\p{L}+ and I\b(?=[.,;!?]|$)/u, (m) => swapLast(m, "me"), "After this word, use “me”."],
  [/\bwhich effect(?= (?:the|our|their|my|his|her)\b)/i, () => "which affect", "“Affect” is the verb."],
  [/\bsuggest(?:ed|s)? me to\b/i, (m) => m.replace(/ me to$/i, " that I"), "Say “suggested that I”."],
  [/\bexplain (?:me|us|him|them) (?=(?:this|that|the|how|why|what)\b)/i, (m) => m.replace(/explain /i, "explain to "), "You explain something “to” someone."],
  [/\b(?:I am|we are|they are|you are|he is|she is) used to (?:work|get|wake|drive|live)\b/i, (m) => swapLast(m, { work: "working", get: "getting", wake: "waking", drive: "driving", live: "living" }[m.split(" ").pop().toLowerCase()]), "“Used to” something takes -ing."],
  [/\ban (?=(?:university|unit|union|unique|user|usual|useful|European|one-)\b)/i, () => "a ", "This word starts with a consonant sound."],
  [/\b(?:fewer|less|more) \w+ then(?= (?:expected|usual|ever|planned)\b)/i, (m) => swapLast(m, "than"), "Comparisons use “than”."],
  [/\b(?:informations|advices|furnitures|equipments|feedbacks|softwares|homeworks)\b/i, (m) => m.slice(0, -1), "This word has no plural."],
];
