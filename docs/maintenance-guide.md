# Maintenance and handover guide

This guide is for whoever looks after the site next, including a future you. Read it once before you change anything. If an AI assistant is helping, give it [`ai-assistant-guide.md`](ai-assistant-guide.md), which sets out the same rules in a form a model can follow.

## 1. What the site is

A single static page. There is no build step, no framework, no server code, no database and no third-party request. Anything that serves files can host it.

| File | Job |
|---|---|
| `index.html` | All page text, figures and structure. Each section starts with a numbered comment. |
| `assets/css/site.css` | The look of the page, one part for each section in the same order. Opens with a guide to colours, fonts and screen sizes. |
| `assets/js/site.js` | How the page behaves, in 14 numbered sections. Opens with a list of where things are. |
| `assets/js/portraits.js` | The four portraits. Never open or edit. |
| `assets/images/` | The picture shown when the link is shared. |
| `assets/js/languages/` | The Traditional Chinese and Korean words, beside the English they replace. |
| `zh-Hant/` and `ko/` | The two pages in other languages. Written by a script. Never edit by hand. |
| `scripts/build-languages.py` | Writes those two pages from `index.html`. |
| `scripts/check-before-release.py` | Pre-release checks. Run before every commit. |
| `scripts/approved-pictures.txt` | Every picture that may be public, with its fingerprint. |
| `docs/changelog.md` | Version history. |
| `404.html` | The page shown for a broken link. Self-contained. |

## 2. Everyday changes

| To change | Do this |
|---|---|
| A sentence on the page | Edit `index.html`, change the same sentence in both files in `assets/js/languages/`, then run `python3 scripts/build-languages.py`. Ask someone who speaks the language to read it. |
| A figure | Change it everywhere it appears. Search the number across `index.html`, `site.js` and `README.md`. A bar has its width beside its figure. Every figure must come from the game's own screens. |
| How high the star climbs on the cover | `site.js` section 5, `PLACE` |
| The line under each ranking | `site.js` section 7, `PLACES`, and the first one in `index.html` |
| A colour or font | `site.css` part 1, `:root` |
| The layout of one section | The part of `site.css` with the same name. Desktop rules come first, then smaller screens. |
| A portrait | See section 4 |
| A picture | See section 5 |

**House style for visible text.** Short, plain sentences in the third person ("the team", "Synera"). British English. No semicolons, no "|" and no "·", and no full stop at the end of a line on the page. Name the supervisor first, then Louie, Anita and Lucas. Credit the tools to the team. Write "of ten" for the market and "of 84" for the world.

**Colours.** Gold is Synera, by name or by star, and what it gained. In a heading, colour only the words that name Synera or give a result, with the classes `gain` and `loss`. Most text stays white, so the rest stands out. Blue grey is costs, rivals and earlier months. Red is a loss. White is for facts and things to tap. Each tool card has the colours of its own site, violet and gold for Synera Workbook and white on black for Synera Intelligence.

**Effects.** Each one shows something about the result, such as the width of a river branch, or one star for Synera. No script controls the scrolling. If a new effect says nothing, leave it out. Every effect must show its final state when a visitor asks for reduced motion.

**Languages.** Name the language, never a place, and use no flags. The menu lists English, 繁體中文 and 한국어 in that order. Names of people, the business school and the two tools stay in English.

## 3. Before every release

1. `python3 scripts/check-before-release.py` must say "All checks passed". GitHub runs the same check after every push and shows a red cross if it fails.
2. Open `index.html` in a browser at 375, 820 and 1440 pixels wide. Scroll the whole page and open both links to the tool sites. Test Safari as well as Chrome.
3. Choose the number. Use `1.0.1` for a fix, `1.1.0` for new content and `2.0.0` for a redesign.
4. Move the Unreleased notes in `docs/changelog.md` under the new number, and update the links at its foot.
5. Put the same number in the footer of `index.html` and the badge in `README.md`.
6. Look at `git status` and add files by name. Never add everything at once, and keep test pictures outside this folder.
7. Commit, merge into `main`, then publish a GitHub release with a tag such as `v1.0.1`.

## 4. Portraits and privacy

For privacy reasons, the site ships no image file of a person.

- Never add a picture of a person to this repository. A file stays in the history even after it is deleted.
- Never open, edit or change `portraits.js` or section 13 of `site.js`.
- To replace a portrait, ask Lucas Kong. The steps are kept outside this repository.

## 5. Pictures

Only approved pictures may be public. The release check holds a fingerprint of each one, so a new or changed picture fails until someone has looked at it.

1. Keep every test picture outside this folder.
2. Paint over anything confidential in one flat colour. Never use a blur, and never hide it with CSS.
3. Look at the finished picture at full size.
4. Run `python3 scripts/check-before-release.py --approve-pictures`.

## 6. What must never appear

- Other teams' names, results or anything that identifies them.
- How Synera Intelligence works: no method names, settings, code, data or counts. Say what it does, and link to its own site for the rest.
- The original plan names, team members' individual votes, or personal contact details.
- Any plain portrait file, or any image with camera or location metadata.

## 7. Hosting and security

- The site is hosted on **GitHub Pages**, from the `main` branch and the root folder, with **Enforce HTTPS** turned on under Settings, then Pages.
- A Content Security Policy at the top of `index.html` lets the page load only its own files. Keep it, and test in a browser after any change to it. If it moves to a host that can send security headers, such as Netlify or Cloudflare Pages, add one there.
- Keep the GitHub account behind two-factor authentication. A rule named "Protect main" stops anyone from deleting `main` or rewriting its history.
- Delete a branch once it is merged. Each release keeps its own tag, so nothing is lost.
- Pull requests, commit messages and release notes are public too. They follow section 6 like any page.
- The repository's social preview is `assets/images/social-preview.jpg`, set under Settings, then General. It has one layout for all three Synera sites, with the picture of each cover.
- The site has no forms, logins, cookies or user input, so the usual web attacks (injection, cross-site scripting, data theft) have nothing to target. Keep it that way: do not add third-party scripts, analytics, embeds or fonts from other servers.

## 8. Known limits and ideas for later

- Link previews need the live address. If the site moves, replace the old address in the head of `index.html`, then build the languages again. Replace it too in `README.md` and in the links at the foot of the changelog.
- Chinese and Korean use the fonts on the visitor's own device, so letters look slightly different on each one.
- If the team wants the portraits off the public site entirely, replace them with initials.

## 9. The family

Team Synera is the head of three sites. Synera Workbook and Synera Intelligence are the other two. They share the question in a speech mark, the heading that answers it, square corners, the lettering, the pause on each part, the effect beside each question that returns beside the last button, the coloured progress line and the strip at the end. Change a shared trait on all three sites together.
