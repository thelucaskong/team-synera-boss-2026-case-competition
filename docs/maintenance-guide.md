# Maintenance and handover guide

This guide is for whoever looks after the site next, including a future you. Read it once before you change anything. If an AI assistant is helping, give it [`ai-assistant-guide.md`](ai-assistant-guide.md), which sets out the same rules in a form a model can follow.

## 1. What the site is

A single static page. There is no build step, no framework, no server code, no database and no third-party request. Anything that serves files can host it.

| File | Job |
|---|---|
| `index.html` | All page text and structure. Each section starts with a `<!-- ===== NN Name ===== -->` comment. |
| `assets/css/site.css` | All styles. Opens with a guide. Phone layouts sit in `max-width: 700px` blocks. |
| `assets/js/site.js` | All behaviour, in 14 numbered sections. Opens with a "How to edit" list. |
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
| A sentence on the page | Edit `index.html`, or the story steps in `site.js` section 3 |
| A figure | Change it everywhere it appears. Search the number across `index.html`, `site.js` and `README.md`. Every figure must come from the game's own screens. |
| A walkthrough highlight box | `site.js`, search `const HOT =`. Each box is `[left %, top %, width %, height %, caption]` of the screenshot. Place edges on the panel edges. |
| A portrait | See section 4 |
| A screenshot | See section 5 |
| Colours or fonts | `site.css`, `:root` at the top |

House style for visible text: short plain sentences, third person ("the team", "Synera"), British English, no semicolons, no "|" or "·".

## 3. Before every release

1. `python3 scripts/check-before-release.py` must say "All checks passed".
2. Open `index.html` in a browser at phone width (375 px), tablet width (820 px) and laptop width (1440 px). Scroll the whole page, open both walkthroughs and press "Play the story".
3. Update `docs/changelog.md` and the version in the footer of `index.html`.
4. Commit, tag and push (commands in `README.md`).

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
- The site has been tested under a strict Content Security Policy. If it moves to a host that can send security headers, such as Netlify or Cloudflare Pages, add one there.
- Keep the GitHub account behind two-factor authentication. Protect the `main` branch so changes need a pull request.
- The repository's social preview is `assets/images/social-preview.jpg`, set under Settings, then General.
- The site has no forms, logins, cookies or user input, so the usual web attacks (injection, cross-site scripting, data theft) have nothing to target. Keep it that way: do not add third-party scripts, analytics, embeds or fonts from other servers.

## 8. Known limits and ideas for later

- Link previews need the live address. If the site moves, run `python3 scripts/set-site-address.py NEW-ADDRESS OWNER/REPOSITORY` and commit the result.
- The page is in English only.
- If the team wants the portraits off the public site entirely, replace them with initials. The canvas code in section 13 already draws a placeholder.
