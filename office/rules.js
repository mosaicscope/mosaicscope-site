// The catch list: slips that only show up when you make them. Each entry is "what you typed>what you meant".
const list = (s) => s.trim().split("\n").map((l) => l.trim()).filter(Boolean).map((l) => l.split(">"));

export const MISHEARD = list(`
for all intensive purposes>for all intents and purposes
one in the same>one and the same
nip it in the butt>nip it in the bud
baited breath>bated breath
peaked my interest>piqued my interest
peeked my interest>piqued my interest
tow the line>toe the line
wet your appetite>whet your appetite
free reign>free rein
deep seeded>deep-seated
extract revenge>exact revenge
case and point>case in point
mute point>moot point
beckon call>beck and call
escape goat>scapegoat
pass mustard>pass muster
sneak peak>sneak peek
shoe-in>shoo-in
slight of hand>sleight of hand
sleight of mind>sleight of hand
wreck havoc>wreak havoc
reek havoc>wreak havoc
on accident>by accident
by in large>by and large
could care less>couldn't care less
first come, first serve>first come, first served
hunger pains>hunger pangs
damp squid>damp squib
chalk full>chock-full
chock full of it's>chock full of its
taken for granite>taken for granted
statue of limitations>statute of limitations
without further adieu>without further ado
make due with>make do with
due diligance>due diligence
piece of mind>peace of mind
hone in on>home in on
jive with>jibe with
tongue and cheek>tongue in cheek
butt naked>buck naked
doggy dog world>dog-eat-dog world
old timers' disease>Alzheimer's disease
bold-faced lie>bald-faced lie
safety deposit box>safe-deposit box
biting my time>biding my time
curve your appetite>curb your appetite
do diligence>due diligence
fall by the waste side>fall by the wayside
in lieu of the fact>in light of the fact
rod iron>wrought iron
scott free>scot-free
spit and image>spitting image
wheelbarrel>wheelbarrow
expresso>espresso
excetera>et cetera
supposably>supposedly
irregardless>regardless
anyways>anyway
alot>a lot
incase>in case
infact>in fact
atleast>at least
aswell>as well
eachother>each other
noone>no one
ofcourse>of course
inspite of>in spite of
nevermind>never mind
alright then>all right then
for all and intensive purposes>for all intents and purposes
per say>per se
vice a versa>vice versa
ad nauseum>ad nauseam
sorted after>sought after
road to hoe>row to hoe
mother load>mother lode
minus well>might as well
should of>should have
would of>would have
must of>must have
might of>might have
try and>try to
suppose to>supposed to
use to be>used to be
defiantly going>definitely going
loose weight>lose weight
loosing the>losing the
their is>there is
their are>there are
there own>their own
your welcome>you're welcome
your going>you're going
its a>it's a
it's own>its own
whose going>who's going
who's turn>whose turn
then ever>than ever
more then>more than
less then>less than
better then>better than
rather then>rather than
other then>other than
an affect on>an effect on
the affects of>the effects of
principle reason>principal reason
in principal>in principle
complimentary colours>complementary colours
stationary shop>stationery shop
breath deeply>breathe deeply
lead the way last year>led the way last year
past experience has lead>past experience has led
which lead to problems>which led to problems
phase me>faze me
pour over the>pore over the
step foot>set foot
tie me over>tide me over
worse comes to worse>worst comes to worst
`);

export const REDUNDANT = list(`
free gift>gift
past history>history
advance planning>planning
added bonus>bonus
end result>result
final outcome>outcome
future plans>plans
close proximity>proximity
basic fundamentals>fundamentals
basic essentials>essentials
completely eliminate>eliminate
collaborate together>collaborate
combine together>combine
merge together>merge
join together>join
mix together>mix
connect together>connect
gather together>gather
assemble together>assemble
return back>return
revert back>revert
reply back>reply
refer back>refer
repeat again>repeat
reiterate again>reiterate
advance forward>advance
continue on>continue
proceed forward>proceed
ascend up>ascend
descend down>descend
rise up>rise
raise up>raise
lift up>lift
fall down>fall
enter in>enter
exit out>exit
plan ahead>plan
warn in advance>warn
reserve in advance>reserve
pre-plan>plan
preplan>plan
unexpected surprise>surprise
sum total>total
exact same>same
each and every>every
first and foremost>first
one and only>only
over and done with>over
null and void>void
various different>various
many different>many
several different>several
period of time>period
point in time>moment
span of time>span
at this moment in time>now
12 noon>noon
12 midnight>midnight
a.m. in the morning>a.m.
p.m. in the evening>p.m.
ATM machine>ATM
PIN number>PIN
ISBN number>ISBN
LCD display>LCD
HIV virus>HIV
please RSVP>RSVP
true fact>fact
actual fact>fact
new innovation>innovation
new invention>invention
armed gunman>gunman
safe haven>haven
brief summary>summary
brief moment>moment
close scrutiny>scrutiny
careful scrutiny>scrutiny
difficult dilemma>dilemma
foreign imports>imports
general consensus>consensus
consensus of opinion>consensus
integral part>part
major breakthrough>breakthrough
mutual cooperation>cooperation
natural instinct>instinct
necessary prerequisite>prerequisite
old adage>adage
old proverb>proverb
personal opinion>opinion
polar opposites>opposites
present incumbent>incumbent
prior experience>experience
regular routine>routine
serious crisis>crisis
small speck>speck
sudden impulse>impulse
temporary reprieve>reprieve
tiny fragment>fragment
two equal halves>halves
ultimate goal>goal
unintended mistake>mistake
usual custom>custom
written document>document
absolutely essential>essential
absolutely necessary>necessary
completely finished>finished
completely destroyed>destroyed
totally unique>unique
very unique>unique
more unique>rarer
most unique>unique
entirely eliminate>eliminate
still remains>remains
may possibly>may
might possibly>might
could possibly>could
can possibly>can
final conclusion>conclusion
foreseeable future ahead>foreseeable future
circle around>circle
surrounded on all sides>surrounded
visible to the eye>visible
audible to the ear>audible
green in colour>green
red in colour>red
blue in colour>blue
large in size>large
small in size>small
few in number>few
round in shape>round
heavy in weight>heavy
shorter in length>shorter
hot water heater>water heater
cash money>cash
tuna fish>tuna
kneel down>kneel
nod your head>nod
shrug your shoulders>shrug
blink your eyes>blink
first introduced>introduced
originally created>created
currently being>being
currently in the process of>now
whether or not>whether
as to whether>whether
the reason is because>because
in the event that if>if
equal to one another>equal
exactly identical>identical
future forecast>forecast
past memories>memories
advance warning>warning
`);

export const CLICHES = list(`
at the end of the day>ultimately
think outside the box>think differently
low-hanging fruit>easy wins
low hanging fruit>easy wins
move the needle>make a difference
circle back>return to this
touch base>check in
going forward>from now on
moving forward>from now on
game changer>major change
game-changer>major change
paradigm shift>big change
win-win>good for both
deep dive>close look
drill down>look closer
boil the ocean>try to do everything
on the same page>in agreement
in the loop>informed
ducks in a row>everything ready
hit the ground running>start quickly
push the envelope>try new things
raise the bar>set a higher standard
take it to the next level>improve it
best of breed>best
cutting edge>newest
cutting-edge>newest
bleeding edge>newest
state of the art>modern
world class>excellent
world-class>excellent
needle in a haystack>hard to find
tip of the iceberg>a small part
in this day and age>today
since the dawn of time>for a long time
the fact of the matter is>in fact
when all is said and done>in the end
last but not least>finally
needless to say>clearly
it goes without saying>clearly
time will tell>we will see
only time will tell>we will see
crystal clear>clear
plain and simple>simply
tried and true>proven
few and far between>rare
in the nick of time>just in time
better late than never>late but welcome
avoid like the plague>avoid
beat around the bush>be indirect
back to the drawing board>start again
the ball is in your court>it is your decision
bite the bullet>accept it
break the ice>start talking
burn the midnight oil>work late
cut corners>skimp
go the extra mile>do more
hit the nail on the head>be exactly right
jump on the bandwagon>follow the trend
leave no stone unturned>check everything
par for the course>expected
a perfect storm>a bad combination
the powers that be>those in charge
read between the lines>infer
reinvent the wheel>start from nothing
run it up the flagpole>ask for views
the whole nine yards>everything
throw under the bus>blame
up in the air>undecided
wheelhouse>area of strength
bandwidth to>time to
reach out to>contact
synergies>shared benefits
leverage our>use our
actionable insights>useful findings
value add>benefit
value-add>benefit
mission critical>essential
mission-critical>essential
robust solution>strong solution
seamless experience>smooth experience
delve into>look into
a testament to>proof of
in today's fast-paced world>today
in the ever-evolving landscape>in the changing field
rich tapestry>mix
navigate the complexities>deal with the problems
unlock the potential>make use of
it is important to note that>note that
it's worth noting that>note that
in conclusion, it is clear that>clearly
play a crucial role>matter
plays a crucial role>matters
a myriad of>many
a plethora of>plenty of
`);

export const MISSPELT = list(`
accomodate>accommodate
accomodation>accommodation
acheive>achieve
acknowlege>acknowledge
acomplish>accomplish
acquaintence>acquaintance
adress>address
agressive>aggressive
apparant>apparent
appearence>appearance
arguement>argument
assasination>assassination
basicly>basically
begining>beginning
beleive>believe
belive>believe
benifit>benefit
buisness>business
calender>calendar
catagory>category
cemetary>cemetery
changable>changeable
cheif>chief
collegue>colleague
comming>coming
commitee>committee
completly>completely
concious>conscious
condemm>condemn
curiousity>curiosity
dissapear>disappear
dissapoint>disappoint
embarass>embarrass
existance>existence
experiance>experience
familar>familiar
finaly>finally
foriegn>foreign
fourty>forty
freind>friend
gaurd>guard
glamourous>glamorous
grammer>grammar
gratefull>grateful
happend>happened
harrass>harass
heighth>height
heirarchy>hierarchy
humourous>humorous
ignorence>ignorance
immediatly>immediately
independant>independent
indispensible>indispensable
intresting>interesting
jewelery>jewellery
knowlege>knowledge
liason>liaison
libary>library
lisence>licence
maintainance>maintenance
millenium>millennium
minature>miniature
mischievious>mischievous
misspel>misspell
neccessary>necessary
necesary>necessary
noticable>noticeable
occassion>occasion
occurence>occurrence
occuring>occurring
paralel>parallel
parliment>parliament
passtime>pastime
percieve>perceive
perseverence>perseverance
personel>personnel
posession>possession
prefered>preferred
privelege>privilege
probaly>probably
proffesional>professional
promiss>promise
pronounciation>pronunciation
publically>publicly
questionaire>questionnaire
reccomend>recommend
recomend>recommend
refered>referred
refering>referring
religous>religious
remeber>remember
resistence>resistance
responsability>responsibility
rythm>rhythm
seige>siege
sentance>sentence
similiar>similar
sincerly>sincerely
speach>speech
succesful>successful
successfull>successful
supercede>supersede
suprise>surprise
tendancy>tendency
therefor>therefore
threshhold>threshold
tommorow>tomorrow
tommorrow>tomorrow
tounge>tongue
truely>truly
tyrany>tyranny
underate>underrate
unfortunatly>unfortunately
unneccessary>unnecessary
useable>usable
vaccum>vacuum
vegeterian>vegetarian
vehical>vehicle
visable>visible
wether or not>whether
wierd>weird
writting>writing
writen>written
yeild>yield
alegation>allegation
amatuer>amateur
anual>annual
athiest>atheist
awfull>awful
beautifull>beautiful
becasue>because
befor>before
bouyant>buoyant
breif>brief
carefull>careful
cieling>ceiling
collectable>collectible
comparision>comparison
concensus>consensus
contraversy>controversy
decieve>deceive
definately>definitely
desparate>desperate
diffrent>different
dilema>dilemma
disasterous>disastrous
drunkeness>drunkenness
ecstacy>ecstasy
eigth>eighth
equiptment>equipment
excede>exceed
excercise>exercise
exellent>excellent
extreem>extreme
facinating>fascinating
Febuary>February
florescent>fluorescent
freind's>friend's
garantee>guarantee
goverment>government
guidence>guidance
hygene>hygiene
imaginery>imaginary
incidently>incidentally
innoculate>inoculate
intergrate>integrate
irrelevent>irrelevant
jist>gist
lenght>length
lightening fast>lightning fast
managment>management
medecine>medicine
mispell>misspell
neice>niece
nieghbour>neighbour
occured>occurred
oppurtunity>opportunity
orignal>original
paticular>particular
peice>piece
persistant>persistent
posible>possible
potatoe>potato
preceed>precede
presance>presence
proceedure>procedure
pumkin>pumpkin
recieve>receive
reciept>receipt
relevent>relevant
restarant>restaurant
sargent>sergeant
sieze>seize
sence of>sense of
seperate>separate
sucess>success
suficient>sufficient
surpise>surprise
temperture>temperature
tendon's>tendons
tradgedy>tragedy
twelth>twelfth
unfortunatley>unfortunately
untill>until
wich>which
withold>withhold
wonderfull>wonderful
`);

export const WINDY = list(`
make a decision>decide
made a decision>decided
give consideration to>consider
take into consideration>consider
is in agreement with>agrees with
conduct an investigation into>investigate
provide assistance to>help
perform an analysis of>analyse
come to the conclusion that>conclude that
has the ability to>can
have the ability to>can
is able to make use of>can use
in spite of the fact that>although
despite the fact that>although
owing to the fact that>because
with the exception of>except
in close proximity to>near
on a daily basis>daily
in the near future>soon
for the reason that>because
`);

export const PACKS = [["grammar", "Did you mean this?", MISHEARD], ["style", "This says the same thing twice.", REDUNDANT], ["style", "Overused phrase. Say it plainly.", CLICHES], ["spelling", "Misspelt.", MISSPELT], ["style", "Muddled. This is the direct way.", WINDY]];
export const CATCHES = PACKS.flatMap(([type, message, pairs]) => pairs.map(([wrong, right]) => ({ wrong, right, type, message })));
const byWrong = new Map(CATCHES.map((c) => [c.wrong.toLowerCase(), c]));
const pattern = new RegExp("(?<![\\p{L}\\p{N}])(?:" + [...byWrong.keys()].sort((a, b) => b.length - a.length).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/'/g, "['’]").replace(/ /g, " +")).join("|") + ")(?![\\p{L}\\p{N}])", "giu");
export function catches(text) {
  return [...text.matchAll(pattern)].map((m) => {
    const c = byWrong.get(m[0].toLowerCase().replace(/’/g, "'").replace(/ +/g, " "));
    return c && { at: m.index, length: m[0].length, type: c.type, message: c.message, fix: [c.right] };
  }).filter(Boolean);
}
