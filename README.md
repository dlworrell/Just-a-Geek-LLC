<!--
SPDX-FileCopyrightText: Donovan Worrell

SPDX-License-Identifier: Apache-2.0
Catalyst-File-ID: urn:uuid:81bc1d93-ab87-43ed-a66e-95247b4477c8
-->

# Just-a-Geek-LLC
Website code base

## The page

`public/` is the whole site: static HTML, CSS and JavaScript with no build step
and no outside requests. To preview it, run `python3 -m http.server -d public`
and open <http://localhost:8000>. To publish it, copy the contents of `public/`
into the web root (`public_html` on cPanel).

The Fira Sans fonts in `public/fonts/` are under the
[SIL Open Font License 1.1](LICENSES/OFL-1.1.txt).

Accessibility rules to keep:

- Text meets WCAG 2.2 AA contrast. Never put white text on the card's green or olive.
- A control's spoken name is its visible label, so voice control can find it.
- The drawing animates once on load, and not at all under the reduced-motion setting.
- Pictures have text descriptions, and the page reads without JavaScript.

Rules for bots:

- `public/robots.txt` says what crawlers may do. Search engines may list the
  site; AI training and bulk collection are turned away.
- `public/.htaccess` makes Apache refuse the crawlers that robots.txt names.
  Keep the two lists in step.
- The phone number and email are scrambled in `main.js` and appear only after a
  button press. Do not write them out in any file in this public repository.

## Releasing

Changes move `dev-daily` → `fitment` → `main`, and a release is published only after the owner approves it. See [docs/RELEASING.md](docs/RELEASING.md).
