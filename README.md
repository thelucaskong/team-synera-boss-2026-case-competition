# Team Synera at the BOSS 2026 Case Competition

![Team Synera, 7th of 84 teams worldwide at the BOSS 2026 Case Competition](assets/images/social-preview.jpg)

**From €40,000 to €197,158 in six months.** A one-page site about Synera, a digital marketing agency that three students from Alliance Manchester Business School, The University of Manchester, ran in the BOSS 2026 business simulation.

![Version 1.2.0](https://img.shields.io/badge/version-1.2.0-f0a91c) ![Licence: all rights reserved](https://img.shields.io/badge/licence-all%20rights%20reserved-555) ![No tracking](https://img.shields.io/badge/tracking-none-3ecf8e) ![No dependencies](https://img.shields.io/badge/dependencies-none-8fb4ff)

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

BOSS is a business simulation run by Revas. Each university team runs a virtual company against nine rivals in the same market, over six rounds that each stand for one month. Every market feeds one global ranking.

Synera made a loss in January and February, then a profit in each of the next four months. It finished 1st of the ten agencies in its market and 7th of 84 teams worldwide.

| Business result | |
|---|---|
| Revenue | €677,350 |
| Profit before tax | €198,104, which is 29% of revenue |
| Revenue for each €1 spent | €1.41 |
| Clients served | 241 |
| Cash | €40,000 at the start, €197,158 at the end, with no borrowing |

## 2. A tour of the site

| Section | What it shows |
|---|---|
| Opening | The starting cash becomes the final cash, spelt in stars |
| Ranking | One set of stars moves from the world, to the UK, to Synera's own market |
| Impact | Revenue flows like a river and splits into costs and profit, at their true widths |
| Services | What Synera sold, in four groups |
| Roles | What sales, HR, marketing and finance delivered, compared with nine rivals |
| Timeline | Profit month by month, red for the losses and gold from the first profit |
| Decisions | The two tools behind the choices, each with a seven-step walkthrough |
| Team and lessons | The supervisor, the team, and five things they learnt |

![The three rankings. A globe for 7th in the world, a map for 2nd in the UK and ten agencies for 1st in the market](docs/readme-images/ranking.jpg)

**The team workbook.** A shared Excel file used in all six rounds. It was the main decision tool in Rounds 1 to 3. From Round 4 it was the single source of data, records and finance.

![The workbook walkthrough, with a highlight on the part being explained](docs/readme-images/workbook-walkthrough.jpg)

**Synera Intelligence.** The team's own planning tool, built for Round 4 to compare whole plans and estimate each plan's chance of reaching the goal. Its walkthrough includes a stress test you can try.

![The Synera Intelligence walkthrough, showing the stress test](docs/readme-images/intelligence-walkthrough.jpg)

**Each colour has one meaning.** Gold is Synera and what it gained. Blue grey is costs, rivals and earlier months. Red is a loss. White is for facts and things to tap.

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
│   ├── css/site.css              the look of the page, one part for each section
│   ├── css/walkthroughs.css      the look of the two walkthroughs
│   ├── js/site.js                how the page behaves, in 14 numbered sections
│   ├── js/walkthroughs.js        the two walkthroughs and their demos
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
- **To release a new version**, follow section 3 of the maintenance guide.

**Quality.** Checked in Chrome at 17 screen sizes from 320 to 1920 pixels wide, with no script errors, broken images or sideways scrolling. An axe-core accessibility audit of the page and every walkthrough step found no violations.

## 8. Team and contact

- **Supervisor:** William Il-kuk Kang, Senior Lecturer, Alliance Manchester Business School. [LinkedIn](https://www.linkedin.com/in/william-il-kuk-kang-b06399a1/)
- **Louie Koo**, Chief Sales Officer and Chief HR Officer. [LinkedIn](https://www.linkedin.com/in/dongjaekoo/)
- **Anita Chang**, Chief Marketing Officer. [LinkedIn](https://www.linkedin.com/in/anita-chang1213/)
- **Lucas Kong**, Chief Financial Officer and Chief Sustainability Officer. [LinkedIn](https://www.linkedin.com/in/thelucaskong/)

**Questions and permissions:** for any question about this site or the team's work, or to ask about using any part of it, please contact Lucas Kong directly on [LinkedIn](https://www.linkedin.com/in/thelucaskong/).

BOSS is run by [Revas](https://www.revas.online/boss/). This is an independent student project, not affiliated with or endorsed by Revas or The University of Manchester.

## Licence

© 2026 Team Synera. All rights reserved. Team members: Louie Koo, Anita Chang and Lucas Kong. See [LICENSE](LICENSE). The fonts are under the SIL Open Font Licence 1.1.
