// Requests as people actually type them, with the skill Tui should pick. Set A, written before the matcher.
export const SET_A = [
  ["can you make this shorter", "shorten"], ["this is way too long, cut it down", "shorten"], ["make it longer", "expand"], ["give me a tl;dr", "summarise"],
  ["sum this up in bullet points", "bullet points"], ["fix my spelling", "fix spelling"], ["is the grammar ok?", "fix grammar"], ["punctuation is a mess", "fix punctuation"],
  ["make this sound more professional", "formal tone"], ["make it more friendly", "friendly tone"], ["sounds too robotic, make it human", "humanise"], ["explain it like I'm five", "explain simply"],
  ["help me write a cover letter", "cover letter"], ["I need to apologise to a customer by email", "apology email"], ["draft a resignation letter", "resignation letter"],
  ["write a thank you note", "thank you note"], ["follow up email, they haven't replied", "follow-up email"], ["ask my boss for a raise", "pay rise request"],
  ["give me some titles", "titles"], ["write an introduction for this", "introduction"], ["how should I end this essay", "conclusion"], ["I need a thesis statement", "thesis statement"],
  ["what's the counter argument", "counterargument"], ["where is my argument weak", "find weak spots"], ["are there any contradictions", "find contradictions"],
  ["pull out all the action items", "action items"], ["list every date mentioned", "find dates"], ["who is mentioned in here", "find people"],
  ["turn this into a table", "make a table"], ["turn these notes into slides", "make slides"], ["write an abstract", "abstract"], ["product description for my candle shop", "product description"],
  ["instagram caption", "social post"], ["linkedin post about my new job", "linkedin post"], ["write a press release", "press release"], ["minutes from this meeting", "meeting minutes"],
  ["agenda for tomorrow's meeting", "meeting agenda"], ["improve my CV bullet points", "resume bullets"], ["job ad for a barista", "job advert"], ["wedding speech for my brother", "wedding speech"],
  ["translate this into French", "translate"], ["give me another word for important", "synonyms"], ["what does ubiquitous mean", "define a word"], ["is this passive voice? make it active", "active voice"],
  ["there's too much repetition", "remove repetition"], ["break up these long sentences", "split sentences"], ["make the paragraphs flow better", "improve flow"],
  ["check the facts", "fact check"], ["add sources", "find sources"], ["how hard is this to read", "readability"],
];

// Set B: written after the matcher was tuned on set A, and run untouched first.
export const SET_B = [
  ["trim this down please", "shorten"], ["flesh this out a bit", "expand"], ["polish my writing", "improve"], ["proofread this for me", "fix grammar"],
  ["put it into past tense", "change to past tense"], ["cut the waffle", "remove filler"], ["this reads like a robot wrote it", "humanise"], ["can you be more diplomatic", "polite tone"],
  ["make it convincing", "persuasive tone"], ["what are the main takeaways", "key points"], ["what do I need to do from this", "action items"], ["any risks here?", "risks"],
  ["poke holes in my essay", "find weak spots"], ["draft a reply to this", "reply"], ["invite people to my party", "invitation"], ["decline the offer nicely", "decline politely"],
  ["chase the unpaid invoice", "invoice note"], ["write my weekly update", "status update"], ["a tagline for my bakery", "slogan"], ["script for a youtube video", "video script"],
  ["speech for the funeral", "eulogy"], ["quiz me on this chapter", "quiz me"], ["make me some flash cards", "flashcards"], ["help me choose between the two", "decision help"],
  ["plan my study week", "schedule plan"],
];
