# Team Synera at the BOSS 2026 Case Competition

![Team Synera, 7th of 84 teams worldwide at the BOSS 2026 Case Competition](assets/images/social-preview.jpg)

**From 8th of 10 to 7th of 84 teams worldwide.** An interactive one-page story of how three students from Alliance Manchester Business School, The University of Manchester, came back in the BOSS 2026 business simulation, one month at a time.

![Version 1.0.0](https://img.shields.io/badge/version-1.0.0-f0a91c) ![Licence: all rights reserved](https://img.shields.io/badge/licence-all%20rights%20reserved-555) ![No tracking](https://img.shields.io/badge/tracking-none-3ecf8e) ![No dependencies](https://img.shields.io/badge/dependencies-none-8fb4ff)

| Result | |
|---|---|
| Worldwide | 7th of 84 teams from 30 countries |
| United Kingdom | 2nd among teams from 15 UK universities |
| The University of Manchester | 1st of its two selected teams |
| Market of ten agencies | 1st, final cumulative score 1.761 |

## Contents

1. [The story](#1-the-story)
2. [A tour of the site](#2-a-tour-of-the-site)
3. [Privacy and confidentiality](#3-privacy-and-confidentiality)
4. [Fair play](#4-fair-play)
5. [Run and publish](#5-run-and-publish)
6. [Files](#6-files)
7. [Maintenance and handover](#7-maintenance-and-handover)
8. [Team and contact](#8-team-and-contact)

## 1. The story

![February 8th, May 1st, June 7th worldwide](docs/readme-images/comeback.jpg)

BOSS is a business simulation run by Revas. Each university team runs a virtual company against nine rivals in the same market, over six weekly rounds that each stand for one month. Every market feeds one global ranking.

Team Synera ran a digital marketing agency. February ended in a loss, which the game scores as zero, and left Synera 8th of 10. The team rebuilt its approach, won April, May and June, and finished 1st in its market and 7th of 84 teams worldwide.

## 2. A tour of the site

The page reads top to bottom as one story. Press **Play the story** on the opening screen to watch the journey run on its own in about a minute.

**Step 1. The journey.** Each month is a scroll-driven scene. The particles form the month's place, from the grey 8th in February to the gold laurel in May and the turning globe in June.

**Step 2. Mission control.** The five-step routine the team followed every round: read, build, test, decide and check. Tap a station to see what happened there.

![Mission control, the routine the team followed every round](docs/readme-images/control-room.jpg)

**Step 3. The team workbook.** A shared Excel file used in all six rounds. It was the main decision tool in Rounds 1 to 3, and from Round 4 the single source of data, records and finance. A seven-step walkthrough plays like a product demo.

![The workbook walkthrough, with a highlight on the part being explained](docs/readme-images/workbook-walkthrough.jpg)

**Step 4. Synera Intelligence.** The team's own planning tool, built for Round 4 to compare whole plans and estimate each plan's chance of reaching the goal. Its walkthrough includes a stress test you can try.

![The Synera Intelligence walkthrough, showing the stress test](docs/readme-images/intelligence-walkthrough.jpg)

**Step 5. The result.** The final ranking scene shows all 84 teams, followed by the record cards and charts of profit, monthly score and place in the market.

![The final ranking, 84 teams in orbit](docs/readme-images/final-ranking.jpg)

**Step 6. The people and the lessons.** The supervisor and the team, the skills the competition tested, four lessons, and an epilogue.

## 3. Privacy and confidentiality

**Personal images are handled with care.** For privacy reasons, the team's photos are not published as image files.

- The portraits are stored in encoded form and shown only to visitors browsing the page.
- They cannot be saved, dragged or downloaded, and are hidden when the page is printed.
- On a computer, portraits, names and titles blur when the page loses focus. On phones they blur whenever the page is hidden.

**Screenshots of the tools are redacted in the files themselves.** Confidential areas are replaced with plain colour and marked "Confidential". Nothing is hidden by the website, so the images in this repository show exactly what the site shows. Each redaction was tested against deblurring and text recognition.

**Nothing else is shared.** Other teams are not named. The methods behind Synera Intelligence are not described. Fonts are served from this repository, and the site makes no requests to any other server. Every figure comes from the game's own screens or the organisers' final ranking.

**Limits.** No website can stop a phone's own screenshot or a photo of the screen. These measures stop automated collection and casual copying, and the licence covers the rest.

## 4. Fair play

Every decision was discussed and voted on by the three students and entered into the game by hand. The team built its own tools, the workbook and Synera Intelligence, through vibe coding. They used only what the game showed every team, the public guide and the organisers' answers. The [BOSS rules](https://www.revas.online/boss/) place no limits on the tools teams may use.

## 5. Run and publish

**Run it on your computer.** There is no build step. Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

**How it is published.** The site is served by GitHub Pages from the `main` branch. Every push to `main` updates the live site within a minute or two. If the address ever changes, update the link-preview tags so shared links still show the Team Synera card:

```bash
python3 scripts/set-site-address.py https://NEW-ADDRESS/ OWNER/REPOSITORY
```

## 6. Files

```
team-synera-boss-2026-case-competition/
├── index.html                    the website (one page)
├── 404.html                      the page shown for a broken link
├── robots.txt                    search engine settings
├── LICENSE                       all rights reserved
├── README.md                     this guide
│
├── assets/                       everything the website loads
│   ├── css/site.css              all styles
│   ├── js/site.js                all behaviour, in 14 numbered sections
│   ├── js/portraits.js           team portraits, in encoded form
│   ├── fonts/                    Barlow, Inter and Michroma, with their licences
│   ├── icons/                    the Team Synera logo for tabs and home screens
│   └── images/
│       ├── workbook/             workbook screenshots, numbered in walkthrough order
│       ├── synera-intelligence/  Synera Intelligence screenshots, in the same way
│       └── social-preview.jpg    the card shown when the link is shared
│
├── docs/                         guides for people who look after the site
│   ├── maintenance-guide.md      handover guide for the next maintainer
│   ├── ai-assistant-guide.md     the same rules, written for AI assistants
│   ├── changelog.md              version history
│   └── readme-images/            the pictures in this README
│
└── scripts/                      small helper programs (Python 3)
    ├── check-before-release.py   checks to run before every release
    ├── encode-portraits.py       rebuilds portraits.js when a portrait changes
    └── set-site-address.py       updates the address used for link previews
```

## 7. Maintenance and handover

- **People** start with [`docs/maintenance-guide.md`](docs/maintenance-guide.md). It shows where to change each kind of thing and what must never appear.
- **AI assistants** follow [`docs/ai-assistant-guide.md`](docs/ai-assistant-guide.md).
- **Before every commit**, run `python3 scripts/check-before-release.py`. It must print "All checks passed".
- **To change a portrait**, prepare a square 520 by 520 JPEG outside this repository and run `python3 scripts/encode-portraits.py /path/to/folder`. Never commit a plain portrait. Anything pushed once stays in the repository's history.
- **To release a new version**, record the change in `docs/changelog.md` and update the version in the footer of `index.html`, then commit, tag and push:

```bash
git add .
git commit -m "Release 1.0.1"
git tag -a v1.0.1 -m "Version 1.0.1"
git push --follow-tags
```

Use `1.0.1` for a fix, `1.1.0` for new content and `2.0.0` for a redesign.

**Quality.** Checked at phone, tablet and desktop sizes from 375 to 1920 pixels wide, with no script errors, broken images, dead links or sideways scrolling, and no violations in an axe-core accessibility audit.

## 8. Team and contact

- **Supervisor:** William Il-kuk Kang, Senior Lecturer, Alliance Manchester Business School. [LinkedIn](https://www.linkedin.com/in/william-il-kuk-kang-b06399a1/)
- **Louie Koo**, Chief Sales Officer and Chief HR Officer. [LinkedIn](https://www.linkedin.com/in/dongjaekoo/)
- **Anita Chang**, Chief Marketing Officer. [LinkedIn](https://www.linkedin.com/in/anita-chang1213/)
- **Lucas Kong**, Chief Financial Officer and Chief Sustainability Officer. [LinkedIn](https://www.linkedin.com/in/thelucaskong/)

**Questions and permissions:** for any question about this site or the team's work, or to ask about using any part of it, please contact Lucas Kong directly on [LinkedIn](https://www.linkedin.com/in/thelucaskong/).

BOSS is run by [Revas](https://www.revas.online/boss/). This is an independent student project, not affiliated with or endorsed by Revas or The University of Manchester.

## Licence

© 2026 Team Synera. All rights reserved. Team members: Louie Koo, Anita Chang and Lucas Kong. See [LICENSE](LICENSE). The fonts are under the SIL Open Font Licence 1.1.
