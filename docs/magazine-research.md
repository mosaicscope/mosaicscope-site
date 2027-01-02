# Magazine design research behind the Studio layouts and effects

What was read before drawing the layouts, what was taken from it, and where the record is thin.
All layouts and the 200 effects are original work. No real cover, page, masthead, name or picture is copied.

## What makes the celebrated ones work

| Habit | Seen in | How it shows up here |
| --- | --- | --- |
| One idea, one picture, nothing competing | Esquire under George Lois; ASME's 40 greatest covers (Lennon and Ono, Rolling Stone 1981; Ali, Esquire 1968) | "The one big idea cover" set |
| A strict grid, then one bold break | twen under Willy Fleckhaus (12 columns, hard crops, large contrasts); Domus | German and Swiss sets |
| White space as a working part | Alexey Brodovitch at Harper's Bazaar | American fashion set |
| Photomontage and picture essays across spreads | Vu (Liberman); USSR in Construction (Rodchenko, Stepanova, Lissitzky) | French and photo monthly sets |
| Imagery and type balanced, frank pictures | Nova under David Hillman | British set |
| Drawn, witty covers and serial illustration | Ananda Vikatan, Kalki | Tamil weekly set |
| Illustration instead of the usual cover photograph | Senhor (Carlos Scliar) | Brazil set |
| Flat silkscreen colour and one strong symbol | Tricontinental (Alfredo Rostgaard) | Cuba set |

The judging bodies (ASME, SPD) name image and copy quality, significance and newsstand appeal. SPD does not publish its reasons for individual Magazine of the Year awards.

## Sources

- Tamil periodicals: serendipityarts.org/writing_initiatives/tracing-the-trajectory-of-illustrations-in-tamil-periodicals; Wikipedia: Ananda Vikatan, Gopulu, Silpi, Kumudam; madrasmusings.com/?p=6415
- USSR in Construction: wikiwand.com/en/USSR_in_Construction; moma.org/collection/works/82673
- Awards: asme.media/best-cover-contest; itsnicethat.com/news/society-of-publication-designers-090516
- twen: magazeum.co/content/twen; printmag.com/daily-heller
- Nova: Wikipedia: David Hillman; eyemagazine.com/feature/article/nova
- Vu: Wikipedia: Vu (magazine); eyemagazine.com/feature/article/reputations-alexander-liberman
- South America: Wikipedia: O Cruzeiro, Senhor (magazine); next.bidoun.org/articles/revolution-by-design

## Gaps

- Layout records for Manikodi, Kalaimagal and Kumudam were not found. The Tamil little-magazine set is our own reading of that spirit.
- Little or nothing was found on LEF, Primera Plana, Artes de México, Quimantú, or on Realidade's art direction. The Andes set leans on textile geometry more than on particular magazines.
- Several traditions (Nordic, Iberian, Japanese, Polish and Czech, Italian beyond Domus, and others) rest on general design knowledge and were not researched source by source.

## How "no two alike" is checked

`node tools/check-magazine.mjs` (with the site served locally, about a minute and a half) draws every layout for real and turns it into four soft layers: picture, large type, small type and drawing. Two pages are compared after being slid a little and mirrored, so "the same but flipped" counts as the same. Covers are compared with covers, inside pages with inside pages.
A pair above 0.80 fails unless it is listed in `tools/magazine-seen.json`, which holds the pairs someone looked at side by side and judged to be two ideas.
It also fails on lost or unreadably small headline words in any topic, text on text, text off the page, a repeated name, or two effects that render nearly the same.
The measure sees where things sit, not what they mean. It cannot judge taste, so look at the contact sheets too: `--sheets=DIR`.

## Second round: pulp magazines of Australia, New Zealand and India (January 2027)

### Australia
- The 1939 embargo on American pulps left the market to Sydney publishers (Horwitz, Cleveland, Calvert, Currawong, Invincible Press and others), with Frew and Frank Johnson in comics. Covers were lurid painted scenes with heavy lettering. The restrictions ended in 1959.
- Sources: <https://www.abc.net.au/news/2015-02-07/nsw-state-library-exhibition-explores-australian-pulp-fiction/6076954>, <https://www.naa.gov.au/blog/prohibited-pulp>, Toni Johnson-Woods, *Pulp* (National Library of Australia, 2004).

### New Zealand
- Import controls from 1938 kept some comics out; Australian pulps were distributed there.
- Sources: <https://www.otago.ac.nz/library/exhibitions/pulp_fiction>, Te Ara pages on censorship and comics.
- **Gap:** no locally printed New Zealand pulps were found. The two New Zealand sets are our own reading of the shelf, not a copy of a documented house style.

### India
- Hindi: Manohar Kahaniyan (Maya Press), Maya, Satyakatha and Jasoosi Duniya: crude, striking covers with headlines previewing the stories. Sources disagree on Manohar Kahaniyan's launch year (1944 or 1957).
- Tamil: the pocket crime novels gathered in Blaft's anthology (2008), collage covers, English boast titles; Tamilvanan's detective Shankarlal. Sources: <https://en.wikipedia.org/wiki/Tamilvanan>, crimereads.com and lareviewofbooks.org articles on Blaft.
- **Gap:** nothing was found on Bengali mystery (goyenda) covers; that set is our own reading.

### United States, for comparison
- Flat saturated colour on cheap paper, large yellow or red title lettering on its own block, issue month on the cover.

### What was made from it
The 1,000 layouts in `studio/maglayouts-more.js` are original. `tools/compose-layouts.mjs` composes them from page-building rules (picture arrangements, ornaments, palettes and type drawn from the notes above) and keeps only those that pass its fit and look-alike tests. They were not drawn one by one by hand. No cover, masthead or picture was copied.

Most of them turned out to repeat one another once compared properly, and were taken out in the third round.

## Third round: repeats out, 500 couture covers in (January 2027)

- **Taken out.** Layouts with the same picture arrangement and the same reading order, only moved, mirrored, recoloured or reworded, were retired. `studio/magretired.js` lists each one against the layout that stayed, so saved magazines and themes that name a retired layout still open.
- **Put in.** `studio/magcouture-1.js` to `-5.js` hold 500 covers in 25 chapters of 20, drawn with the small kit in `studio/magcouture.js`. Each was written by hand from its own idea (a zip that opens on the picture, a hopscotch grid, a tap that pours the sea), not composed from rules, and each carries its own colours and type.
- **No source was copied.** The ideas come from the subjects themselves: tailoring, fastenings, folds, lenses, runways, beauty, jewels, shoes, hats, still life, stage, rooms, post, textiles, gardens, animals, sky, optics, movement, sculpture, time, surrealism, silence and printing. This round did no new source research.
