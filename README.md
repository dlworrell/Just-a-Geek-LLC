<!--
SPDX-FileCopyrightText: Donovan Worrell

SPDX-License-Identifier: Apache-2.0
Catalyst-File-ID: urn:uuid:81bc1d93-ab87-43ed-a66e-95247b4477c8
-->

# Just-a-Geek-LLC
Website code base. The [charter](docs/charter.md) says what the site is for, and
[hosting.md](docs/hosting.md) where it runs.

## The page

`public/` is the whole site: static HTML, CSS and JavaScript with no build step.
The browser makes no outside requests. To preview it, run `python3 -m http.server -d public`
and open <http://localhost:8000>. The Publish
website workflow uploads it to just-a-geek.com whenever `main` changes. See
[Publishing the website](docs/RELEASING.md#publishing-the-website).

The Archivo and Atkinson Hyperlegible fonts in `public/fonts/` are under the
[SIL Open Font License 1.1](LICENSES/OFL-1.1.txt).

Accessibility rules to keep:

- Text meets WCAG 2.2 AA contrast. Never put white text on the card's green or olive.
- Links to scripts, styles, fonts and recordings end in `?v=6` in this tree. Raise the number everywhere when one of those files changes, so nobody keeps an old copy. The live site used `?v=5` before update 06.
- Every page has the same menu, a `nav` named Main in the header, with About Me and Gallery in it. A link that matters goes in the menu, not only inside a paragraph: a blind reviewer could not find About Me when it was only at the end of the introduction.
- A drawing's spoken name is one short sentence. A longer description goes in text that opens on request, like "Describe the logo" at the foot of the main page.
- A control's spoken name is its visible label, so voice control can find it. The one exception is the logo button on the main page, below.
- Pressing the logo turns its paint yellow until the next press. The button covers the drawing, so it has no visible words. Its spoken name and tooltip are "Paint the logo", and `aria-pressed` tells screen readers its state. It is decoration: nothing else depends on it. It works from the keyboard, is hidden without JavaScript, and changes colour at once under the reduced-motion setting. The colours still change in forced-colours mode.
- The drawing animates once on load, and not at all under the reduced-motion setting.
- `logo-canvas.webp` and `logo-floor.webp` are the canvas drop cloths in the logo. Both were computer-generated for this site, and no photograph was used.
- Text is set for dyslexic readers: Atkinson Hyperlegible Next, left-aligned, 1.6
  spacing, about 65 characters a line, bold for emphasis, no italics or all capitals.
  Headings are Archivo at its widest and heaviest, like a road sign.
  The same rules hold in print, at 12 points. Equations keep standard notation.
- Rollover colours are decoration. Everything they mark is also clear without them.
- Pictures have text descriptions, and the page reads without JavaScript.

Rules for bots:

- `public/robots.txt` says what crawlers may do. Search engines may list the
  site; AI training and bulk collection are turned away.
- `public/.htaccess` makes Apache refuse the crawlers that robots.txt names.
  Keep the two lists in step.
- The phone number and email are scrambled in `main.js` and appear only after a
  button press. Do not write them out in any file in this public repository. The
  one exception is the phone number in `index.html`, spelled in words inside
  `<noscript>`, so readers without JavaScript can still call.

## Releasing

Changes move `dev-daily` → `fitment` → `main`, and a release is published only after the owner approves it. See [docs/RELEASING.md](docs/RELEASING.md).

### Projects on the page

- `public/phonons/` holds the 3D model (`phonons.js`, 16 views, the same formulas as Donovan's Wolfram notebook, each read aloud by `voice/view-N.mp3`), Donovan's explanation for family (`explained.html`, read aloud in `voice/` by the Kokoro voice `bf_emma`), the earlier 12-step walkthrough (`walkthrough.html`), the animation with its captions, and the paper. The animation's voice reads the transcript on the page word for word. It was made with the British voice `bf_emma` of the [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) speech model (Apache 2.0). If the transcript changes, make the voice and `captions.vtt` again. The paper is the October 9, 2026 version. Its file keeps the older name, `quantum-multipolar-magnetism.pdf`, so existing links work. The paper's title page leaves out the mailing address on purpose. Check any new copy for it before adding it here. Its animation link must point to `animation.mp4`. `paper.html` is the same paper as a web page, made from the LaTeX by `papers/pseudochiral-phonons/build_html.py`; do not edit it by hand. `listening-edition.pdf` has the mathematics in words.
- `public/projects.js` runs the four demonstrations. The kernel is `k_smoke` from [llm.asm](https://github.com/dlworrell/llm.asm). The fan status lines follow the draft controller in [fanpico](https://github.com/dlworrell/fanpico/tree/claude/cubix-k80-development/contrib/cubix).
- The election demonstration replays ten official counts of one real race (Washington, November 2026, Legislative District 12, position 1) saved by the election tool in [code-noodling](https://github.com/dlworrell/code-noodling/tree/main/election-analysis). `public/elections/` explains the rule and the audit. Both say every forecast in the published reports is withheld. Check that again when the reports change.
- Unix, Apple and Windows on the main page each open to two of Donovan's scripts, linked to the file in its own public repository. Check the links when a script moves.
- `public/gallery/` holds the gallery page. Each picture is a `figure`: its title comes first in the code and is the link, so speech, Braille and voice control all use the title, and its description follows as `alt` text. Its pictures and films stay in `public/about/`, so older links keep working.
- `public/about/` holds the About page, and the files the gallery shows. The pictures in `art/` are copies from the portfolio folder in Donovan's Dropbox, with the same folder names: up to 1024 px, plus a `-small.jpg` for the page, with camera and file details removed. The photographs in `photos/` are Donovan's. `navy.jpg` is a retouched copy of the original print, supplied by Donovan, with the damaged cloth of the uniform rebuilt from a public domain US Navy photo (Brandie Nix, Recruit Training Command, DVIDS 10090483; no endorsement implied). The pictures and client quotes in `jag/` come from the JAG company resume; contact details in it stay off the site. New art in Dropbox does not appear by itself. Add both sizes, a list entry in `public/gallery/index.html` with a written description, and the new number of pieces. Donovan says the music in `films/` is in the public domain. The films have no speech, so they need no captions. `flying-toasters.mp4` has no sound.
- The workshop section on the main page is Donovan's project chain, with one "You are here" step (`aria-current="step"`). Move the marker when a step is finished.
- Neither the K80 kernels nor the cooling controller has run on real hardware. Change the page's wording when that changes.

### GitHub activity

`public/activity.php` is the only file that runs on the server. It counts public
commits by `dlworrell` over 30 days, asks GitHub at most every six hours, and uses no token.
It never reports private repositories. GitHub's commit search skips forks, so list each
fork to count in `FORKS`. Without PHP the page keeps the dated figures in `index.html`.
Only commits on a repository's default branch count.

`node --test tests/site_test.mjs` (Node 22) checks the Braille and binary, the
phonon model against the Wolfram notebook and the paper's formulas, and the
catch-up number against the ten recorded counts. It also checks every page
against [the preview's list](docs/preview.md).

`python3 tests/publish_test.py` checks the uploader against a pretend host.

`php tests/activity_test.php` (PHP 8) checks its caching, retries and counting without
contacting GitHub. The Site tests workflow runs all three on every pull request.
