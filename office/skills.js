// What Acacia knows how to do. Each skill: name | ways people ask | instruction for the model | built-in operation.
// A connected model can do all of them; the built-in brain can do the ones with an operation.
const RAW = `
# Editing
shorten|shorter; cut it down; too long; trim; tighten; condense; reduce the length; fewer words|Shorten the text by about a third without losing meaning.|shorten
expand|longer; expand; flesh out; add detail; elaborate; too short; make it bigger; pad out|Expand with relevant detail and examples. Do not invent facts.|expand
improve|improve; make it better; polish; sharpen; rewrite nicely; edit this; clean up|Improve clarity and rhythm while keeping the meaning and voice.|improve
rephrase|rephrase; reword; say it differently; another way to say this; paraphrase|Say the same thing in fresh words.|improve
fix spelling|spelling; typos; misspelt words; spell check|Correct spelling only.|grammar
fix grammar|grammar; grammatical mistakes; is this correct; proofread; proof read; check my english|Correct grammar, spelling and punctuation only.|grammar
fix punctuation|punctuation; commas; apostrophes; full stops; semicolons|Correct punctuation only.|grammar
fix capitals|capital letters; capitalisation; all caps; lowercase problem|Fix capitalisation.|grammar
fix tense|tense; past tense; present tense; keep tense consistent|Make the tense consistent.|
change to past tense|rewrite in past tense; put into the past|Rewrite in the past tense.|
change to present tense|rewrite in present tense; make it present|Rewrite in the present tense.|
change to first person|first person; write as I; from my point of view|Rewrite in the first person.|
change to third person|third person; he she they perspective|Rewrite in the third person.|
change to second person|second person; address the reader as you; talk to the reader|Rewrite addressing the reader as "you".|
active voice|active voice; passive voice; remove passive; who did it|Rewrite passive sentences in the active voice.|
remove repetition|repetition; repeating myself; same word again; redundant; said twice|Remove repeated ideas and words.|improve
remove filler|filler words; waffle; fluff; unnecessary words; rambling|Cut filler and hedging.|shorten
remove jargon|jargon; buzzwords; corporate speak; business speak|Replace jargon with everyday words.|humanize
remove cliches|cliches; overused phrases; stale phrases|Replace clichés with plain, specific wording.|humanize
split sentences|long sentences; break up sentences; run on; split them|Split long sentences into shorter ones.|
join sentences|choppy; combine sentences; too many short sentences; join them|Combine choppy sentences.|
split paragraphs|break into paragraphs; wall of text; paragraph breaks|Divide into well-shaped paragraphs.|
improve flow|flow; transitions; reads awkwardly; connect the ideas; smoother; choppy paragraphs flow|Improve flow with natural transitions.|
reorder for logic|reorder; better order; restructure; organise this; reorganise|Reorder into the most logical sequence.|
add headings|add headings; subheadings; section titles; break into sections|Add short, useful headings.|
bullet points|bullet points; bulleted list; make a list; dot points|Turn into concise bullet points.|summarize
numbered steps|numbered list; step by step; steps; instructions format|Turn into numbered steps.|
list to prose|turn bullets into paragraphs; write as prose; full sentences from notes|Turn the list or notes into flowing prose.|
stronger verbs|stronger verbs; weak verbs; more vivid; punchier|Use stronger, more precise verbs.|
more specific|too vague; more specific; concrete; be precise|Replace vague claims with specific ones; mark where a detail is needed.|
less hedging|hedging; sound confident; more confident; stop saying maybe|Remove hedging and state points confidently.|
more cautious|hedge; less certain; don't overclaim; careful wording|Soften claims that go beyond the evidence.|
inclusive language|inclusive; gender neutral; biased wording; offensive|Use inclusive, neutral wording.|
british spelling|british spelling; uk english; australian spelling; nz spelling|Convert to British spelling.|
american spelling|american spelling; us english|Convert to American spelling.|
# Tone
formal tone|formal; professional; business like; serious tone; more polished for work|Rewrite in a formal, professional tone.|formal
casual tone|casual; relaxed; informal; chill; less stiff|Rewrite in a relaxed tone.|casual
friendly tone|friendly; warm; kind; welcoming; nicer|Rewrite warmly.|casual
humanise|human; natural; robotic; sounds like a robot; sounds like ai; sound like me|Rewrite so it sounds like a person, with varied rhythm.|humanize
confident tone|assertive; bold; authoritative|Rewrite assertively.|
polite tone|polite; courteous; not rude; softer; diplomatic; tactful|Rewrite politely and tactfully.|
firm tone|firm; stern; serious warning; not pushy but clear|Rewrite firmly without being rude.|
persuasive tone|persuasive; convincing; sell this; win them over|Make it persuasive with reasons and a clear ask.|
empathetic tone|empathetic; compassionate; sensitive; understanding|Rewrite with empathy.|
enthusiastic tone|enthusiastic; excited; upbeat; energetic|Rewrite with energy.|
neutral tone|neutral; objective; unbiased; factual tone|Make it neutral and factual.|
academic tone|academic; scholarly; for university; research style|Rewrite in an academic register.|formal
journalistic tone|news style; journalistic; like a newspaper|Rewrite as a news report: most important first.|
storytelling tone|as a story; narrative; storytelling|Retell as a short narrative.|
humorous tone|funny; humorous; witty; make me laugh|Add light, tasteful humour.|
inspiring tone|inspiring; motivational; uplifting|Make it inspiring.|
explain simply|simple; plain english; like i'm five; eli5; easier to understand; dumb it down; for a child|Explain in very plain words with one example.|
for experts|for experts; technical audience; more technical|Rewrite for specialists.|
for executives|for executives; for leadership; busy boss; board audience|Lead with the decision and numbers, very brief.|
for customers|for customers; client facing|Rewrite for customers: clear, helpful, no internal jargon.|
for children|kid friendly; for kids; for school children|Rewrite for children.|
# Understanding
summarise|summarise; summary; tldr; sum up; give me the gist; the short version|Summarise the main points.|summarize
one line summary|one sentence; one line summary; in a sentence|Summarise in one sentence.|summarize
explain this|explain this; what is this about; what does this mean; help me understand; read this|Explain the document: purpose, main points, actions, dates, figures, gaps.|explain
action items|action items; to do; tasks; what do I need to do; next steps|List every action with owner and date where given.|explain
find dates|dates; deadlines; when is; timeline of dates|List every date and what happens then.|explain
find figures|numbers; figures; money amounts; statistics mentioned; costs|List every figure and what it measures.|explain
find people|who is mentioned; names; people; who is involved|List the people and organisations and their roles.|explain
find questions|open questions; unanswered; what is still unknown|List the open questions.|explain
key points|key points; main ideas; takeaways; highlights|List the key takeaways.|summarize
timeline|timeline; order of events; chronology|Set out the events in time order.|
glossary|glossary; define the terms; terminology|Make a glossary of the technical terms.|
decisions made|decisions; what was decided; agreed|List the decisions made.|
risks|risks; what could go wrong; downsides; concerns|List the risks and how to reduce each.|
assumptions|assumptions; what am i assuming; taken for granted|List the unstated assumptions.|
find weak spots|weak; weaknesses; holes in my argument; where is it weak; poke holes|Find the weakest points and how to fix them.|critique
find contradictions|contradictions; inconsistent; conflicting statements; does it contradict|Find statements that contradict each other.|
missing information|what is missing; gaps; left out; forgot|Say what a reader would still need to know.|critique
feedback|feedback; critique; review this; what do you think; rate this; is it any good|Give honest, specific feedback on structure, argument and clarity.|critique
readability|readability; hard to read; reading level; grade level; how difficult|Report reading level and what makes it hard.|critique
audience check|who is this for; will my audience get it; right for the reader|Say which reader this suits and what would confuse them.|
tone check|how does this sound; what tone; will this offend; sound rude|Describe the tone and flag anything that may land badly.|
likely questions|what questions will they ask; anticipate questions; objections they will raise|List questions a reader will ask, with suggested answers.|
compare|compare; difference between; pros and cons; versus|Compare the options in a short table with a recommendation.|
pros and cons|pros and cons; advantages and disadvantages; for and against|List pros and cons fairly.|
# Essays and study
thesis statement|thesis; thesis statement; main argument sentence|Write a clear, arguable thesis statement.|
introduction|introduction; intro; opening paragraph; how to start; hook|Write an introduction with a hook, context and the point.|
conclusion|conclusion; ending; how to end; closing paragraph; wrap up|Write a conclusion that answers the question and does not add new claims.|
topic sentences|topic sentences; first sentence of each paragraph|Give each paragraph a clear topic sentence.|
counterargument|counter argument; counterargument; other side; rebuttal; devil's advocate|Give the strongest counterargument and a reply.|
evidence needed|needs evidence; support my claims; citation needed; back it up|Mark claims that need evidence and suggest what kind.|factcheck
essay plan|essay plan; plan my essay; structure an essay|Plan an essay: thesis, sections, evidence.|outline
outline|outline; plan; structure; skeleton|Write an outline with headings and sub-points.|outline
brainstorm|brainstorm; ideas; give me ideas; what could i write about; stuck|Offer a varied list of ideas.|
research questions|research question; what should i investigate|Suggest focused research questions.|
literature summary|literature review; summarise the research; what do studies say|Summarise what the sources say, citing them.|answer
study notes|study notes; revision notes; notes for exam|Turn into revision notes.|summarize
flashcards|flashcards; flash cards; quiz cards|Make question and answer flashcards.|
quiz me|quiz; test me; practice questions|Write practice questions with answers at the end.|
abstract|abstract; paper summary at the top|Write an academic abstract under 250 words.|summarize
methodology|methodology; methods section; how the study was done|Draft a methods section from the details given.|
discussion|discussion section; interpret results|Draft a discussion of the results.|
lab report|lab report; experiment write up|Structure as a lab report.|
book report|book report; book review|Write a book report.|
# Email and messages
email draft|write an email; draft email; compose a message|Draft a clear email with a subject line.|
reply|reply; respond to this; answer this message; write back|Draft a reply that answers every point.|
apology email|apologise; apology; say sorry; complaint response|Write a sincere apology: what happened, ownership, fix.|
follow-up email|follow up; chase; haven't replied; reminder email; nudge them|Write a short, polite follow-up.|
thank you note|thank you; thanks note; gratitude; appreciate|Write a warm, specific thank you.|
complaint letter|complain; complaint letter; unhappy with service; refund request|Write a firm, factual complaint with what you want.|
request email|ask for; request; favour; can you ask them|Make a clear, polite request with a deadline.|
decline politely|decline; say no; turn down; refuse nicely|Decline kindly and clearly.|
accept offer|accept; say yes to the offer; acceptance email|Write an acceptance.|
meeting request|schedule a meeting; meeting request; invite to meet; set up a call|Ask for a meeting with purpose and times.|
introduction email|introduce myself; introduction email; introducing two people|Write an introduction email.|
out of office|out of office; auto reply; away message|Write an out of office reply.|
pay rise request|raise; pay rise; salary increase; ask for more money|Make the case for a pay rise with evidence.|
resignation letter|resign; resignation; quit my job; notice letter|Write a graceful resignation letter.|
reference letter|reference letter; recommendation letter; recommend someone|Write a recommendation letter.|
invitation|invitation; invite; rsvp|Write an invitation with the who, what, when and where.|
condolence message|condolence; sympathy; someone passed away; bereavement|Write a gentle condolence message.|
congratulations|congratulate; congratulations; well done message|Write congratulations.|
text message|text message; short message; sms; whatsapp|Write a brief message.|
# Work
cover letter|cover letter; application letter; applying for a job|Write a cover letter matched to the role.|
resume bullets|cv; resume; cv bullet points; work experience bullets; achievements|Rewrite as achievement bullets with numbers where known.|
personal statement|personal statement; about me; bio for application|Write a personal statement.|
short bio|bio; about the author; profile blurb|Write a short biography.|
job advert|job ad; job description; hiring post; vacancy|Write a job advert: role, needs, offer, how to apply.|
interview answers|interview; interview questions; star method|Draft interview answers in situation, task, action, result form.|
meeting agenda|agenda; plan the meeting; meeting topics|Write a timed agenda.|
meeting minutes|minutes; meeting notes; record of meeting|Write minutes: attendees, decisions, actions.|
status update|status update; progress report; weekly update; standup|Write a status update: done, next, blocked.|
project proposal|proposal; pitch a project; business case|Write a proposal: problem, plan, cost, benefit.|
project plan|project plan; milestones; roadmap|Set out milestones, owners and dates.|
business plan|business plan; startup plan|Draft a business plan.|
executive summary|executive summary; summary for management|Write an executive summary.|summarize
report|report; write up findings; formal report|Structure as a report with findings and recommendations.|
recommendations|recommendations; what should we do; advise|Give prioritised recommendations.|
policy|policy; guidelines; rules document|Write a clear policy.|
procedure|procedure; sop; how to guide; instructions manual|Write a step by step procedure.|
contract plain english|contract; legal wording; terms; plain version of agreement|Explain the terms in plain English and flag anything to ask a lawyer.|explain
invoice note|invoice; payment reminder; overdue payment|Write a polite payment note.|
performance review|performance review; appraisal; self assessment|Draft a balanced review.|
swot|swot; strengths weaknesses opportunities threats|Do a SWOT analysis.|
okrs|okr; objectives and key results; goals|Write objectives with measurable results.|
press release|press release; media release; announcement to press|Write a press release.|
announcement|announcement; tell the team; company news|Write an announcement.|
faq|faq; frequently asked questions; questions and answers page|Write a FAQ.|
grant application|grant; funding application|Draft a grant application section.|
# Marketing and web
product description|product description; describe my product; shop listing|Write a product description: benefit, detail, call to action.|
ad copy|ad; advert copy; advertising|Write short ad copy options.|
slogan|slogan; tagline; catchphrase|Offer slogan options.|
social post|instagram; facebook post; social media; caption; tweet; post about|Write a social post.|
linkedin post|linkedin; professional post|Write a LinkedIn post.|
thread|thread; twitter thread|Write a thread.|
hashtags|hashtags; tags for this|Suggest hashtags.|
blog post|blog; article; write about|Write a blog post with headings.|
newsletter|newsletter; email campaign|Write a newsletter.|
landing page|landing page; website copy; homepage text|Write landing page copy.|
seo title and description|seo; meta description; search engine title|Write an SEO title and description.|
call to action|call to action; cta; button text|Offer call to action options.|
video script|video script; youtube script; tiktok script|Write a video script with timings.|
podcast outline|podcast; episode outline|Outline a podcast episode.|
# Speech and creative
speech|speech; talk; address; toast|Write a speech that sounds spoken.|
wedding speech|wedding speech; best man; maid of honour|Write a warm wedding speech.|
eulogy|eulogy; funeral speech|Write a gentle eulogy.|
presentation script|presentation script; what to say on each slide; speaker notes|Write speaker notes per slide.|
elevator pitch|elevator pitch; thirty second pitch; pitch myself|Write a 30 second pitch.|
story|short story; fiction; write a story|Write a short story.|
character|character; describe a person in my story|Develop a character.|
dialogue|dialogue; conversation between; script lines|Write natural dialogue.|
poem|poem; poetry; rhyme; verse|Write a poem.|
song lyrics|lyrics; song|Write original lyrics.|
scene description|describe the scene; setting; imagery|Write a vivid description.|
plot ideas|plot; storyline; what happens next in my story|Suggest plot directions.|
# Build and tools
titles|title; headline; name for this; heading ideas; titles|Offer title options.|titles
continue writing|continue; keep going; what comes next; finish my sentence; next paragraph|Continue in the same voice.|continue
make slides|slides; presentation; powerpoint; slide deck|Make a slide deck.|slides
make a table|table; put into columns; spreadsheet of this|Arrange as a table.|table
spreadsheet formula|formula; calculate in the sheet; sum column; average of|Write a spreadsheet formula.|formula
translate|translate; in french; in spanish; in maori; in german; in chinese; in japanese; into another language|Translate accurately, keeping tone.|
synonyms|synonym; another word for; similar word; alternative word|Offer synonyms with shades of meaning.|
define a word|define; definition; what does ubiquitous mean; what does the word mean; meaning of|Define the word with an example.|
pronunciation|pronounce; how do you say|Explain how to pronounce it.|
acronym|acronym; abbreviation; stands for|Explain or create the acronym.|
fact check|fact check; is this true; verify; accurate; check the facts|Check each claim against the research notes.|factcheck
find sources|sources; references; citations; studies about; research on|Find and list sources.|factcheck
answer question|question; answer; tell me; who; what; when; where; why; how much|Answer accurately from the notes and say how sure you are.|answer
calculate|calculate; work out; maths; percentage of; total of these|Work it out step by step.|
unit convert|convert units; in kilometres; in pounds; fahrenheit|Convert the units.|
# Everyday
shorten for a form|word limit; character limit; fit in 100 words; under the limit|Cut to fit the limit the user gives.|shorten
headline rewrite|better headline; punchier title; rewrite the title|Rewrite the title to be clear and specific.|titles
opening line|first line; opening sentence; how do i begin|Offer opening sentences.|
sign off|sign off; email ending; closing line; regards|Suggest a suitable sign off.|
subject line|subject line; email subject|Write short subject lines.|titles
simplify numbers|round the numbers; make figures readable|Present the figures simply and accurately.|
add examples|give an example; examples; illustrate this|Add concrete examples.|
analogy|analogy; metaphor; compare it to something|Explain with an analogy.|
definition paragraph|define this concept; explain the term in a paragraph|Define the concept clearly.|
cause and effect|cause and effect; why did this happen; consequences|Set out causes and effects.|
problem and solution|problem and solution; how to solve this|State the problem, causes and solutions.|
decision help|help me decide; which should i choose; which option|Weigh the options against the user's goals and recommend one.|
checklist|checklist; things to check|Turn into a checklist.|
schedule plan|schedule; timetable; study plan; plan my week|Make a realistic schedule.|
budget plan|budget; spending plan|Set out a budget table.|table
travel plan|itinerary; travel plan; trip|Make an itinerary.|
recipe format|recipe; ingredients and method|Format as a recipe.|
lesson plan|lesson plan; teach this; class activity|Write a lesson plan.|
survey questions|survey; questionnaire; feedback form questions|Write unbiased survey questions.|
role play|practise a conversation; rehearse; pretend you are|Play the other side so the user can practise.|
`;

export const SKILLS = RAW.trim().split("\n").reduce((out, line) => {
  if (line.startsWith("# ")) { out.category = line.slice(2); return out; }
  const [name, asks, instruction, op] = line.split("|");
  out.list.push({ name, category: out.category, asks: [name, ...asks.split(";").map((a) => a.trim())], instruction, op: op || null });
  return out;
}, { list: [], category: "" }).list;

const SKIP = new Set("a an the this that these those it its my me i you your of to for in on with and or is are be can could would should will please some any all more make get give want need help just so do does did about from into here there them they their our we us am im".split(" "));
const stem = (w) => w.replace(/['’]/g, "").replace(/isation\b/, "ization").replace(/is(e|es|ed|ing)$/, "iz$1").replace(/ies$/, "y").replace(/(ing|ed|es|s)$/, (m, _, i) => (i > 2 ? "" : m)).replace(/(.)\1$/, "$1").replace(/e$/, "");
const words = (t) => (t.toLowerCase().replace(/tl;dr/g, "tldr").match(/[\p{L}\p{N}'’]+/gu) || []).filter((w) => !SKIP.has(w)).map(stem);

const phrases = SKILLS.flatMap((skill) => skill.asks.map((ask) => ({ skill, words: words(ask), raw: ask.toLowerCase() }))).filter((p) => p.words.length);
const seen = {};
for (const p of phrases) for (const w of new Set(p.words)) (seen[w] ||= new Set()).add(p.skill.name);
// a word used by few skills says more about which one is meant
const weight = (w) => Math.log(1 + SKILLS.length / (seen[w]?.size || SKILLS.length));

// The skills a request most likely means, best first.
export function route(request, limit = 3) {
  const q = words(request), have = new Set(q), text = " " + request.toLowerCase() + " ";
  const best = new Map();
  for (const p of phrases) {
    let hit = 0, all = 0;
    for (const w of p.words) { all += weight(w); if (have.has(w)) hit += weight(w); }
    if (!hit) continue;
    const cover = hit / all;
    const score = hit * cover * cover + (text.includes(p.raw.length > 3 ? p.raw : " " + p.raw + " ") ? 1 + p.words.length : 0);
    const was = best.get(p.skill) || { score: 0, extra: 0 };
    best.set(p.skill, score > was.score ? { score, extra: was.extra + was.score * 0.15 } : { score: was.score, extra: was.extra + score * 0.15 });
  }
  return [...best].map(([skill, s]) => ({ skill, score: s.score + s.extra })).filter((x) => x.score >= 1.2).sort((a, b) => b.score - a.score).slice(0, limit);
}
export const skillNamed = (name) => SKILLS.find((s) => s.name === name);
