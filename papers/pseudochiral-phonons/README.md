# Source of the paper

*Pseudochiral Phonons as a Raman Probe of Octupolar Magnetic Order: A
Pedagogical Review of a Theoretical Model*, by Donovan Worrell, October 9, 2026
version.

The built PDF is on the site as
`public/phonons/quantum-multipolar-magnetism.pdf`. This folder is outside
`public/`, so it is not part of the website.

## Rebuild it

**On GitHub, from any device:** open Actions, choose **Build the phonon paper**,
and press **Run workflow**. When it finishes, download `phonon-paper` from the
bottom of the run's page. It holds the PDF and its test reports.

**On a computer:** install TeX Live 2026 and veraPDF, then run `./build.sh`.
Older TeX Live versions do not work.

To publish a new build, replace the PDF named above in a pull request. The build
also checks that the copy on the site passes PDF/UA-2 and has the same words as
the source, so change the source and the PDF together.

## Keep in mind

- The mailing address is left out on purpose. Do not add one. The build fails if
  it finds a state and ZIP code in the PDF.
- The animation link is `animation.mp4`, the copy beside the PDF on the site.
- Passing veraPDF is a machine result for PDF/UA-2. It does not show how the
  paper sounds in a screen reader. A person has to listen to it.

## Files

| File | Purpose |
|---|---|
| `Quantum_Multipolar_Magnetism.tex` | The paper |
| `Animation/` | The video, transcript, captions and mathematics embedded in the PDF, and `animate.py`, which draws the video |
| `Animation_Preview.png` | The picture in the paper |
| `needspace.sty` | LaTeX package, kept here so page breaks stay the same |
| `build.sh` | Builds and checks the PDF |
| `inspect_accessibility.py` | Checks tags, table headers and equations |
