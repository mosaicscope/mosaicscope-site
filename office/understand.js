// Reads what you are writing: what kind of document it is, the parts that kind usually
// has, what is still missing, the subject, and what would be worth looking up.
// It is rules, not a model, so it is instant, private and says nothing when unsure.
import { keywords, wordsOf } from "./writing.js";

// A type: name, what a reader of it expects (part: pattern), signs that give it away
// (strong signs count 2, weak ones 1), and what to search for to help with it.
const T = (name, strong, weak, parts, look) => ({ name, strong, weak, parts: Object.entries(parts), look });
export const TYPES = [
  T("cover letter", /\b(apply(ing)? for the (position|role|job)|my application for|cover letter)\b/i, /\b(dear hiring|my experience|resume|cv|interview)\b/i,
    { greeting: /\b(dear|kia ora|hello)\b/i, "the role you want": /\b(position|role|job|vacancy)\b/i, "why this employer": /\b(your (company|team|organisation|organization|mission|work)|drawn to|admire)\b/i, "proof from your experience": /\b(experience|achieved|led|built|delivered|\d+ (years|months))\b/i, "a next step": /\b(interview|hear from|discuss|meet|contact me)\b/i, "sign off": /\b(sincerely|regards|ng[aā] mihi|faithfully)\b/i }, "cover letter examples"),
  T("résumé", /\b(curriculum vitae|professional summary|work experience|employment history)\b/i, /\b(skills|education|references|achievements)\b/i,
    { "contact details": /(@|\bphone\b|\b\d{3}[ -]?\d{3,4}\b)/i, summary: /\b(summary|profile|objective)\b/i, "work experience": /\b(experience|employment)\b/i, education: /\b(education|qualification|university|school|degree)\b/i, skills: /\bskills\b/i, referees: /\b(referees?|references)\b/i }, "resume writing"),
  T("resignation letter", /\b(resign(ation)? from|i am resigning|hereby resign|notice of resignation)\b/i, /\b(last (working )?day|notice period|opportunity)\b/i,
    { "the role": /\b(position|role|as)\b/i, "your last day": /\b(last (working )?day|effective|notice)\b/i, thanks: /\b(thank|grateful|appreciate)\b/i, "a handover offer": /\b(hand ?over|transition|train)\b/i }, "resignation letter"),
  T("reference letter", /\b(letter of (reference|recommendation)|i am (pleased|happy) to recommend)\b/i, /\b(worked (with|for) me|in my team|character)\b/i,
    { "how you know them": /\b(worked|supervised|managed|taught|known)\b/i, "how long": /\b(\d+|one|two|three|four|five) (years?|months?)\b/i, "strengths with an example": /\b(for example|for instance|once|when)\b/i, "a clear recommendation": /\brecommend\b/i, "how to reach you": /(@|\bcontact\b|\bphone\b)/i }, "recommendation letter"),
  T("complaint", /\b(i am writing to complain|formal complaint|i wish to complain)\b/i, /\b(disappointed|refund|unacceptable|faulty)\b/i,
    { "what happened": /\b(bought|ordered|visited|received|booked)\b/i, "when": /\b(\d{1,2}(st|nd|rd|th)? (of )?(january|february|march|april|may|june|july|august|september|october|november|december)|on \d|last (week|month|\w+day))\b/i, "order or account number": /\b(order|invoice|account|reference|receipt)\b/i, "what you want done": /\b(refund|replace|repair|compensation|i (would like|expect|request))\b/i, "a date to reply by": /\b(within \d+|by \w+day|before the)\b/i }, "consumer rights complaint"),
  T("apology", /\b(i am writing to apologi[sz]e|please accept (my|our) apolog|we are (truly |very )?sorry (for|that))\b/i, /\b(sorry|mistake|inconvenience)\b/i,
    { "what went wrong": /\b(mistake|error|failed|delay|missed|wrong)\b/i, "owning it": /\b(we|i) (failed|did not|should|made)\b/i, "what you will do": /\b(we will|i will|have since|to make sure)\b/i, "what they get": /\b(refund|replacement|credit|offer|call)\b/i }, "how to apologise to a customer"),
  T("thank-you note", /\b(thank you (so much |very much )?for (your|the|having|coming|taking)|a note of thanks)\b/i, /\b(grateful|appreciate|kind)\b/i,
    { "what for": /\bfor\b/i, "what it meant": /\b(helped|meant|made|enjoyed|learned)\b/i, "sign off": /\b(regards|wishes|love|ng[aā] mihi|sincerely)\b/i }, "thank you letter"),
  T("invitation", /\b(you(’|'| a)re (cordially )?invited|we would (love|like) to invite|please join us)\b/i, /\b(rsvp|venue|party|celebrate)\b/i,
    { date: /\b(\d{1,2}(st|nd|rd|th)?|(mon|tues|wednes|thurs|fri|satur|sun)day)\b/i, time: /\b\d{1,2}([:.]\d\d)? ?(am|pm)\b|\bnoon\b/i, place: /\b(venue|at the|held at|address|room)\b/i, "how to reply": /\b(rsvp|let (us|me) know|reply)\b/i }, "invitation wording"),
  T("work email", /^\s*(hi|hello|dear|kia ora)\b[^\n]{0,40}[,\n]/i, /\b(let me know|attached|following up|could you|kind regards)\b/i,
    { greeting: /^\s*(hi|hello|dear|kia ora)\b/i, "the point early": /\b(i('m| am) writing|following|about|regarding|could you|can you|just)\b/i, "what you need and by when": /\b(by \w+|before|deadline|please)\b/i, "sign off": /\b(regards|thanks|cheers|ng[aā] mihi|best)\b/i }, "professional email"),
  T("meeting minutes", /\b(minutes of|meeting minutes|apologies received|matters arising)\b/i, /\b(attendees|present:|agenda|action items?|chair)\b/i,
    { "date of the meeting": /\b\d{1,2}(\/\d|(st|nd|rd|th)? (of )?\w{3,})/i, "who attended": /\b(attendees|present|apologies)\b/i, "what was decided": /\b(decided|agreed|resolved|approved)\b/i, "actions with owners": /\baction/i, "next meeting": /\bnext meeting\b/i }, "meeting minutes template"),
  T("agenda", /\b(meeting agenda|agenda for)\b/i, /\b(agenda|item \d|any other business|welcome and apologies)\b/i,
    { "date and time": /\b(\d{1,2}([:.]\d\d)? ?(am|pm)|\d{1,2}\/\d)/i, items: /(^|\n)\s*(\d+[.)]|item)/i, "time for each item": /\b\d+ ?min/i, "who leads each": /\b(lead|presenter|chair|by)\b/i }, "effective meeting agenda"),
  T("status update", /\b(status (update|report)|weekly (update|report)|progress (update|report))\b/i, /\b(this week|next week|blockers?|on track|milestone)\b/i,
    { "what was done": /\b(completed|finished|shipped|done|delivered)\b/i, "what is next": /\b(next week|next|upcoming|will)\b/i, "what is blocking": /\b(block|risk|issue|waiting)/i, "on track or not": /\b(on track|behind|ahead|delayed|at risk)\b/i }, "project status report"),
  T("project proposal", /\b(we propose|this proposal|project proposal|proposed (project|solution))\b/i, /\b(budget|timeline|deliverables|objectives|stakeholders)\b/i,
    { "the problem": /\b(problem|challenge|need|currently)\b/i, "the proposal": /\bpropos/i, "the benefit": /\b(benefit|will (save|improve|reduce|increase)|outcome)/i, cost: /(\$|\bcost|\bbudget)/i, timeline: /\b(timeline|weeks?|months?|by (january|february|march|april|may|june|july|august|september|october|november|december)|phase)\b/i, risks: /\brisk/i, "the decision you want": /\b(approv|decide|sign off|we (ask|request|recommend))/i }, "project proposal writing"),
  T("business plan", /\b(business plan|target market|go-to-market|revenue model)\b/i, /\b(competitors?|startup|customers|profit|funding)\b/i,
    { "the problem": /\b(problem|need|pain)\b/i, customers: /\b(customers?|market)\b/i, competitors: /\bcompet/i, "how it makes money": /\b(revenue|price|pricing|margin|sales)\b/i, costs: /\b(cost|expense|budget)/i, "what you need": /\b(funding|invest|loan|we need)\b/i }, "small business plan"),
  T("grant application", /\b(grant application|apply(ing)? for (a )?(grant|funding)|funding application)\b/i, /\b(funder|beneficiaries|community|outcomes)\b/i,
    { "who you are": /\b(we are|our (organisation|organization|group|trust))\b/i, "who benefits": /\b(benefit|community|participants)/i, "how much": /\$\s?\d/, "what it buys": /\b(budget|equipment|cost|spend)/i, "how you will measure it": /\b(measure|evaluat|report|indicator)/i, timeline: /\b(timeline|weeks?|months?)\b/i }, "grant writing"),
  T("press release", /\b(for immediate release|press release|media release)\b/i, /\b(announces?|media contact|today announced|spokesperson)\b/i,
    { headline: /^.{10,120}\n/, "place and date": /\b(january|february|march|april|may|june|july|august|september|october|november|december)\b/i, "a quote": /[“"][^”"]{20,}[”"]/, "about the organisation": /\babout \w/i, "media contact": /\b(contact|enquiries)\b/i }, "press release format"),
  T("essay", /\b(this essay|in this essay|thesis statement)\b/i, /\b(argue|furthermore|in conclusion|however|on the other hand)\b/i,
    { "a clear argument": /\b(this essay|i (argue|will)|argues? that)\b/i, evidence: /(\(\w[^)]*\d{4}\)|\baccording to\b|\[\d+\])/i, "another side": /\b(however|on the other hand|critics|although|in contrast)\b/i, conclusion: /\b(in conclusion|to conclude|overall|ultimately)\b/i, references: /(^|\n)\s*(references|bibliography|works cited)/i }, "essay argument"),
  T("research paper", /\b(abstract\b[\s\S]*\b(methods?|results)|we (investigate|present) (a|the)|hypothesis)\b/i, /\b(participants|significant|literature|methodology|p ?< ?0)\b/i,
    { abstract: /\babstract\b/i, "research question": /\b(research question|hypothes|we (ask|investigate|examine)|aims? to)\b/i, method: /\bmethod/i, results: /\bresults?\b/i, limitations: /\blimitation/i, references: /(^|\n)\s*(references|bibliography)/i }, "systematic review"),
  T("literature review", /\b(literature review|the literature (on|suggests)|prior (studies|research|work))\b/i, /\b(et al|scholars|findings|theme)\b/i,
    { scope: /\b(this review|scope|we review)\b/i, themes: /\b(theme|strand|approach|school)\b/i, "where studies disagree": /\b(however|in contrast|whereas|disagree)\b/i, "the gap": /\b(gap|little (is known|research)|unexplored|few studies)\b/i, citations: /(\(\w[^)]*\d{4}\)|\[\d+\]|et al)/ }, "literature review"),
  T("lab report", /\b(lab report|apparatus|independent variable|dependent variable)\b/i, /\b(experiment|method|results|measurements?|error)\b/i,
    { aim: /\b(aim|purpose|objective)\b/i, hypothesis: /\bhypothes/i, method: /\b(method|procedure)\b/i, results: /\bresults?\b/i, "sources of error": /\b(error|uncertainty|accuracy)\b/i, conclusion: /\bconclu/i }, "laboratory report"),
  T("case study", /\b(case study)\b/i, /\b(background|the client|challenge|solution|outcome)\b/i,
    { background: /\b(background|context|client|company)\b/i, "the challenge": /\b(challenge|problem)\b/i, "what was done": /\b(solution|approach|we (built|did|introduced))\b/i, "results with numbers": /\d+\s?(%|percent|hours|days|x\b)/i, "what was learned": /\b(learn|lesson|takeaway)/i }, "case study method"),
  T("policy", /\b(this policy (applies|sets)|policy statement|scope of this policy)\b/i, /\b(must|shall|compliance|breach|employees)\b/i,
    { purpose: /\bpurpose\b/i, "who it applies to": /\b(applies to|scope)\b/i, rules: /\b(must|shall)\b/i, "who is responsible": /\bresponsib/i, "what happens on breach": /\b(breach|disciplin|non-compliance)/i, "review date": /\breview(ed)? (date|annually|every|by)\b/i }, "workplace policy"),
  T("how-to guide", /\b(how to\b|step \d|follow these steps)/i, /\b(click|press|select|install|next,)/i,
    { "what you will end up with": /\b(this (guide|will)|you will|by the end)\b/i, "what you need first": /\b(before you|you('ll| will)? need|requirements?|prerequisite)/i, "numbered steps": /(^|\n)\s*(\d+[.)]|step \d)/i, "how to check it worked": /\b(you should (now )?see|check|verify|confirm)\b/i, "if it goes wrong": /\b(if .{0,30}(fail|error|wrong)|troubleshoot)/i }, "technical writing instructions"),
  T("recipe", /(^|\n)\s*ingredients\b/i, /\b(preheat|simmer|tbsp|tsp|bake|stir)\b/i,
    { "serves how many": /\b(serves?|makes|servings)\b/i, ingredients: /\bingredients\b/i, "method": /\b(method|directions|instructions|preheat|mix)\b/i, "time": /\b\d+ ?(min|minutes|hours?)\b/i, "oven temperature or heat": /(°|\bdegrees\b|\b(low|medium|high) heat\b)/i }, "recipe"),
  T("shopping list", /\b(shopping list|grocery list)\b/i, /☐|\b(milk|eggs|bread)\b/i, { items: /\n/, amounts: /\d/ }, "meal planning"),
  T("invoice", /\b(invoice (no|number|#|date)|tax invoice|amount due)\b/i, /\b(subtotal|gst|vat|payment|due date)\b/i,
    { "invoice number": /\binvoice (no|number|#)/i, date: /\b\d{1,2}[\/ -](\d|\w{3})/, "who it is to": /\b(bill to|to:|client)\b/i, "what was supplied": /\b(description|item|service|hours)\b/i, total: /\b(total|amount due)\b/i, "tax number": /\b(gst|vat|abn|nzbn)\b/i, "how to pay": /\b(bank|account|pay(ment)? (by|to|details))\b/i }, "invoice requirements"),
  T("quote", /\b(quotation|quote (for|no|number)|this quote is valid)\b/i, /\b(estimate|deposit|labour|materials)\b/i,
    { "the work": /\b(work|supply|install|service)\b/i, price: /\$\s?\d/, "what is not included": /\b(exclud|not included)/i, "how long it is valid": /\bvalid\b/i, "payment terms": /\b(deposit|payment|due)\b/i }, "quoting a job"),
  T("contract", /\b(this agreement|the parties agree|hereinafter|terms and conditions)\b/i, /\b(shall|liability|termination|governing law|clause)\b/i,
    { "who the parties are": /\b(between|parties)\b/i, "what is provided": /\b(services?|goods|deliver)/i, payment: /\b(pay|fee|price)/i, "how it ends": /\bterminat/i, liability: /\b(liab|indemn)/i, "which law applies": /\b(governing law|laws of|jurisdiction)\b/i, signatures: /\b(signed|signature)\b/i }, "contract drafting"),
  T("job advert", /\b(we are (hiring|looking for)|join our team|the successful (applicant|candidate))\b/i, /\b(salary|apply|role|benefits|hours)\b/i,
    { "what the job is": /\b(role|you will|responsib)/i, "who you want": /\b(you (have|are)|experience|skills)\b/i, pay: /(\$|\bsalary\b|\bper hour\b)/i, "where and what hours": /\b(remote|hybrid|based|full[- ]time|part[- ]time|hours)\b/i, "how to apply and by when": /\b(apply|closing date|applications close)\b/i }, "job advertisement"),
  T("product description", /\b(introducing the|add to (cart|basket)|available in (\w+ )?(sizes|colou?rs))\b/i, /\b(features|made (from|of)|warranty|perfect for)\b/i,
    { "who it is for": /\b(for|perfect)\b/i, "what it does for them": /\b(you|your)\b/i, "size or materials": /\b(cm|mm|kg|size|made (of|from)|material)\b/i, price: /\$\s?\d/, "guarantee": /\b(warranty|guarantee|return)/i }, "product description writing"),
  T("newsletter", /\b(newsletter|in this (issue|edition))\b/i, /\b(subscribers|upcoming|this month|unsubscribe)\b/i,
    { "what is inside": /\b(in this|this month)\b/i, news: /\b(announc|new|launch|welcome)/i, "dates coming up": /\b(upcoming|events?|save the date)\b/i, "what to do": /\b(sign up|register|read more|reply|visit)\b/i }, "newsletter writing"),
  T("blog post", /\b(in this (post|blog)|subscribe to (my|the) blog)\b/i, /\b(readers|i('ve| have) been|let's|you might)\b/i,
    { "an opening hook": /^[^\n]*[?!]|^\s*(ever|imagine|what if)\b/i, headings: /\n[^.\n]{3,60}\n/, "an example": /\b(for example|for instance|like when)\b/i, "a takeaway": /\b(takeaway|in short|so next time|try)\b/i, "a question for readers": /\?\s*$/m }, "blog writing"),
  T("speech", /\b(ladies and gentlemen|good (morning|evening|afternoon),? everyone|thank you for having me)\b/i, /\b(today i|i want to talk|let me|imagine)\b/i,
    { greeting: /\b(good (morning|evening|afternoon)|welcome|kia ora|ladies)\b/i, "why it matters to them": /\b(you|we)\b/i, "a story": /\b(i remember|when i|years ago|one day)\b/i, "a few points": /\b(first|second|finally)\b/i, "a closing line": /\bthank you\b[\s\S]{0,80}$/i }, "public speaking"),
  T("toast", /\b(raise (your|a) glass|to the (bride|groom|happy couple)|best man|maid of honou?r)\b/i, /\b(cheers|friend|couple|wedding)\b/i,
    { "who you are": /\bi('m| am)\b/i, "a story": /\b(when|remember|first time)\b/i, "something warm": /\b(love|happy|proud|luck)/i, "the toast itself": /\b(raise|cheers|to the)\b/i }, "wedding speech"),
  T("eulogy", /\b(eulogy|we (are|have) gathered (here )?to (remember|celebrate the life))\b/i, /\b(passed away|remember|loved|missed)\b/i,
    { "who they were": /\b(was|born|loved)\b/i, "a memory": /\b(i remember|one time|used to)\b/i, "what they leave": /\b(taught|left|legacy|carry)\b/i, farewell: /\b(goodbye|farewell|rest|miss)/i }, "writing a eulogy"),
  T("story", /\b(once upon a time|chapter (one|1|\d+))\b/i, /\b(said|she|he|suddenly|whispered)\b/i,
    { "a character": /\b(she|he|they|[A-Z][a-z]+ (said|was))\b/, "something at stake": /\b(but|if|unless|until|lose|danger)\b/i, dialogue: /[“"][^”"]+[”"]/, "a change": /\b(finally|at last|never again|changed|realised|realized)\b/i }, "story structure"),
  T("poem", /\b(a poem|stanza|sonnet)\b/i, /\b(o,|thee|thou)\b/i, { "line breaks": /\n/, images: /\b(like|as)\b/i }, "poetry"),
  T("lesson plan", /\b(lesson plan|learning (objectives?|intentions?|outcomes?))\b/i, /\b(students|activity|class|assessment|year \d)\b/i,
    { "what students will learn": /\b(objective|intention|outcome|will be able)/i, "year or level": /\b(year|grade|level) ?\d/i, materials: /\b(materials|resources|you need)\b/i, activities: /\bactivit/i, "timing": /\b\d+ ?min/i, "how you check learning": /\b(assess|exit ticket|check|quiz)/i, "support and stretch": /\b(differentiat|extension|support)/i }, "lesson planning"),
  T("itinerary", /\b(itinerary|day 1\b|flight (no|number)?\s?[A-Z]{2}\d)/i, /\b(check[- ]?in|hotel|depart|arrive|booking)\b/i,
    { dates: /\b(day \d|\d{1,2} (jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec))/i, travel: /\b(flight|train|bus|drive|ferry|depart)/i, "where you sleep": /\b(hotel|stay|accommodation|hostel|airbnb)\b/i, "booking numbers": /\b(booking|confirmation|reference)\b/i, "emergency contacts": /\b(emergency|insurance)\b/i }, "travel planning"),
  T("event plan", /\b(event (plan|schedule)|run sheet|running order)\b/i, /\b(venue|catering|guests|volunteers|set ?up)\b/i,
    { purpose: /\b(purpose|goal|aim)\b/i, "date and venue": /\b(venue|date)\b/i, budget: /(\$|\bbudget)/i, "who does what": /\b(responsible|lead|volunteer|owner)/i, "wet weather or backup": /\b(wet weather|backup|contingency|plan b)\b/i, "health and safety": /\b(safety|first aid|hazard|emergency)\b/i }, "event planning checklist"),
  T("training plan", /\b(training plan|workout (plan|schedule)|sets (x|of) reps)\b/i, /\b(reps|warm[- ]?up|rest day|squats?|run)\b/i,
    { goal: /\bgoal\b/i, "days and sessions": /\b(day|week|mon|tue|wed|thu|fri)/i, "warm up": /\bwarm/i, "rest": /\brest\b/i, "how it gets harder": /\b(increase|progress|add)\b/i }, "exercise programme design"),
  T("bug report", /\b(steps to reproduce|expected (behaviou?r|result)|bug report)\b/i, /\b(error|crash|version|browser|actual)\b/i,
    { "what you were doing": /\b(steps|when i|after)\b/i, "what you expected": /\bexpected\b/i, "what happened": /\b(actual|instead|happens?)\b/i, "version and device": /\b(version|browser|windows|mac|android|iphone)\b/i, "error message": /\b(error|exception|message)\b/i }, "writing a good bug report"),
  T("software spec", /\b(user stor(y|ies)|acceptance criteria|functional requirements?)\b/i, /\b(api|endpoint|system (shall|must)|users? can|database)\b/i,
    { "who it is for": /\b(user|as an?)\b/i, "the goal": /\b(so that|goal|problem)\b/i, "acceptance criteria": /\b(acceptance|given .*when .*then|must)\b/i, "out of scope": /\b(out of scope|not include|non-goal)/i, "errors and edge cases": /\b(error|edge case|fail|invalid)/i }, "software requirements"),
  T("review", /\b(out of (5|10)|\d(\.\d)? ?\/ ?(5|10)|i (would|wouldn't) recommend)\b/i, /\b(stars?|loved|disappointing|worth)\b/i,
    { "what you reviewed": /\b(book|film|movie|restaurant|product|hotel|game|app)\b/i, "what was good": /\b(good|great|loved|enjoyed|best)\b/i, "what was not": /\b(but|bad|poor|however|disappoint)/i, verdict: /\b(recommend|worth|overall|\/ ?(5|10))\b/i }, "review writing"),
  T("instructions for a handover", /\b(hand ?over (notes|document)|while i('m| am) away)\b/i, /\b(passwords?|contacts?|outstanding|ongoing)\b/i,
    { "what is in flight": /\b(ongoing|outstanding|open|in progress)\b/i, "who to call": /\b(contact|ask|call|email)\b/i, "where things are": /\b(folder|drive|file|link|system)\b/i, "dates that matter": /\b(by|due|deadline)\b/i }, "handover document"),
  T("assignment", /\b(assignment|student (id|number)|word count:)\b/i, /\b(course|lecturer|due date|semester)\b/i,
    { title: /^.{5,100}\n/, introduction: /\bintroduction\b|\bthis (assignment|report)\b/i, evidence: /(\(\w[^)]*\d{4}\)|\[\d+\]|according to)/i, conclusion: /\bconclu/i, references: /(^|\n)\s*(references|bibliography)/i }, "academic writing"),
  T("report", /\b(this report|executive summary|key findings)\b/i, /\b(findings|recommendations?|analysis|quarter)\b/i,
    { "a summary first": /\b(executive summary|summary|overview)\b/i, "why it was written": /\b(purpose|this report|background)\b/i, findings: /\bfinding|\bresults?\b/i, "numbers": /\d/, recommendations: /\brecommend/i, "next steps": /\bnext step|\bactions?\b/i }, "report writing"),
  T("personal statement", /\b(personal statement|i have always been (passionate|fascinated|interested))\b/i, /\b(university|course|study|passion|ambition)\b/i,
    { "why this subject": /\b(because|interest|passion|fascinat)/i, "what you have done": /\b(i (did|led|volunteered|worked|studied))\b/i, "what you learned": /\b(learn|taught me|realised|realized)/i, "where you are heading": /\b(hope|aim|plan|future|career)\b/i }, "personal statement"),
  T("to-do plan", /\b(to[- ]?do( list)?|action plan)\b/i, /☐|\b(by friday|deadline|priority)\b/i,
    { tasks: /\n/, "who": /\b(me|owner|assigned)\b/i, "by when": /\b(by|due|\d{1,2}\/\d)/i, priority: /\b(priority|urgent|first)\b/i }, "task planning"),
];

// subjects, so what gets looked up is about your field
export const SUBJECTS = Object.fromEntries(`
health|patient doctor nurse hospital symptom treatment diagnosis clinical disease medication
mental health|anxiety depression therapy wellbeing counselling stress mindfulness
fitness|workout training muscle exercise gym running strength cardio
nutrition|diet protein calorie vitamin meal nutrient fibre
cooking|recipe oven sauce flour simmer bake ingredient
education|student teacher classroom lesson curriculum school learning
science|experiment hypothesis molecule energy physics chemistry biology
environment|climate emissions carbon pollution conservation biodiversity sustainability
agriculture|farm crop soil livestock harvest dairy pasture
technology|software computer network server app digital device
programming|code function variable compiler database api bug
artificial intelligence|model neural training dataset inference prompt algorithm
cybersecurity|password encryption malware phishing breach firewall vulnerability
business|company market customer revenue strategy growth product
marketing|brand campaign audience advertising content engagement conversion
finance|investment interest loan budget profit cash asset
accounting|ledger invoice expense depreciation audit reconciliation tax
economics|inflation demand supply wage unemployment gdp trade
law|court contract statute liability plaintiff tenant legislation
government|policy council parliament election minister regulation public
history|century war empire ancient revolution colonial treaty
geography|river mountain region population coast island terrain
politics|party vote campaign leader democracy debate reform
sport|match team player season coach score tournament
music|song album chord rhythm band concert melody
art|painting gallery artist sculpture exhibition colour canvas
literature|novel poem author character narrative theme fiction
film|movie director scene actor screenplay cinema
travel|flight hotel destination tour passport itinerary booking
construction|building concrete timber site builder plumbing consent
engineering|design load voltage mechanical structural circuit tolerance
automotive|vehicle engine car brake tyre fuel battery
property|rent lease mortgage landlord house valuation
human resources|employee hiring leave performance payroll onboarding recruitment
logistics|shipping freight warehouse inventory delivery supplier
hospitality|guest restaurant booking menu service venue
family|child parent baby school home sibling
religion|church faith prayer god scripture worship
psychology|behaviour cognition memory emotion personality motivation
philosophy|ethics moral knowledge existence reason argument virtue
space|planet orbit satellite telescope galaxy rocket astronaut
marine|ocean reef fish whale tide marine coral
animals|dog cat bird species habitat veterinary wildlife
gaming|game player level console quest multiplayer
fashion|clothing fabric garment style designer textile
charity|volunteer donation fundraising community trust beneficiary
`.trim().split("\n").map((l) => { const [name, words] = l.split("|"); return [name, words.split(" ")]; }));

export function subjectsOf(text, limit = 2) {
  const seen = new Set(wordsOf(text).map((w) => w.toLowerCase().replace(/s$/, "")));
  return Object.entries(SUBJECTS).map(([name, words]) => [name, words.filter((w) => seen.has(w.replace(/s$/, ""))).length])
    .filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1]).slice(0, limit).map(([name]) => name);
}

// null unless the signs are clear
export function typeOf(text) {
  const head = text.slice(0, 6000);
  let best = null, top = 0;
  for (const type of TYPES) {
    const weak = new Set([...head.matchAll(new RegExp(type.weak, "gi"))].map((m) => m[0].toLowerCase()));
    const score = (type.strong.test(head) ? 3 : 0) + Math.min(3, weak.size);
    if (score > top) { best = type; top = score; }
  }
  return top >= 3 ? { type: best, confidence: top >= 4 ? "sure" : "likely" } : null;
}

// words that say how you are writing, not what about
const FILLER = new Set("dear hiring manager applying application attached welcome interview regards sincerely thank thanks hello please would could today yesterday tomorrow meeting minutes report invoice number lesson plan year students abstract results method".split(" "));

export function understandDocument(text) {
  const found = typeOf(text);
  const subjects = subjectsOf(text);
  const keys = keywords(text.slice(-4000), 12).filter((k) => !FILLER.has(k)).slice(0, 4);
  const present = [], missing = [];
  if (found) for (const [name, re] of found.type.parts) (re.test(text) ? present : missing).push(name);
  const queries = [];
  // guidance for this kind of writing first, then your subject
  if (found) queries.push(`${found.type.look}${subjects[0] ? " " + subjects[0] : ""}`);
  if (keys.length) queries.push(keys.join(" "));
  return { type: found?.type.name || null, confidence: found?.confidence || null, subjects, keywords: keys, present, missing, queries, words: wordsOf(text).length };
}

// the same, in plain words
export function describe(text) {
  const d = understandDocument(text);
  if (d.words < 8) return { ...d, text: "There is not enough writing here yet for me to read. Write a few sentences, or open a file." };
  const lines = [];
  lines.push(d.type ? `This ${d.confidence === "sure" ? "is" : "looks like"} ${/^[aeiou]/.test(d.type) ? "an" : "a"} ${d.type}${d.subjects.length ? `, about ${d.subjects.join(" and ")}` : ""} (${d.words} words).`
    : `I can't tell what kind of document this is yet${d.subjects.length ? `, but it is about ${d.subjects.join(" and ")}` : ""} (${d.words} words).`);
  if (d.present.length) lines.push("Already there: " + d.present.join(", ") + ".");
  if (d.missing.length) lines.push("Still to add:\n" + d.missing.map((m) => "• " + m).join("\n"));
  else if (d.type) lines.push("All the usual parts are there.");
  return { ...d, text: lines.join("\n\n") };
}
