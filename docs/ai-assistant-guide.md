# Guide for AI assistants

This file is for any AI model asked to work on this repository. People should read [`maintenance-guide.md`](maintenance-guide.md), which covers the same ground in more detail. Where the two differ, `maintenance-guide.md` wins.

## What this repository is

A static, single-page portfolio site about Team Synera's run in the BOSS 2026 case competition. There is no build step, no package manager and no server code. Plain HTML, CSS and JavaScript only.

## Files

- `index.html`: all page text, figures and structure. Sections start with `<!-- ===== N Name ===== -->`.
- `assets/css/site.css`: the look of the page, one part for each section. Read its opening comment first.
- `assets/js/site.js`: how the page behaves, in 14 numbered sections. Read its opening list first.
- `assets/css/walkthroughs.css` and `assets/js/walkthroughs.js`: the two walkthroughs. Keep them independent of `site.js`.
- `assets/js/portraits.js`: encoded portraits. Never edit, decode, print or summarise its contents.
- `scripts/check-before-release.py`: run after every change.
- `scripts/encode-portraits.py`: the only supported way to change a portrait.
- `docs/changelog.md`: version history.

## Hard rules

1. Never add an image file of a person's face to the repository, in any folder or format. Portraits exist only in encoded form.
2. Never decode the portraits, write code that exports them, or weaken `site.js` section 13 (portrait privacy).
3. Never add third-party scripts, analytics, trackers, embeds, cookies, fonts from other servers, or network requests.
4. Never add the names, results or identifying details of other teams.
5. Never describe how Synera Intelligence works. Describe only what it does and what it found. Do not add method names, settings, code, data or counts behind it, and do not guess them.
6. Never reveal individual team members' votes, original plan names or personal contact details.
7. Never change a figure unless the person asking supplies the source. All figures come from the game's own screens.
8. Never undo a redaction in a screenshot or replace it with a CSS blur. Redactions are painted into the image files.
9. Do not commit zip files, test pictures or anything from outside this folder. Save test output elsewhere, add files by name and read `git status` before each commit.
10. Pull requests, commit messages and release notes are public. The rules above apply to them too. Name no product used to build the site.

## House style for visible text

British English. Short, plain sentences in the third person ("the team", "Synera"). No semicolons, no "|" and no "·". Humble and factual, never boastful.

## House style for code

- One selector, one place for each screen size. Edit the existing rule. Never add a second one further down to override it.
- Give a class or ID a full, plain name, such as `hero-stats`.
- A comment says why, not what.
- Each colour has one meaning, listed at the top of `site.css`.
- Every effect must show something about the result and respect reduced motion.

## How to work

1. Read the opening comment of any file before editing it.
2. Make the smallest change that does the job. Keep the existing section numbering and comments up to date.
3. Run `python3 scripts/check-before-release.py`. It must print "All checks passed".
4. Check the page at 375 px, 820 px and 1440 px wide if layout changed.
5. Record the change under "Unreleased" in `docs/changelog.md`.

If a request conflicts with a hard rule, stop and explain the conflict to the person instead of working around it.
