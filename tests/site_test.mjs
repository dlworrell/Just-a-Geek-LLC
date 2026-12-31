// SPDX-FileCopyrightText: Donovan Worrell
//
// SPDX-License-Identifier: Apache-2.0
//
// Checks the calculations that the site shows to readers. The scripts have no
// modules, so each test runs the part of the file between two of its own
// headings, exactly as published. Run: node --test tests/site_test.mjs
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join, posix, relative } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const published = readdirSync(new URL("../public/", import.meta.url), { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile())
  .map((entry) => relative(fileURLToPath(new URL("../public/", import.meta.url)), join(entry.parentPath, entry.name)).replaceAll("\\", "/"))
  .sort();
const read = (name) => readFileSync(new URL(`../public/${name}`, import.meta.url), "utf8");
function part(name, from, to, give, inputs = {}) {
  const text = read(name);
  for (const mark of [from, to]) assert.equal(text.split(mark).length, 2, `${name} must have "${mark}" once`);
  const code = text.slice(text.indexOf(from), text.indexOf(to));
  return new Function(...Object.keys(inputs), `"use strict";${code};return {${give}};`)(...Object.values(inputs));
}

/* ---------- Braille and binary (main.js) ---------- */
const { toBraille, toBinary } = part("main.js", "/* ---------- Uncontracted Unified English Braille", "/* ---------- Word drawing", "toBraille,toBinary");
const braille = (text) => toBraille([...text]);

test("braille letters and spaces", () => {
  assert.deepEqual(braille("just a geek"), [[245], [136], [234], [2345], [], [1], [], [1245], [15], [15], [13]]);
  assert.deepEqual(braille("abcdefghijklmnopqrstuvwxyz").flat(), [1, 12, 14, 145, 15, 124, 1245, 125, 24, 245, 13, 123, 134,
    1345, 135, 1234, 12345, 1235, 234, 2345, 136, 1236, 2456, 1346, 13456, 1356]);
});
test("braille numbers", () => {
  assert.deepEqual(braille("1234567890"), [[3456, 1], [12], [14], [145], [15], [124], [1245], [125], [24], [245]]);
  assert.deepEqual(braille("3.14"), [[3456, 14], [256], [1], [145]], "a decimal point keeps the number going");
  assert.deepEqual(braille("1,000"), [[3456, 1], [2], [245], [245], [245]]);
  assert.deepEqual(braille("3. 4"), [[3456, 14], [256], [], [3456, 145]], "a full stop ends it");
});
test("braille letters after numbers, and capitals", () => {
  assert.deepEqual(braille("2a"), [[3456, 12], [56, 1]], "a to j need the grade 1 sign after a number");
  assert.deepEqual(braille("2k"), [[3456, 12], [13]]);
  assert.deepEqual(braille("A1"), [[6, 1], [3456, 1]]);
  assert.deepEqual(braille("2A"), [[3456, 12], [6, 1]]);
});
test("characters without a braille match are reported, not guessed", () => {
  assert.deepEqual(braille("aж"), [[1], null]);
});
test("binary is UTF-8", () => {
  assert.deepEqual(toBinary("a"), ["01100001"]);
  assert.deepEqual(toBinary("é"), ["11000011", "10101001"]);
  assert.deepEqual(toBinary("€"), ["11100010", "10000010", "10101100"]);
});

/* ---------- The phonon model (phonons.js) ---------- */
const model = part("phonons/phonons.js", "/* ---------- The physics", "  function update() {", "kernel,pole,poles,view:(v)=>{n=v;},detail",
  { $: () => ({ value: "0" }), n: 9, TAU: 2 * Math.PI });
const near = (got, want, within, note) => assert.ok(Math.abs(got - want) <= within, `${note ?? ""} got ${got}, want ${want}`);
const estimate = (h, l) => 8 * l * l / Math.abs(1 - 4 * h * h);

test("the poles match the Wolfram notebook", () => {
  // From the notebook's validation record, h = 0.12, lambda = 0.07, s = +1.
  near(model.pole(0.12, 0.07, 1, 1), 0.9759974922877624, 1e-12, "Q+");
  near(model.pole(0.12, 0.07, 1, -1), 1.0179836985315702, 1e-12, "Q-");
  near(estimate(0.12, 0.07), 0.041595925297113756, 1e-15, "leading order");
});
test("every slider setting gives a true root near 1, and the domains swap", () => {
  for (let h = 0.04; h < 0.1801; h += 0.005) for (let l = 0; l < 0.1001; l += 0.005) for (const p of [1, -1]) {
    const w = model.pole(h, l, 1, p);
    const label = `h=${h.toFixed(3)} l=${l.toFixed(3)} p=${p}`;
    // The paper's polynomial, written out here on its own.
    near((1 - w) * (w * w - 4 * h * h) - 4 * l * l * (h + p * w), 0, 1e-12, label);
    assert.ok(w > 0.65 && w < 1.25, label);
    assert.equal(w, model.pole(h, l, -1, -p), label);
  }
});
test("weak coupling approaches the paper's estimate", () => {
  for (const h of [0.04, 0.12, 0.18]) {
    const [a, b] = [model.pole(h, 0.01, 1, 1), model.pole(h, 0.01, 1, -1)];
    near(Math.abs(a - b) / estimate(h, 0.01), 1, 1e-3, `h=${h}`);
  }
  near(model.pole(0.12, 0, 1, 1), 1, 1e-12, "no coupling, no shift");
});
test("the splitting estimate is a size, as its formula says", () => { // #29
  const show = (h) => {
    model.view(9);
    return model.detail({ l: 0.07, h, s: 1, p: 1, g: 0.006 }, [0.97, 1.02]).match(/Splitting<\/th><td>[^<]*<\/td><td>([^<]*)</)[1];
  };
  assert.equal(show(0.12), "0.04160");
  assert.equal(show(0.6), estimate(0.6, 0.07).toFixed(5));
});
test("a peak with no width gets no ratio", () => { // #30
  for (const view of [9, 11]) {
    model.view(view);
    const at = (g, ps) => model.detail({ l: 0.07, h: 0.12, s: 1, p: 1, g }, ps);
    assert.match(at(0.006, [0.97, 1.02]), /4\.2 times the width of a peak/);
    for (const text of [at(0, [0.97, 1.02]), at(0, [1, 1])]) assert.doesNotMatch(text, /Infinity|NaN|times the width/);
  }
});

/* ---------- The vote count (projects.js) ---------- */
test("the catch-up number is the smallest that passes, at every recorded count", () => {
  const source = read("projects.js");
  const rule = source.match(/n\((Math\.floor\(\(lead \+ left\) \/ 2\) \+ 1)\)/);
  assert.ok(rule, "projects.js must show floor((lead + left) / 2) + 1");
  const needs = new Function("lead", "left", `return ${rule[1]};`);
  const counts = new Function(`return ${source.match(/const COUNTS = (\[[\s\S]*?\n {2}\]);/)[1]};`)();
  assert.equal(counts.length, 10);
  const last = counts.at(-1)[1] + counts.at(-1)[2];
  for (const [when, circle, square] of counts) {
    const lead = Math.abs(circle - square);
    const left = last - circle - square;
    assert.ok(left >= 0, when);
    // Try every way the remaining votes could fall.
    let least = Infinity;
    for (let got = left; got >= 0 && got - (left - got) > lead; got--) least = got;
    if (lead > left || least === Infinity) assert.ok(needs(lead, left) > left, `${when}: cannot catch up`);
    else assert.equal(needs(lead, left), least, when);
  }
});

/* ---------- Shared asset cache key (#43) ---------- */
test("all published asset cache keys match the documented version", () => {
  const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8");
  const version = readme.match(/recordings end in `\?v=(\d+)`/)?.[1];
  assert.ok(Number(version) >= 5, "the previous v=4 cache key must not be reused");
  const files = published.filter((name) => /\.(html|css|js)$/.test(name));
  // Every page and every script or style that loads a versioned file must be found.
  for (const file of ["index.html", "styles.css", "activity.js", "phonons/walkthrough.js"]) assert.ok(files.includes(file), file);
  for (const file of files) {
    const text = read(file);
    const versions = [...text.matchAll(/\bv=(\d+)\b/g)].map((m) => m[1]);
    if (file.endsWith(".html")) assert.ok(versions.length, `${file} must retain its asset cache key`);
    assert.ok(versions.every((v) => v === version), `${file} has a stale or mixed asset cache key`);
  }
  const generator = readFileSync(new URL("../papers/pseudochiral-phonons/build_html.py", import.meta.url), "utf8");
  const generatedVersions = [...generator.matchAll(/\bv=(\d+)\b/g)].map((m) => m[1]);
  assert.ok(generatedVersions.length === 4 && generatedVersions.every((v) => v === version),
    "the paper generator must emit the same cache key as the deployed page");
});

/* ---------- What a preview must pass (docs/preview.md) ---------- */
const pages = published.filter((name) => name.endsWith(".html"));
const tags = (html, name) => [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, "g"))].map((m) => m[0]);
const attribute = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];

test("every page has a language, a title, one main landmark, one main heading and a skip link", () => {
  assert.ok(pages.includes("index.html"));
  for (const page of pages) {
    const html = read(page);
    assert.match(html, /<html lang="[a-z]{2}/, page);
    assert.match(html, /<title>[^<]+<\/title>/, page);
    for (const name of ["main", "h1"]) assert.equal(tags(html, name).length, 1, `${page} must have one ${name}`);
    const skip = tags(html, "a")[0];
    assert.equal(attribute(skip, "class"), "skip", `${page} must start with its skip link`);
    assert.equal(attribute(skip, "href"), `#${attribute(tags(html, "main")[0], "id")}`, page);
  }
});
test("every page has the main menu in its header, with About Me and Gallery", () => {
  for (const page of pages) {
    const html = read(page);
    const header = html.slice(html.indexOf("<header"), html.indexOf("</header>"));
    const menu = header.match(/<nav class="menu" aria-label="Main">.*?<\/nav>/s)?.[0];
    assert.ok(menu, `${page} needs the main menu in its header`);
    for (const [name, target] of [["About Me", "about/index.html"], ["Gallery", "gallery/index.html"]]) {
      const link = menu.match(new RegExp(`<a ([^>]*)>${name}</a>`))?.[0];
      assert.ok(link, `${page}: ${name}`);
      assert.equal(posix.join(posix.dirname(page), attribute(link, "href")), target, page);
      assert.equal(attribute(link, "aria-current"), page === target ? "page" : undefined, page);
    }
  }
});
test("each folder in the gallery counts its pieces correctly", () => {
  const folders = [...read("gallery/index.html").matchAll(/<details class="folder".*?<\/details>/gs)].map((m) => m[0]);
  assert.ok(folders.length);
  for (const folder of folders) assert.equal(Number(folder.match(/<span>(\d+) (?:pieces|films)</)[1]), folder.match(/<li>/g).length);
});
test("every picture has alt text, and every film a spoken name", () => {
  for (const page of pages) {
    for (const tag of tags(read(page), "img")) assert.notEqual(attribute(tag, "alt"), undefined, `${page}: ${tag}`);
    for (const tag of tags(read(page), "video")) assert.ok(attribute(tag, "aria-label") ?? attribute(tag, "aria-labelledby"), `${page}: ${tag}`);
  }
});
test("links and files within the site exist, and nothing loads from another site", () => {
  for (const page of pages) {
    const html = read(page);
    for (const tag of html.match(/<[a-z][^>]*>/g)) for (const name of ["href", "src", "poster"]) {
      const value = attribute(tag, name);
      if (value === undefined) continue;
      if (/^([a-z]+:|\/\/)/.test(value)) {
        assert.ok(tag.startsWith("<a "), `${page} loads from another site: ${tag}`);
        continue;
      }
      const [path, target] = value.split("#");
      const file = path ? posix.join(posix.dirname(page), path.split("?")[0]) : page;
      assert.ok(published.includes(file), `${page}: ${value} does not exist`);
      if (target) assert.ok(read(file).includes(`id="${target}"`), `${page}: ${value} has no target`);
    }
  }
});
test("every page and font states its license", () => {
  for (const page of pages) {
    assert.match(read(page), /SPDX-FileCopyrightText: \S/, page);
    assert.match(read(page), /SPDX-License-Identifier: \S/, page);
  }
  const license = readFileSync(new URL("../LICENSES/OFL-1.1.txt", import.meta.url), "utf8");
  const fonts = published.filter((name) => /\.(woff2?|ttf|otf)$/.test(name));
  assert.ok(fonts.length);
  for (const font of fonts) assert.match(license, new RegExp(posix.basename(font).split("-")[0], "i"), font);
});
