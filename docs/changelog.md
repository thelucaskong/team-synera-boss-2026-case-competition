# Changelog

All notable changes to this site are recorded here, newest first.
Versions follow [Semantic Versioning](https://semver.org/): **major** for a redesign or a new section, **minor** for new content or features, **patch** for fixes and wording.

## [Unreleased]

## [2.0.2] - 2027-01-03

### Changed
- A new portrait of Lucas in Team.

## [2.0.1] - 2027-01-02

### Changed
- The cover no longer lists the supervisor, the team and the university, because part 2 introduces them. The three results now spread across the full width.
- Each link to a LinkedIn profile shows the LinkedIn logo in place of the word. In Team it sits in the bottom right corner of each card.
- The phone picture in the README shows the new cover.
- The README opens with one link to the site, as on the other two Synera sites. The site itself did not change.

## [2.0.0] - 2027-01-01

The head of a family of three sites, with a new cover and a clearer order.

### Added
- A new cover. Three lights, for the three students, become one gold star and climb.
- A first part that explains the competition in five steps, from running a company to the global ranking.
- A LinkedIn link on each card in Team, and one card for the whole team at the end, with the same line of stars on both sides.
- Cards that open Synera Workbook and Synera Intelligence, which now have sites of their own, and a strip that links all three.
- Each part opens with a question in a speech mark, answers it in its heading and holds still for a moment. A line of stars beside the question shows how far the reader has come.
- How the 189 decisions of the first three rounds were settled, as one bar.
- The release check knows every approved picture by its fingerprint, and fails if one is new or changed.

### Changed
- Eight parts in the order of an interview. Competition, Team, Journey, Decisions, Business, Roles, Ranking and Lessons.
- Less text, and no result is explained twice. Square corners throughout.
- The supervisor comes first, on a card of his own.
- More professional wording, with no full stop at the end of a line.
- The progress line in the menu is gold, with more space above it.

### Removed
- The two walkthroughs and their screenshots, because the two tools now have sites of their own.
- The opening that spelt the cash in stars, one lesson, and the two glossary notes.

## [1.3.0] - 2026-12-30

The whole page in Traditional Chinese and Korean.

### Added
- Traditional Chinese and Korean versions of the whole page and both walkthroughs. A globe in the menu switches language and keeps your place.
- `scripts/build-languages.py` writes both pages from `index.html`. It stops if a sentence has no translation.
- With JavaScript off, the notice appears in the language of the page and all the main text can still be read.

### Changed
- The release check also confirms that both languages are complete and up to date.
- The README and guides are shorter, and describe privacy steps only as far as a maintainer needs.

### Removed
- Two helper scripts that the repository did not need.

## [1.2.1] - 2026-12-30

A safer page and a repository that checks itself.

### Added
- GitHub runs the release check after every push. The check also looks for unexpected file types and very large files.
- The page may load only its own files. A browser now blocks any other script, picture or connection.

### Changed
- "Confidential" boxes in the screenshots are flat colour. They had a soft shading left from the screen below, with nothing readable in it.

## [1.2.0] - 2026-12-30

Answers for employers, and a new share picture.

### Added
- Each role result has one line that says what happened behind the number.
- Each team card links to the results of that person's role.
- The team section says how many decisions were logged in the first three rounds, and how many were unanimous.

### Changed
- "Website positioning" reads "search ranking (SEO)", which more people know.
- The first lesson is open, so visitors see that the others open too.
- The picture shown when the link is shared matches the page, with 7th in stars.
- The README is shorter. It leads with the results and the team, then the tour, privacy and maintenance.
- The release check also looks for files that do not belong in the repository.

### Removed
- One screenshot that the site no longer used.
- Test pictures added to the main folder by mistake in 1.1.1. They showed only the public page.
- `robots.txt`, which had no effect at this address. The page's own robots tag still asks search engines not to index its images.

## [1.1.1] - 2026-12-30

Clearer colours, real buttons for the walkthroughs and the dates of the competition.

### Changed
- Seven small stars take the place of the arrow beside each walkthrough link, one for each step. They light up in order.
- Each tool has its own colour. The workbook has the purple and gold of its cover, and Synera Intelligence has blue. The walkthrough links are now filled buttons in those colours, at the same height.
- Headings colour the words that name Synera or give a result. Monthly profits are gold, and three sections have a soft light behind them in the colours of what they show.
- Tap "BOSS" in the opening to see when the competition ran and how long it lasted.

### Removed
- The note about the simulation under the impact section. The opening already says it.

### Fixed
- On narrow screens, the step dots in a walkthrough no longer overlap the step name.

## [1.1.0] - 2026-12-30

A shorter page that leads with the business results, and shows them with new effects.

### Added
- An impact section with money in, money out and return, shown as a river of stars. Its branches are as wide as costs and profit.
- What Synera did, in four groups of services.
- What each role delivered in sales, HR, marketing and finance, and how it compared with the market.
- A business timeline from January to June.

### Changed
- The page now presents Synera as a digital marketing agency in a business simulation, and leads with business results.
- The opening shows the starting cash becoming the final cash.
- Each walkthrough has one picture and a link. The page has far fewer words.
- Figures roll up, bars draw themselves and a light follows the timeline. All of it stops for visitors who ask for less motion.
- The three rankings share one picture made of stars. It moves from the world, to the UK, to the ten agencies in Synera's market, and a gold star marks Synera. Tap one, or swipe the stars. A gold line shows when the next one comes.
- Each colour has one meaning. Gold is Synera and what it gained, blue grey is costs, rivals and earlier months, red is a loss, and white is for facts and links.
- The opening spells the starting cash with one star in five, and the final cash with all of them.
- The timeline is red through the two losses and turns gold at the first profit.
- The ranking comes first, then the money, the services, the roles and the timeline.
- The light around a mouse is smaller and plain.
- Stars move away from a finger or a mouse, and a tap sends a ripple through them.
- Each month lights up as the timeline reaches it, and each rank is stamped onto its card.
- On phones the page is about a quarter of its former length, and its pictures are much lighter.
- The fonts are smaller, only pictures on screen are drawn, and a slow device draws fewer stars.
- The terms fold away in the footer. The contact line stays in view.
- Wording is shorter and more consistent. "Starting cash" and "final cash" match, abbreviations are written out, and every guide to the tools is called a walkthrough.
- The code is easier to maintain. The styles follow the order of the page with no repeated overrides, the walkthroughs have their own files, names are written in full, and the lessons sit in the page with the rest of the text.
- The README and both guides describe the new page.

### Fixed
- On a phone held sideways, the opening text keeps its size and the button stays in view.
- The Synera Intelligence walkthrough no longer says that the final ranking comes next, and gives the same chance for "No change" in both places.
- Every walkthrough step works with a screen reader, and faint notes are easier to read.

### Removed
- The loading screen. The page opens straight away.
- The rainbow film and tilt on the cards, and the moving shine on the bars.
- The scroll story, control room, final ranking animation, flip cards, charts and skills section.

## [1.0.1] - 2026-12-30

Fixes, small wording changes and a simpler opening screen.

### Added
- William Il-kuk Kang, the academic supervisor, in "Connect with the team".

### Changed
- The loading screen clears in under one second. It took almost four.
- "Live demo" on the two moving pictures is now "Preview".
- The footer shows the full version number.
- The smallest text on the page is 12 pixels.

### Removed
- The "Play the story" button and the playback behind it. "Begin the journey" is the one button on the opening screen.

### Fixed
- On phones and tablets, the menu slides to keep the current section in view.
- The first round started on 5 November, not 4 November.
- Small links are easier to tap.

## [1.0.0] - 2026-12-17

First public release.

### Added
- One-page story of Team Synera's BOSS 2026 run, from the February loss to 7th of 84 teams worldwide.
- Mission control, an interactive view of the five-step routine used every round.
- Seven-step walkthroughs of the team workbook and of Synera Intelligence, with redacted screenshots.
- Final ranking scene, results charts (profit, monthly score, place in the market), team, skills and lessons.
- "Play the story", which runs the whole journey on its own in about a minute.
- Privacy and rights notice in the footer, `robots.txt`, and an all-rights-reserved licence.
- The Team Synera logo, used for the browser tab, the home-screen icon, the header and the footer.
- A 404 page, a Team Synera link-preview card, and a notice for visitors without JavaScript.
- A fair-play note in the team section and the README.
- Lucas Kong named as the main contact for questions and permissions.
- An illustrated README, a handover guide, a guide for AI assistants, this changelog and a pre-release check (`scripts/check-before-release.py`).

### Privacy and security
- For privacy reasons, no portrait is stored as an image file.
- Confidential areas of screenshots are replaced in the image files, not hidden by the website.
- Fonts are self-hosted, so the site makes no third-party requests. No image carries embedded metadata.
- Other teams' names and results are not shown. Plan details and methods are not disclosed.

[Unreleased]: https://github.com/thelucaskong/team-synera-boss-2026-case-competition/compare/v2.0.2...HEAD
[2.0.2]: https://github.com/thelucaskong/team-synera-boss-2026-case-competition/releases/tag/v2.0.2
[2.0.1]: https://github.com/thelucaskong/team-synera-boss-2026-case-competition/releases/tag/v2.0.1
[2.0.0]: https://github.com/thelucaskong/team-synera-boss-2026-case-competition/releases/tag/v2.0.0
[1.3.0]: https://github.com/thelucaskong/team-synera-boss-2026-case-competition/releases/tag/v1.3.0
[1.2.1]: https://github.com/thelucaskong/team-synera-boss-2026-case-competition/releases/tag/v1.2.1
[1.2.0]: https://github.com/thelucaskong/team-synera-boss-2026-case-competition/releases/tag/v1.2.0
[1.1.1]: https://github.com/thelucaskong/team-synera-boss-2026-case-competition/releases/tag/v1.1.1
[1.1.0]: https://github.com/thelucaskong/team-synera-boss-2026-case-competition/releases/tag/v1.1.0
[1.0.1]: https://github.com/thelucaskong/team-synera-boss-2026-case-competition/releases/tag/v1.0.1
[1.0.0]: https://github.com/thelucaskong/team-synera-boss-2026-case-competition/releases/tag/v1.0.0
