# Team Synera at the BOSS 2026 Case Competition

![Team Synera, 7th of 84 teams worldwide at the BOSS 2026 Case Competition](assets/images/social-preview.jpg)

**From €40,000 to €197,158 in six months.** Three students from Alliance Manchester Business School, The University of Manchester, ran Synera, a digital marketing agency, in the BOSS 2026 business simulation. This is the site that shows what they achieved.

### [Visit the site](https://thelucaskong.github.io/team-synera-boss-2026-case-competition/)

![Version 1.2.0](https://img.shields.io/badge/version-1.2.0-f0a91c) ![Licence: all rights reserved](https://img.shields.io/badge/licence-all%20rights%20reserved-555) ![No tracking](https://img.shields.io/badge/tracking-none-3ecf8e) ![No dependencies](https://img.shields.io/badge/dependencies-none-8fb4ff)

## The results

| Ranking | |
|---|---|
| Worldwide | 7th of 84 teams from 30 countries |
| United Kingdom | 2nd among teams from 15 UK universities |
| Its market | 1st of ten agencies |

| Business | |
|---|---|
| Cash | €40,000 at the start, €197,158 at the end, with no borrowing |
| Revenue | €677,350 from 241 clients |
| Profit before tax | €198,104, which is 29% of revenue |
| Return | €1.41 of revenue for each €1 spent |

BOSS is run by [Revas](https://www.revas.online/boss/). Each university team runs a virtual company against nine rivals, over six rounds that each stand for one month. Synera made a loss in January and February, then a profit in each of the next four months.

## The team

| | Role | Result, against nine rivals |
|---|---|---|
| [Louie Koo](https://www.linkedin.com/in/dongjaekoo/) | Chief Sales Officer and Chief HR Officer | Sales 1st of ten, HR joint 3rd |
| [Anita Chang](https://www.linkedin.com/in/anita-chang1213/) | Chief Marketing Officer | Marketing 1st of ten |
| [Lucas Kong](https://www.linkedin.com/in/thelucaskong/) | Chief Financial Officer and Chief Sustainability Officer | Finance 1st of ten |

All three voted on every decision, so the results belong to the team. Their supervisor was [William Il-kuk Kang](https://www.linkedin.com/in/william-il-kuk-kang-b06399a1/), Senior Lecturer at Alliance Manchester Business School.

**Fair play.** The students discussed, voted on and entered every decision themselves. They built both tools through vibe coding, using only what the game showed every team, the public guide and the organisers' answers. The BOSS rules place no limits on tools.

## A tour of the site

| Section | What it shows |
|---|---|
| Opening | The starting cash becomes the final cash, spelt in stars |
| Ranking | One set of stars moves from the world, to the UK, to Synera's own market |
| Impact | Revenue splits into costs and profit, at their true widths |
| Services | What Synera sold, in four groups |
| Roles | What each role delivered against nine rivals, and what happened behind the number |
| Timeline | Profit month by month, red for the losses and gold from the first profit |
| Decisions | The two tools behind the choices, each with a seven-step walkthrough |
| Team | The supervisor and the three students, each linked to the results of their role |
| Lessons | Five things the team learnt |

![The three rankings. A globe for 7th in the world, a map for 2nd in the UK and ten agencies for 1st in the market](docs/readme-images/ranking.jpg)

**The team workbook.** One shared Excel file for every decision and every number, used in all six rounds.

![The workbook walkthrough, with a highlight on the part being explained](docs/readme-images/workbook-walkthrough.jpg)

**Synera Intelligence.** The team's own planning tool. It compared whole plans before each vote in the last three rounds. Its walkthrough includes a stress test you can try.

![The Synera Intelligence walkthrough, showing the stress test](docs/readme-images/intelligence-walkthrough.jpg)

## Privacy

- **Portraits are not published as image files.** They are stored in encoded form and drawn only for people browsing the page. They cannot be saved, dragged or printed, and they blur when the page is hidden.
- **Screenshots are redacted in the files themselves.** Confidential areas are painted over and marked "Confidential", so the files here show exactly what the site shows.
- **Nothing private is described.** Other teams are not named, and the methods behind Synera Intelligence are not explained.
- **Visitors are not tracked.** There are no cookies, no analytics and no requests to other servers.

No website can stop a phone's own screenshot. These measures stop automated collection and casual copying, and the licence covers the rest.

## For maintainers

Plain HTML, CSS and JavaScript. There is no build step. Open `index.html` in a browser, or run `python3 -m http.server 8000`. GitHub Pages publishes every push to `main`.

```
├── index.html      the website, one page
├── 404.html        the page for a broken link
├── assets/         everything the website loads
│   ├── css/        the page and the walkthroughs
│   ├── js/         the page, the walkthroughs and the encoded portraits
│   ├── fonts/      Barlow, Inter and Michroma, with their licences
│   ├── icons/      the Team Synera logo
│   └── images/     tool screenshots and the share picture
├── docs/           guides, version history and the pictures in this README
└── scripts/        three small helpers in Python 3
```

| To | Read or run |
|---|---|
| Change anything | [Maintenance guide](docs/maintenance-guide.md) |
| Work with an AI assistant | [Guide for AI assistants](docs/ai-assistant-guide.md) |
| See what changed | [Changelog](docs/changelog.md) |
| Check before every release | `python3 scripts/check-before-release.py`. GitHub also runs it after every push |

Checked in Chrome at 17 screen sizes from 320 to 1920 pixels wide. An axe-core accessibility audit of the page and every walkthrough step found no violations.

## Contact and licence

For any question, or to ask about using any part of this work, please contact Lucas Kong on [LinkedIn](https://www.linkedin.com/in/thelucaskong/).

© 2026 Team Synera. All rights reserved. See [LICENSE](LICENSE). The fonts are under the SIL Open Font Licence 1.1.

This is an independent student project. It is not affiliated with or endorsed by Revas or The University of Manchester.
