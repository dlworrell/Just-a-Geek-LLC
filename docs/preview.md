<!--
SPDX-FileCopyrightText: Donovan Worrell

SPDX-License-Identifier: Apache-2.0
-->

# Local preview: what it must pass

The fixture is the `public/` folder itself, served from a checkout. There is no
separate sample to keep in step.

```
python3 -m http.server -d public
```

Open <http://localhost:8000>. Python does not run PHP, so the GitHub activity section
shows its dated figures. That is the expected result, not a fault.

## Checked by a program

`node --test tests/site_test.mjs` checks these on every page, and the Site tests
workflow runs it on every pull request.

| Area | A page passes when |
|---|---|
| Language and title | It names its language and has one title |
| Structure | It has one main landmark, one level 1 heading, and a skip link that reaches the main landmark |
| Pictures | Every picture has an `alt` attribute |
| Films | Every film has a spoken name |
| Links | Every link, script, style, picture and film in this site exists, and every `#` link has its target |
| Outside requests | No script, style, picture or film is loaded from another site |
| Licensing | The page names its copyright holder and license, and every font file is covered by the font license |

## Checked by a person

A program cannot settle these. Do them when a page's design or text changes.

- Text and controls meet WCAG 2.2 AA contrast, in every state.
- Everything works from the keyboard alone, and the focus is always visible.
- The page makes sense when read aloud, and when navigated by heading.
- Picture descriptions say what the picture shows.
- The page works at 400% zoom, with reduced motion, and without JavaScript.
- New pictures, sound, film and quotes have a recorded source and permission.

## Still unknown

No full pass with a screen reader, a Braille display or voice control has been
recorded for the website. The listening checks recorded for the paper are in
[its README](../papers/pseudochiral-phonons/README.md#checked-by-a-person).
