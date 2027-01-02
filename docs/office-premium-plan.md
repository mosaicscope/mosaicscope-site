# Premium tools: research and plan

200 tools that other products charge for, rebuilt here. We copy what a tool does, never its code, wording, name or artwork.

## How a tool got on the list
1. A product that charges for it. The product column says which.
2. Left out if it is an ordinary command in Microsoft Office (t-tests, ANOVA, waterfall and funnel charts, tracing arrows, mail merge, Solver) or if this suite already had it (odds by simulation, sentence rhythm, word count goals).
3. Left out if the product gives that tool away: meeting polls (Calendly), focus time (Reclaim), gaps, notice and booking limits on their own (Calendly), printing booklets (free PDF readers), Mann-Whitney and Wilcoxon tests (XLSTAT Free).

**Evidence.** 172 tools marked "yes" were named in search results from the product's own pages, or in reviews, on 2 January 2027. The other 28 are from general knowledge of the product and were not confirmed. The vendor sites themselves could not be opened from the build machine, so nothing here was checked against a live price list. ProWritingAid lets free users run its reports on 500 words, twice a day; the unlimited version is the paid one. Some tools can also be pieced together in Excel (unpivot and fuzzy matching through Power Query, for example).

## What people say makes the paid tools better, and what we do about it
| What reviews say | What we build |
|---|---|
| Time saved is the reason to pay (think-cell, Kutools) | Options are filled in from your data, so most tools are two clicks |
| A plain sentence explaining the result is prized (XLSTAT) | Every test starts with the answer in ordinary words; the numbers come after |
| The learning curve is the top complaint (Scrivener, think-cell, ProWritingAid, Acrobat) | One screen for all 200: what it does, options, live preview, one button |
| One search box beats menus (Superhuman) | One Premium button, search in plain words, recent tools first |
| Slow with big files (think-cell) | Each app's tools load only when first used |
| Price | Free, and it runs on your device |

## The screen
Search → pick → see the result before anything changes → press the one button → Undo is offered straight away. Sheets results go to a new sheet unless the tool is about changing cells in place.

## Files
`premium-list.js` the catalogue · `premium.js` the screen · `premium-{sheet,sheet-more,write,slides,pdf,mail,cal}.js` the tools, loaded on first use · `premium-{math,text,charts,table,risk,pdf-pages,cal-time,kit}.js` and `mailrules.js` the working parts. Maths, text, PDF order, calendar and mail rules are tested in `evolve/test/office-premium.test.mjs`.

## The 200

### Sheets (100)
| Tool | What it does | Charged for by | Evidence |
|---|---|---|---|
| Merge two tables | Bring columns from another sheet into this table by matching a column. | Ablebits | yes |
| Look up on several conditions | Find a row where two or more columns all match. | Kutools for Excel | yes |
| Look up every match | List all the matches in one cell, not just the first. | Kutools for Excel | yes |
| Look up with typos | Match names even when they are spelt differently. | Kutools for Excel | yes |
| Look up across all sheets | Search every sheet for each value. | Kutools for Excel | yes |
| Find near-duplicates | Group entries that look like the same thing typed twice. | Ablebits | yes |
| Merge duplicate rows | One row for each name, with numbers added up and words joined. | Ablebits | yes |
| Compare two sheets | See every cell that is different. | Ablebits | yes |
| Compare two columns | What is in both, and what is only in one. | Kutools for Excel | yes |
| Unpivot a table | Turn a cross table into a plain list you can filter. | Ablebits | yes |
| Turn a list into a table by key | One row per name, with its values side by side. | Ablebits | yes |
| Split a table into sheets | A new sheet for each value in a column. | Kutools for Excel | yes |
| Split cells into rows | “a, b, c” in one cell becomes three rows. | Kutools for Excel | yes |
| Combine sheets into one | Stack all your sheets, matching columns by heading. | Ablebits | yes |
| Add up several sheets | Total the same table across every sheet. | Ablebits | yes |
| Reshape a range | Turn one long column into several, or the other way round. | Kutools for Excel | yes |
| Swap two ranges | Exchange two blocks of cells, with their formatting. | Ablebits | yes |
| Flip a range | Turn rows upside down or columns back to front. | Ablebits | yes |
| Insert blank rows between rows | Add a gap after every few rows. | Kutools for Excel | not confirmed |
| Delete blank rows and columns | Close the gaps in a table. | Kutools for Excel | not confirmed |
| Filter to a new sheet | Copy the rows that meet your conditions, and leave the original alone. | Kutools for Excel | yes |
| Make address cards | Turn each row into a card, ready to print as labels. | Ablebits | yes |
| Fill blank cells | Copy the value above into the gaps below it. | Ablebits | yes |
| Split names | Title, first, middle, last and suffix in their own columns. | Ablebits | yes |
| Merge cells, keep everything | Join cells into one without losing any text. | Ablebits | yes |
| Add text to cells | Put words before or after every cell. | Kutools for Excel | yes |
| Pull out numbers, emails or links | Take just the part you need from messy text. | Kutools for Excel | yes |
| Remove characters | Strip letters, digits, symbols, spaces or line breaks. | Ablebits | yes |
| Replace from a list | Many find-and-replace pairs in one go. | Ablebits | not confirmed |
| Reverse the order of text | “Smith, Jane” becomes “Jane, Smith”. | Kutools for Excel | yes |
| Make dates consistent | Every date style becomes a real date. | Kutools for Excel | yes |
| Convert units in place | Miles to kilometres, pounds to kilos, and more. | Kutools for Excel | yes |
| Do the same sum to every cell | Add, multiply, round or raise a whole range. | Kutools for Excel | not confirmed |
| Hide formula errors | Show something kinder than #DIV/0!. | Kutools for Excel | yes |
| Lock or unlock references | Switch formulas between A1 and $A$1. | Kutools for Excel | yes |
| Shade each group | A new stripe whenever the value changes. | Kutools for Excel | not confirmed |
| Add up by colour | Sum and count cells by their fill colour. | Ablebits | yes |
| Fill with random data | Numbers, dates, names, IDs or passwords. | Kutools for Excel | yes |
| Shuffle or pick a sample | Mix up rows, or choose some at random. | Ablebits | yes |
| Find what adds up to a total | Which invoices make exactly this payment? | Kutools for Excel | not confirmed |
| List of sheets | A contents page for the workbook. | Kutools for Excel | yes |
| Sort the sheet tabs | Put the tabs in alphabetical order. | Kutools for Excel | yes |
| Make a sheet for each name | Turn a list into tabs. | Kutools for Excel | yes |
| Colour inputs and formulas | Blue for typed numbers, black for formulas, green for other sheets. | Macabacus | yes |
| Check the workbook for mistakes | Errors, typed-over formulas, numbers stored as text and more. | Macabacus | yes |
| Map the formulas | See where a formula stops matching its neighbours. | Macabacus | yes |
| What moves this result most | Push each input up and down and rank the effect. | @RISK | yes |
| Stress test | What happens when the worst guesses all land together. | @RISK | yes |
| Find the pattern in past numbers | Which curve fits your data, and a guess to use in formulas. | @RISK | yes |
| What a good outcome needs | Which inputs are behind the best and worst results. | @RISK | yes |
| Find the best setting under uncertainty | Try many values for a choice and keep the best on average. | @RISK | yes |
| Control chart: one reading at a time | Is the process steady, or has something changed? | QI Macros | yes |
| Control chart: samples | Averages and ranges for small samples. | QI Macros | yes |
| Control chart: share that failed | Faults as a share of each batch. | QI Macros | yes |
| Control chart: number of faults | Counts of faults over time. | QI Macros | yes |
| Process capability | Does the work stay inside the limits? Cp, Cpk and Ppk. | QI Macros | yes |
| Measurement study (gage R&R) | How much of the variation is the measuring itself? | QI Macros | yes |
| Critical path | Dates for every task, and which ones cannot slip. | Smartsheet | yes |
| Compare with the plan | Save today’s dates, then see what has slipped. | Smartsheet | yes |
| Who has too much on | Hours per person per week, with overloads in red. | Smartsheet | yes |
| Is it a bell curve? | Tests whether the usual statistics are safe to use. | XLSTAT | yes |
| Are the spreads alike? | Brown-Forsythe test for groups. | XLSTAT | yes |
| Do the groups differ? (any shape) | Kruskal-Wallis test, for data that is not a bell curve. | XLSTAT | yes |
| Do repeated scores differ? | Friedman test, for the same people measured several times. | XLSTAT | yes |
| Which groups differ? | Every pair compared, corrected for doing many tests. | XLSTAT | yes |
| Are two categories linked? | Cross table, chi-square test and strength of the link. | XLSTAT | yes |
| Compare two rates | Is 12% really better than 10%? | XLSTAT | yes |
| Rank correlations | Spearman’s links between every pair of columns. | XLSTAT | yes |
| Predict yes or no | Logistic regression with odds and accuracy. | XLSTAT | yes |
| Boil many columns down to two | Principal components with a map of your rows. | XLSTAT | yes |
| Group similar rows | k-means clustering, and it picks how many groups. | XLSTAT | yes |
| Family tree of rows | Hierarchical clustering drawn as a tree. | XLSTAT | yes |
| How long until it happens | Kaplan-Meier survival curve. | XLSTAT | yes |
| Find the odd ones out | Grubbs’ test, repeated until nothing stands out. | XLSTAT | yes |
| How sure is this average? | A range for a mean or median, with no assumptions. | XLSTAT | not confirmed |
| How many people do I need? | Sample size for a fair test. | XLSTAT | yes |
| Do two methods agree? | Bland-Altman plot with limits of agreement. | XLSTAT | yes |
| Do two judges agree? | Cohen’s kappa. | XLSTAT | yes |
| Do the questions fit together? | Cronbach’s alpha, and which question to drop. | XLSTAT | yes |
| Is there a real trend? | Mann-Kendall test with the typical step. | XLSTAT | yes |
| How good is this test at telling? | ROC curve, area and best cut-off. | XLSTAT | yes |
| Which items matter most | ABC classes: the few that make most of the value. | XLSTAT | not confirmed |
| Score your customers | How recently, how often and how much they buy. | XLSTAT | not confirmed |
| Bought together | Market basket rules from your orders. | XLSTAT | yes |
| The right price | Van Westendorp price meter from four questions. | XLSTAT | yes |
| Best set of products | TURF: which few reach the most people. | XLSTAT | yes |
| Marimekko chart | Share and size in one picture. | think-cell | yes |
| Bar mekko | Bars whose width is a second number. | Mekko Graphics | yes |
| Column chart with growth arrow | Works out yearly growth and draws it for you. | think-cell | yes |
| Column chart with difference arrow | Shows the change between first and last. | think-cell | yes |
| Actual against plan | Green and red gaps against the plan. | Zebra BI | yes |
| Lollipop chart | Cleaner than bars when there are many. | Zebra BI | yes |
| Hills and valleys | Two lines with the gap between them filled in. | Zebra BI | yes |
| Small multiples | One small chart each, all on the same scale. | Zebra BI | yes |
| Sankey flow chart | Where things come from and where they go. | Power-user | yes |
| Gantt chart | Tasks as bars on a calendar. | think-cell | yes |
| Bullet chart | Result, target and good-to-bad bands. | Zebra BI | not confirmed |
| Slope chart | Before and after, and who moved. | Mekko Graphics | not confirmed |
| Butterfly chart | Two sides back to back. | think-cell | yes |
| Dumbbell chart | The gap between two numbers for each row. | Zebra BI | yes |

### Write (45)
| Tool | What it does | Charged for by | Evidence |
|---|---|---|---|
| Sticky sentences | Sentences clogged with small words. | ProWritingAid | yes |
| Echoes | The same word again, too close. | ProWritingAid | yes |
| Pacing | Where the writing slows down. | ProWritingAid | yes |
| Dialogue | How much is speech, and unusual speech tags. | ProWritingAid | yes |
| Five senses | Which senses your writing uses. | ProWritingAid | yes |
| Weak and vague words | Very, just, maybe, things. | ProWritingAid | yes |
| Pronouns | How much you lean on I, he, she and it. | ProWritingAid | yes |
| Linking words | Paragraphs that do not connect to the one before. | ProWritingAid | yes |
| House style | Your own list of words to avoid and what to use. | ProWritingAid | yes |
| Sound-alikes | Their, there, they’re: check each one. | ProWritingAid | yes |
| Show, don’t tell | Feelings that are named, not shown. | ProWritingAid | not confirmed |
| Sentence openings | Too many sentences that start the same way. | ProWritingAid | yes |
| Hardest paragraphs | Reading level, paragraph by paragraph. | ProWritingAid | not confirmed |
| Hyphens | “Decision-making” here, “decision making” there. | PerfectIt | yes |
| Capitals | “Government” here, “government” there. | PerfectIt | yes |
| Abbreviations | Never explained, explained twice, or used once. | PerfectIt | yes |
| British or American | Mixed spellings, and one click to settle it. | PerfectIt | yes |
| Numbers in words or figures | “Seven” here, “7” there. | PerfectIt | yes |
| List punctuation | Lists where some lines end with a full stop. | PerfectIt | yes |
| Tables and figures | Numbers missing, out of order or never mentioned. | PerfectIt | yes |
| Defined terms | Defined twice, never used, or used but never defined. | Litera | yes |
| Clause references | “See clause 9” when there is no clause 9. | Litera | yes |
| Clause numbering | Numbers that skip or repeat. | Litera | not confirmed |
| Unfinished parts | [●], TBC, empty brackets and underscores. | Litera | not confirmed |
| Corkboard | Your sections as cards. Drag to reorder the document. | Scrivener | yes |
| Outliner | Every section with its status, words and notes. | Scrivener | yes |
| Section snapshots | Save one section, compare, and go back. | Scrivener | yes |
| Name generator | Character names to try. | Scrivener | yes |
| Writing history | Words written each day. | Scrivener | yes |
| Section targets | A word goal for each section. | Scrivener | yes |
| Compile | Choose which sections go into the finished file. | Scrivener | yes |
| Split into files | A separate file for each heading or page. | Kutools for Word | yes |
| Merge documents | Add several files to the end of this one. | Kutools for Word | yes |
| Resize every picture | One width for all of them. | Kutools for Word | yes |
| Number the figures and tables | Adds or renumbers captions. | Kutools for Word | yes |
| Remove all links | Keep the words, drop the links. | Kutools for Word | yes |
| Turn lines into a checklist | A tick box in front of each line. | Kutools for Word | yes |
| Save every picture | All the pictures in one zip file. | Kutools for Word | yes |
| Replace from a list | Many find-and-replace pairs in one go. | Kutools for Word | yes |
| Remove by kind | Page breaks, empty lines, pictures, tables or colours. | Kutools for Word | yes |
| Check links and contents | Links to headings that are gone, and broken addresses. | Kutools for Word | yes |
| Save every table | Each table as a spreadsheet file. | Kutools for Word | not confirmed |
| Turn tables into text | Keep the words, drop the grid. | Kutools for Word | yes |
| Swap rows and columns | Turn the table you are in on its side. | Kutools for Word | yes |
| Barcode | A scannable Code 128 barcode. | Kutools for Word | yes |

### Slides (22)
| Tool | What it does | Charged for by | Evidence |
|---|---|---|---|
| Check the deck | Fonts, overflow, empty boxes and uneven edges. | Macabacus | yes |
| Numbers that disagree | The same thing with different figures on two slides. | Macabacus | yes |
| Agenda with section markers | Agenda slides that highlight where you are. | Efficient Elements | yes |
| Harvey ball | A circle filled to show how complete something is. | Efficient Elements | yes |
| Traffic light | Red, amber or green status. | Efficient Elements | yes |
| Timeline | Milestones placed by their real dates. | Office Timeline | yes |
| Funnel with conversion rates | Stages drawn to scale. | Beautiful.ai | not confirmed |
| Table slide | Paste a table and get a tidy slide. | Beautiful.ai | not confirmed |
| Sticker | Draft, Confidential or your own, in the corner. | Efficient Elements | yes |
| Progress bar | A thin bar that grows through the deck. | Power-user | not confirmed |
| Match sizes | Every shape the size of the selected one. | ToolsToo | not confirmed |
| Swap places | Exchange two items. | ToolsToo | not confirmed |
| Copy into a grid | Rows and columns of the selected item, evenly spaced. | ToolsToo | not confirmed |
| Same place on every slide | Line titles up across the deck. | ToolsToo | not confirmed |
| Copy to every slide | Put a logo or note on all slides. | ToolsToo | not confirmed |
| Split a text box | One box for each line. | ToolsToo | not confirmed |
| Join text boxes | All the text on the slide in one box. | ToolsToo | not confirmed |
| Brand kit | Save your colours and use them on any deck. | Canva Pro | yes |
| Swap one colour for another | Across the whole deck. | Power-user | not confirmed |
| Save for social media | This slide as a square, story, post or banner. | Canva Pro | yes |
| Remove a plain background | Makes an even backdrop see-through. | Canva Pro | yes |
| Save some slides | A new deck from the slides you choose. | Efficient Elements | yes |

### PDF tools (13)
| Tool | What it does | Charged for by | Evidence |
|---|---|---|---|
| Compare with another PDF | Every word that was added or removed. | Adobe Acrobat Pro | yes |
| Accessibility check | What a screen reader would struggle with. | Adobe Acrobat Pro | yes |
| Remove hidden content | Scripts, attachments, comments and links. | Adobe Acrobat Pro | yes |
| Bates numbers | A running number on every page, for legal files. | Adobe Acrobat Pro | yes |
| Header and footer | Your words, the date and page numbers. | Adobe Acrobat Pro | yes |
| Find and redact | Black out every email, phone number or word. | Adobe Acrobat Pro | yes |
| Add a letterhead | Put another PDF behind every page. | Adobe Acrobat Pro | yes |
| Crop margins | Trim the edges of every page. | Adobe Acrobat Pro | yes |
| Booklet | Two pages a sheet, in order for folding. | Quite Imposing Plus | yes |
| Several pages on one sheet | 2, 4, 6 or 9 to save paper. | Quite Imposing Plus | yes |
| Remove blank pages | Finds and drops empty pages. | Foxit PDF Editor | not confirmed |
| Join front and back scans | Shuffles two scans of a double-sided document. | Adobe Acrobat Pro | yes |
| Make pages the same size | A4 or Letter, without stretching. | Foxit PDF Editor | yes |

### Mail (10)
| Tool | What it does | Charged for by | Evidence |
|---|---|---|---|
| Snippets | Save a reply once and drop it in anywhere. | Superhuman | yes |
| Split inbox | People, newsletters and receipts in their own piles. | Superhuman | yes |
| Remind me | Hide a message until you need it. | Superhuman | yes |
| Send later | Get told when it is time to send a draft. | Superhuman | yes |
| Reply to many at once | One reply, written to each person by name. | Kutools for Outlook | yes |
| Send separately | One message, a private copy for each person. | Kutools for Outlook | yes |
| Always copy someone in | Rules that add a Cc for you. | Kutools for Outlook | yes |
| Remove duplicate messages | Keeps one of each. | Kutools for Outlook | yes |
| Remove repeated recipients | Each address once. | Kutools for Outlook | yes |
| Who writes most | Senders, busiest hours and unanswered mail. | Kutools for Outlook | yes |

### Calendar (10)
| Tool | What it does | Charged for by | Evidence |
|---|---|---|---|
| Fit my tasks in | Puts your to-do list into free time before each deadline. | Motion | yes |
| Will I make my deadlines? | Counts the free hours before each one. | Motion | yes |
| Add travel time | Holds time before and after a meeting. | Reclaim | yes |
| Move less important things | Clears clashes by priority. | Reclaim | yes |
| Too many meetings in a day | Finds heavy days and suggests a lighter one. | Motion | yes |
| Offer my free times | A message with times that suit you, with gaps and notice. | Superhuman | yes |
| When is everyone free? | Load each person’s calendar and see shared times. | Calendly | yes |
| Share meetings out fairly | Gives each one to the next person who is free. | Calendly | yes |
| Reminders and follow-ups | Adds notes before and after a meeting. | Calendly | yes |
| Where my time goes | Hours by kind of meeting, week by week. | Calendly | yes |

## Where the evidence came from
Search results, read as excerpts:
[XLSTAT features](https://www.xlstat.com/en/solutions/features), [Quite Imposing features](https://www.quite.com/imposing/features.htm), [Superhuman Share Availability](https://help.superhuman.com/hc/en-us/articles/38457524200595), [Motion booking limits](https://www.usemotion.com/help/time-management/booking-links/reference-booking-links/availability-and-scheduling-rules), [Motion deadline warnings](https://help.usemotion.com/product-and-feature-guides/calendar/tasks/understanding-the-resolve-issues-box), [Calendly free plan](https://calendly.com/blog/calendly-free-scheduling-features), [Foxit Resize Pages](https://resource-cms.foxit.com/index.php/foxit-pdf-editor-for-windows/resize-pages), [Efficient Elements handbook](https://www.efficient-elements.com/pdf/ee4p_handbook.pdf), [Kutools for Excel](https://www.extendoffice.com/product/kutools-for-excel.html), [Kutools features](https://www.extendoffice.com/product/kutools-for-excel/kutools-for-excel-all-features-list.html), [Kutools for Word](https://www.extendoffice.com/product/kutools-for-word.html), [Kutools for Outlook](https://extendoffice.com/product/kutools-for-outlook.html), [Ablebits](https://www.ablebits.com/excel-suite/index.php), [Ablebits docs](https://www.ablebits.com/docs/), [XLSTAT](https://www.xlstat.com/en/solutions/features), [XLSTAT Free](https://www.xlstat.com/news/introducing-the-xlstat-free-edition), [TURF](https://www.xlstat.com/en/solutions/features/turf-analysis), [@RISK](https://lumivero.com/products/risk), [Macabacus](https://macabacus.com/llm-guide), [QI Macros](https://www.qimacros.com/qi-macros/key-tools/), [Smartsheet](https://smartsheet.com/pricing), [think-cell](https://www.think-cell.com/en/product/think-cell-charts), [Zebra BI](https://help.zebrabi.com/kb/excel/overview-of-zebra-bi-for-office/), [Mekko Graphics](https://www.g2.com/products/mekko-graphics/discuss), [Power-user](https://www.brightcarbon.com/?p=9445), [Efficient Elements](https://www.g2.com/products/efficient-elements/reviews), [Office Timeline](https://g2.com/products/office-timeline/reviews), [Canva](https://www.stylefactoryproductions.com/blog/canva-pro-vs-free), [ProWritingAid](https://prowritingaid.com/features/writing-reports), [PerfectIt](https://kindlepreneur.com/perfectit/), [Litera](https://www.litera.com/blog/how-automate-flagging-review-defined-term-issues-and-definitions-contract-companion), [Scrivener](https://www.literatureandlatte.com/scrivener/features?os=Windows), [Acrobat](https://photutorial.com/acrobat-standard-vs-pro/), [Superhuman](https://superhuman.com/plans/mail), [Calendly](https://calendly.com/pricing), [Reclaim](https://reclaim.ai/pricing), [Motion](https://www.g2.com/products/motionapp/pricing).
Reviews: [think-cell](https://g2.com/products/think-cell/reviews?page=2), [Scrivener](https://www.g2.com/products/scrivener/reviews), [XLSTAT](https://www.g2.com/products/XLSTAT/reviews), [Acrobat](https://g2.com/products/adobe-acrobat/reviews?page=2), [ProWritingAid](https://www.capterra.com/p/170745/ProWritingAid/reviews/), [Superhuman on command palettes](https://blog.superhuman.com/how-to-build-a-remarkable-command-palette/).
