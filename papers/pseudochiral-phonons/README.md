# Source of the paper

*Pseudochiral Phonons as a Raman Probe of Octupolar Magnetic Order: A
Pedagogical Review of a Theoretical Model*, by Donovan Worrell, October 9, 2026
version.

The site has three editions, all from this folder:

| On the site, in `public/phonons/` | Made from |
|---|---|
| `quantum-multipolar-magnetism.pdf` | `Quantum_Multipolar_Magnetism.tex` |
| `paper.html` | The same file, by `build_html.py` |
| `listening-edition.pdf`, with the mathematics in words | `listening/Pseudochiral_Phonons_Listening.tex` |

This folder is outside `public/`, so it is not part of the website.

## Rebuild it

**On GitHub, from any device:** open Actions, choose **Build the phonon paper**,
and press **Run workflow**. When it finishes, download `phonon-paper` from the
bottom of the run's page. It holds both PDFs, the web page and the test reports.

**On a computer:** install TeX Live 2026 and veraPDF, then run `./build.sh`.
Older TeX Live versions do not work.

To publish a new build, replace the files named above in a pull request. The build
also checks that both PDFs on the site pass PDF/UA-2 and have the same words as
their sources, and that `paper.html` matches a fresh build, so change them
together. For the web page alone, run `python3 build_html.py` (Pandoc 3.1.3 and
lxml).

## Keep in mind

- The mailing address is left out on purpose. Do not add one. The build fails if
  it finds a state and ZIP code in the PDF.
- The animation link is `animation.mp4`, the copy beside the PDF on the site.
- Passing veraPDF is a machine result for PDF/UA-2. It does not show how the
  paper sounds in a screen reader. A person has to listen to it.

## Checked by a person

| Who | When | What | How | Found |
|---|---|---|---|---|
| Donovan Worrell | Before December 24, 2026 | The PDFs | Listened in Voice Dream | No problems reported |
| Donovan Worrell | Before December 24, 2026 | The paper, before `paper.html` was made | Listened in Safari with the iPhone's built-in accessibility features, on the iOS version current on that date | No problems reported |

Voice Dream reads a file's text aloud. Moving by heading, table and equation in a
screen reader such as VoiceOver, and listening to the web page, are still to do.

## Files

| File | Purpose |
|---|---|
| `Quantum_Multipolar_Magnetism.tex` | The paper |
| `Animation/` | The video, transcript, captions and mathematics embedded in the PDF, and `animate.py`, which draws the video |
| `Animation_Preview.png` | The picture in the paper |
| `listening/` | The listening edition. The web page also takes its words for each displayed equation from here |
| `build_html.py` | Builds the web page |
| `needspace.sty` | LaTeX package, kept here so page breaks stay the same |
| `build.sh` | Builds and checks the PDF |
| `inspect_accessibility.py` | Checks tags, table headers and equations |
