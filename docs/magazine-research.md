# Magazine design research behind the Studio layouts and effects

What was read before drawing the layouts, what was taken from it, and where the record is thin.
All 500 layouts and 200 effects are original work. No real cover, page, masthead, name or picture is copied.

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

`node tools/check-magazine.mjs` (with the site served locally) turns each page into layers (picture, large type, small type, shapes, ground) and fails if any new layout overlaps another, new or old, by more than 0.70.
It also fails on lost or unreadably small headline words, text on text, text off the page, a repeated name, or two effects that render nearly the same.
This catches structural near-copies. It cannot judge taste, so look at the contact sheets too: `--sheets=DIR`.
