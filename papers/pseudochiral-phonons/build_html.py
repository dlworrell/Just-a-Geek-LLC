#!/usr/bin/env python3
"""Build public/phonons/paper.html from the paper's LaTeX source.

Pandoc turns the LaTeX into HTML with MathML. This script then fits it to the
site: page header, section numbers, contents, links to equations and references,
and table headers. Each displayed equation gets the words that the listening
edition uses for it. Run it after changing either source; the workflow fails if
the page on the site differs. Needs pandoc 3.1.3 and lxml.
"""

from pathlib import Path
import re
import subprocess

from lxml import etree, html as LH

HERE = Path(__file__).resolve().parent
SITE = HERE.parents[1] / "public" / "phonons"
SOURCE = (HERE / "Quantum_Multipolar_Magnetism.tex").read_text(encoding="utf-8")
LISTENING = (HERE / "listening" / "Pseudochiral_Phonons_Listening.tex").read_text(encoding="utf-8")
ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"]

# The words in the listening edition for each displayed equation, in order:
# its label there, and where the words stop when more text follows.
SPOKEN = [("Equation one", ""), ("Equation two", ""), ("Equation three", ""), ("Equation four", ""),
          ("Unnumbered cumulant expansion", ""), ("Equation five", ""), ("Equation six", ""), ("Equation seven", ""),
          ("Raman tensor equations", "and two a."), ("Crystal-frame equations", "square root of three."),
          ("Appendix equation A point one", ""), ("Appendix equation A point two", ""),
          ("Appendix equation A point three", ""), ("Appendix equation A point four", ""),
          ("Appendix equation A point five", ""), ("Appendix equation A point six", "")]
NUMBERS = ["1", "2", "3", "4", "", "5", "6", "7", "", "", "A.1", "A.2", "A.3", "A.4", "A.5", "A.6"]


def macro(name: str) -> str:
    return re.search(rf"\\newcommand{{\\{name}}}{{(.*?)}}", SOURCE)[1]


def spoken(label: str, stop: str) -> str:
    words = re.search(rf"\\textbf{{{re.escape(label)}:}}\s*(.*?)\n\s*\n", LISTENING, re.S)[1]
    words = " ".join(words.split())
    if stop:
        words = words[:words.index(stop) + len(stop)]
    assert "\\" not in words, label
    return words


def body_of_paper() -> str:
    body = SOURCE.split("\\tableofcontents\n\\clearpage", 1)[1].split("\\end{document}")[0]
    body = re.sub(r"\\PaperSectionPageBreak|\\phantomsection|\\addcontentsline{toc}{section}{[^}]*}", "", body)
    # Pandoc does not read the old \rm inside mathematics.
    body = re.sub(r"{\\rm ([a-z-]+)}", r"{\\mathrm{\1}}", body)
    # Words inside mathematics stay whole, so speech does not spell them out.
    body = body.replace("\\mathrm{Tr}", "\\operatorname{Tr}")
    body = re.sub(r"\\mathrm{([A-Za-z-]{2,})}", r"\\text{\1}", body)
    body = body.replace("\\appendix", "").replace("\\renewcommand{\\theequation}{\\thesection.\\arabic{equation}}", "").replace("\\setcounter{equation}{0}", "")
    body = re.sub(r"\\section\[[^\]]*\]{.*?\\mbox{(\w+)}}{\w+}}", r"\\section{Multipolar Universal Symmetries And Structural \1}", body)
    # Pandoc drops a cell that is only a number and a citation in tabularx.
    body = re.sub(r"\\begin{tabularx}{\\linewidth}{.*}\n", lambda _: "\\begin{tabular}{llll}\n", body).replace("\\end{tabularx}", "\\end{tabular}")
    return "\\documentclass{article}\n\\begin{document}\n" + body + "\n\\end{document}\n"


def element(markup: str) -> etree._Element:
    return LH.fragment_fromstring(markup)


def build() -> str:
    result = subprocess.run(["pandoc", "-f", "latex", "-t", "html5", "--mathml", "--section-divs", "--wrap=none",
                             "--shift-heading-level-by=1"], input=body_of_paper(), capture_output=True, text=True, check=True)
    if result.stderr.strip():
        raise SystemExit(f"Pandoc could not convert everything:\n{result.stderr}")
    page = LH.fragment_fromstring(result.stdout, create_parent="div")

    # Sections: numbers as in the PDF, and labels for landmarks.
    bibliography = page.xpath('.//div[contains(@class,"thebibliography")]')[0]
    references = element('<section id="references" class="level2"><h2>References</h2><ol class="refs"></ol></section>')
    items = [p for p in bibliography.xpath("./p") if len(p.text_content().strip()) > 5]
    for number, item in enumerate(items, 1):
        item.tag = "li"
        item.set("id", f"ref{number}")
        references[1].append(item)
    bibliography.getparent().remove(bibliography)
    page.append(references)
    numbers = iter(ROMAN)
    contents = []
    for section in page.xpath("./section"):
        heading = section[0]
        title = " ".join(heading.text_content().split())
        if section.get("id") in {"abstract", "references"}:
            label = title
        elif title.startswith("Quadrupole-Mediated"):
            label = f"Appendix A. {title}"
        else:
            label = f"{next(numbers)}. {title}"
        for child in list(heading):
            heading.remove(child)
        heading.text = label
        contents.append((section.get("id"), label))
        for letter, inner in zip("ABC", section.xpath("./section")):
            inner[0].text = f"{letter}. {' '.join(inner[0].text_content().split())}"
    assert next(numbers, None) is None
    for section in page.iter("section"):
        name = section.attrib.pop("id")
        section.attrib.pop("class", None)
        section.attrib.pop("data-number", None)
        section[0].attrib.clear()
        section[0].set("id", name)
        section.set("aria-labelledby", name)

    # Citations become links.
    for cite in page.xpath('.//span[contains(@class,"citation")]'):
        key = cite.get("data-cites").removeprefix("ref")
        link = element(f'<a href="#ref{key}">[{key}]</a>')
        link.tail = cite.tail
        cite.getparent().replace(cite, link)

    # Displayed equations: number, scrolling, and the words for each one.
    shown = page.xpath('.//*[local-name()="math" and @display="block"]')
    assert len(shown) == len(SPOKEN) == len(NUMBERS), len(shown)
    for math, number, (label, stop) in zip(shown, NUMBERS, SPOKEN):
        name = f"Equation {number}" if number else {"Unnumbered cumulant expansion": "Cumulant expansion"}.get(label, label)
        box = element('<div class="equation" role="group" tabindex="0"></div>')
        box.set("aria-label", name)
        if number:
            box.set("id", f"eq-{number}")
        words = element("<details><summary></summary><p></p></details>")
        words[0].text = f"{name} in words"
        words[1].text = spoken(label, stop)
        tail, math.tail = math.tail, None
        holder = math.getparent()
        if holder.tag == "span":
            tail = holder.tail
            holder.tail = None
            math, holder = holder, holder.getparent()
        # An equation inside a sentence splits its paragraph, since a group cannot sit in one.
        assert holder.tag == "p", holder.tag
        rest = LH.Element("p")
        rest.text = (tail or "").lstrip()
        for sibling in list(math.itersiblings()):
            rest.append(sibling)
        holder.remove(math)
        if number:
            box.append(element(f"<p>({number})</p>"))
        box.append(math)
        after = [box, words] + ([rest] if rest.text or len(rest) else [])
        for new in reversed(after):
            holder.addnext(new)
        if not holder.text_content().strip():
            holder.getparent().remove(holder)
    for annotation in page.xpath('.//*[local-name()="annotation"]'):
        annotation.text = re.sub(r"\\label{[^}]*}\s*", "", annotation.text).strip()

    # The table: header cells, and a frame that scrolls on a small screen.
    table = page.xpath(".//table")[0]
    for cell in table.xpath("./thead/tr/*"):
        cell.tag = "th"
        cell.set("scope", "col")
    for row in table.xpath("./tbody/tr"):
        row[0].tag = "th"
        row[0].set("scope", "row")
    for item in table.iter():
        item.attrib.pop("style", None)
        item.attrib.pop("class", None)
    for group in table.xpath("./colgroup"):
        table.remove(group)
    caption = table.xpath("./caption")[0]
    caption.text = f"Table 1. {caption.text}"
    assert [len(r) for r in table.xpath(".//tr")] == [4] * 7
    assert all(c.text_content().strip() for c in table.xpath(".//th|.//td"))
    frame = element('<div class="wide" role="region" tabindex="0" aria-label="Table 1"></div>')
    outer = table.getparent()
    outer.addprevious(frame)
    frame.append(table)
    if not outer.text_content().strip():
        outer.getparent().remove(outer)

    # The animation: the picture, then links that work on the site.
    picture = page.xpath(".//img")[0]
    # Pandoc writes "image" here, so take the description from the source.
    alt = re.search(r"alt={([^}]*)}", SOURCE)[1]
    picture.attrib.clear()
    for key, value in (("src", "animation-preview.png"), ("alt", alt), ("width", "1070"), ("height", "353")):
        picture.set(key, value)
    for link in page.xpath('.//a[@href="animation.mp4"]'):
        link.set("href", "index.html#animation")
        link.text = "Watch the animation, with captions, a voice and a transcript (69 seconds)."
    for note in page.xpath(".//p"):
        if note.text_content().startswith("Accessibility note"):
            note.getparent().remove(note)

    # The site sets no italics.
    for item in page.xpath(".//em"):
        item.tag = "strong"
    text = LH.tostring(page, encoding="unicode", method="html")
    text = text.removeprefix("<div>").removesuffix("</div>")
    text = re.sub(r"\b(Equation|Eq\.)([ \u00a0])\((\d)\)", r'<a href="#eq-\3">\1\2(\3)</a>', text)
    # The site's security policy blocks inline styles, so alignment goes in classes.
    text = re.sub(r'style="text-align: (left|center|right)"', r'class="\1"', text)
    return page_around(text, contents)


def page_around(text: str, contents: list[tuple[str, str]]) -> str:
    walkthrough = (SITE / "walkthrough.html").read_text(encoding="utf-8")
    mark = re.search(r'  <a class="mark".*?</a>\n  <nav class="menu".*?</nav>\n', walkthrough, re.S)[0]
    title, subtitle = macro("papertitle"), macro("papersubtitle")
    links = "\n".join(f'    <li><a href="#{name}">{label}</a></li>' for name, label in contents)
    return f"""<!DOCTYPE html>
<!--
SPDX-FileCopyrightText: Donovan Worrell

SPDX-License-Identifier: Apache-2.0

Made by papers/pseudochiral-phonons/build_html.py. Change the LaTeX, not this file.
-->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} | Just a Geek, LLC</title>
<meta name="description" content="{subtitle}, by {macro("paperauthor")}.">
<meta name="theme-color" content="#ead7b5">
<link rel="icon" href="../icon.svg?v=6" type="image/svg+xml">
<link rel="stylesheet" href="../styles.css?v=6">
<link rel="stylesheet" href="phonons.css?v=6">
<link rel="stylesheet" href="paper.css?v=6">
</head>
<body class="reading">
<a class="skip" href="#main">Skip to main content</a>
<header>
{mark}  <h1>{title}</h1>
  <p>{subtitle}</p>
  <p>By {macro("paperauthor")}, {macro("paperdate")}. Independent study draft. This reviews a theoretical model. Experimental confirmation and device performance are outside its scope.</p>
  <ul class="links">
    <li><a href="quantum-multipolar-magnetism.pdf">Read the paper (PDF/UA-2 with MathML, 18 pages, 1.5 MB)</a></li>
    <li><a href="listening-edition.pdf">Listening edition, with the mathematics in words (PDF, 17 pages, 0.1 MB)</a></li>
    <li><a href="explained.html">The paper explained for family</a></li>
  </ul>
  <nav aria-labelledby="contents"><h2 id="contents">Contents</h2>
  <ul>
{links}
  </ul></nav>
</header>
<main id="main" tabindex="-1">
{text.strip()}
</main>
<footer>
  <p>This page has the same text as the PDF, except for the directions to the animation. Under each displayed equation, the listening edition's words for it are ready to open.</p>
  <p><a href="index.html">Play with the 3D model</a></p>
</footer>
</body>
</html>
"""


if __name__ == "__main__":
    (SITE / "paper.html").write_text(build(), encoding="utf-8")
    print("Built public/phonons/paper.html")
