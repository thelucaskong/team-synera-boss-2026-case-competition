# Maintenance and handover guide

This guide is for whoever looks after the site next, including a future you. Read it once before you change anything. If an AI assistant is helping, give it [`ai-assistant-guide.md`](ai-assistant-guide.md), which sets out the same rules in a form a model can follow.

## 1. What the site is

A single static page. There is no build step, no framework, no server code, no database and no third-party request. Anything that serves files can host it.

| File | Job |
|---|---|
| `index.html` | All page text, figures and structure. Each section starts with a numbered comment. |
| `assets/css/site.css` | The look of the page, one part for each section in the same order. Opens with a guide to colours, fonts and screen sizes. |
| `assets/js/site.js` | How the page behaves, in 14 numbered sections. Opens with a list of where things are. |
| `assets/css/walkthroughs.css` and `assets/js/walkthroughs.js` | The two walkthroughs. They stand apart from the page, so they can move to another site. |
| `assets/js/portraits.js` | The four portraits, encoded. Never edit by hand. |
| `assets/images/` | Workbook and Synera Intelligence screenshots, already redacted. |
| `scripts/check-before-release.py` | Pre-release checks. Run before every commit. |
| `scripts/encode-portraits.py` | Rebuilds `portraits.js` when a portrait changes. |
| `scripts/set-site-address.py` | Adds the live address so shared links show the Team Synera card. |
| `docs/changelog.md` | Version history. |
| `404.html` | The page shown for a broken link. Self-contained. |

## 2. Everyday changes

| To change | Do this |
|---|---|
| A sentence on the page | Edit `index.html` |
| A figure | Change it everywhere it appears. Search the number across `index.html`, both scripts and `README.md`. A bar has its width beside its figure. Every figure must come from the game's own screens. |
| The two sums in the opening | `site.js` section 5, `MONEY` |
| The line under each ranking | `site.js` section 6, `PLACES`, and the first one in `index.html` |
| A glossary word | `site.js` section 2, `GLOSSARY` |
| A walkthrough step | The text is in `index.html`, in `<article class="ts">` |
| A walkthrough highlight box | `walkthroughs.js` section 7, `HOT`. Each box is `[left %, top %, width %, height %, caption]` of the screenshot. |
| A colour or font | `site.css` part 1, `:root` |
| The layout of one section | The part of `site.css` with the same name. Desktop rules come first, then smaller screens. |
| A portrait | See section 4 |
| A screenshot | See section 5 |

**House style for visible text.** Short, plain sentences in the third person ("the team", "Synera"). British English. No semicolons, no "|" and no "·". Write "of ten" for the market and "of 84" for the world.

**Colours.** Gold is Synera, by name or by star, and what it gained. In a heading, colour only the words that name Synera or give a result, with the classes `gain` and `loss`. Most text stays white, so the rest stands out. Blue grey is costs, rivals and earlier months. Red is a loss. White is for facts and things to tap. Each tool card has its own colours, purple to gold for the workbook and blue for Synera Intelligence. In the Synera Intelligence walkthrough, blue takes the place of gold.

**Effects.** Each one shows something about the result, such as the width of a river branch. If a new effect says nothing, leave it out. Every effect must show its final state when a visitor asks for reduced motion.

## 3. Before every release

1. `python3 scripts/check-before-release.py` must say "All checks passed". GitHub runs the same check after every push and shows a red cross if it fails.
2. Open `index.html` in a browser at 375, 820 and 1440 pixels wide. Scroll the whole page and open both walkthroughs. Test Safari as well as Chrome.
3. Choose the number. Use `1.0.1` for a fix, `1.1.0` for new content and `2.0.0` for a redesign.
4. Move the Unreleased notes in `docs/changelog.md` under the new number, and update the links at its foot.
5. Put the same number in the footer of `index.html` and the badge in `README.md`.
6. Look at `git status` and add files by name. Never add everything at once, and keep test pictures outside this folder.
7. Commit, merge into `main`, then publish a GitHub release with a tag such as `v1.0.1`.

## 4. Portraits and privacy

For privacy reasons, the site ships no image file of a person.

- The portraits are stored in `portraits.js` as encoded data, not as an image format.
- `site.js` section 13 decodes and draws them on a canvas only for a visitor browsing the page: after a real pointer, touch, wheel or key input, near the team section, and never in an automated browser.
- Drawn portraits cannot be exported with the usual canvas calls. A shield blocks "Save image", drag and long-press. Portraits are hidden when printed.
- On a computer, portraits, names and titles blur when a screenshot shortcut starts or the page loses focus.
- On phones and tablets, portraits blur whenever the page is hidden, so the app switcher never shows them. Phones take screenshots outside the browser and never tell the page, so no website can blur a phone screenshot.

To replace a portrait: prepare a square 520 by 520 JPEG with the faint "© TEAM SYNERA" mark, keep it in a folder outside the repository, then run `python3 scripts/encode-portraits.py /path/to/folder`. Never commit a plain portrait. Once a file is in a repository's history, it stays there even after deletion.

Honest limits: no website can stop a phone's own screenshot or a photo of the screen. Someone who reads the code can decode the portraits by hand. The measures stop automated collection and casual copying.

## 5. Screenshots: how confidential parts are hidden

- Confidential areas are replaced in the image file itself with plain colour, then labelled "Confidential". Nothing is hidden with CSS, so the file on GitHub shows exactly what the website shows.
- Each redaction was tested against deblurring and text recognition.
- To add a screenshot: redact in an image editor by painting over the area (do not blur), export a fresh JPEG with no metadata, then run `scripts/check-before-release.py`.

## 6. What must never appear

- Other teams' names, results or anything that identifies them.
- How Synera Intelligence works: no method names, settings, code, data or counts. Describe what it does and what it found, never how.
- The original plan names, team members' individual votes, or personal contact details.
- Any plain portrait file, or any image with camera or location metadata.

## 7. Hosting and security

- The site is hosted on **GitHub Pages**, from the `main` branch and the root folder, with **Enforce HTTPS** turned on under Settings, then Pages.
- A Content Security Policy at the top of `index.html` lets the page load only its own files. Keep it, and test in a browser after any change to it. If it moves to a host that can send security headers, such as Netlify or Cloudflare Pages, add one there.
- Keep the GitHub account behind two-factor authentication. A rule named "Protect main" stops anyone from deleting `main` or rewriting its history.
- Delete a branch once it is merged. Each release keeps its own tag, so nothing is lost.
- Pull requests, commit messages and release notes are public too. They follow section 6 like any page.
- The repository's social preview is `assets/images/social-preview.jpg`, set under Settings, then General.
- The site has no forms, logins, cookies or user input, so the usual web attacks (injection, cross-site scripting, data theft) have nothing to target. Keep it that way: do not add third-party scripts, analytics, embeds or fonts from other servers.

## 8. Known limits and ideas for later

- Link previews need the live address. If the site moves, run `python3 scripts/set-site-address.py NEW-ADDRESS OWNER/REPOSITORY` and commit the result.
- The page is in English only.
- If the team wants the portraits off the public site entirely, replace them with initials. The canvas code in section 13 already draws a placeholder.
