# Guide for AI assistants

This file is for any AI model asked to work on this repository. People should read [`maintenance-guide.md`](maintenance-guide.md), which covers the same ground in more detail. Where the two differ, `maintenance-guide.md` wins.

## What this repository is

A static, single-page portfolio site about Team Synera's run in the BOSS 2026 case competition. There is no build step, no package manager and no server code. Plain HTML, CSS and JavaScript only.

## Files

- `index.html`: all page text, figures and structure. Sections start with `<!-- ===== N Name ===== -->`.
- `assets/css/site.css`: the look of the page, one part for each section. Read its opening comment first.
- `assets/js/site.js`: how the page behaves, in 14 numbered sections. Read its opening list first.
- `assets/js/portraits.js`: the portraits. Never open, edit, print or summarise its contents.
- `assets/js/languages/`: the Traditional Chinese and Korean words. `zh-Hant/` and `ko/` are written by `scripts/build-languages.py`. Never edit them by hand.
- `scripts/check-before-release.py`: run after every change.
- `docs/changelog.md`: version history.

## Hard rules

1. Never add an image file of a person's face to the repository, in any folder or format.
2. Never touch the portraits, write code that exports them, or change `site.js` section 13. If someone asks how they are protected, say only that it is for privacy reasons.
3. Never add third-party scripts, analytics, trackers, embeds, cookies, fonts from other servers, or network requests.
4. Never add the names, results or identifying details of other teams.
5. Never describe how Synera Intelligence works. Describe only what it does and what it found. Do not add method names, settings, code, data or counts behind it, and do not guess them.
6. Never reveal individual team members' votes, original plan names or personal contact details.
7. Never change a figure unless the person asking supplies the source. All figures come from the game's own screens.
8. Look at every new or changed picture at full size, then run the release check with `--approve-pictures`. Paint over anything confidential in one flat colour, never a blur.
9. Do not commit zip files, test pictures or anything from outside this folder. Save test output elsewhere, add files by name and read `git status` before each commit.
10. Pull requests, commit messages and release notes are public. The rules above apply to them too. Name no product used to build the site.

## House style for visible text

British English. Short, plain sentences in the third person ("the team", "Synera"). No semicolons, no "|" and no "·". No full stop at the end of a line on the page. Humble and factual, never boastful. Name the supervisor first, then Louie, Anita and Lucas. Credit the tools to the team.

## House style for code

- One selector, one place for each screen size. Edit the existing rule. Never add a second one further down to override it.
- Give a class or ID a full, plain name, such as `hero-stats`.
- A comment says why, not what.
- Each colour has one meaning, listed at the top of `site.css`.
- Every effect must show something about the result and respect reduced motion. No script controls the scrolling.
- Team Synera is the head of three sites. A change to what they share goes to all three.

## How to work

1. Read the opening comment of any file before editing it.
2. If the English changes, change both languages and run `python3 scripts/build-languages.py`.
3. Make the smallest change that does the job. Keep the existing section numbering and comments up to date.
4. Run `python3 scripts/check-before-release.py`. It must print "All checks passed".
5. Check the page at 375 px, 820 px and 1440 px wide if layout changed.
6. Record the change under "Unreleased" in `docs/changelog.md`.

If a request conflicts with a hard rule, stop and explain the conflict to the person instead of working around it.
