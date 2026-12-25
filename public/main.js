// SPDX-FileCopyrightText: Donovan Worrell
//
// SPDX-License-Identifier: Apache-2.0
//
// The page reads and works without this file. It adds the word drawing and
// the contact details.
"use strict";

const $ = (id) => document.getElementById(id);

/* ---------- The dashed rings turn a little as you point or scroll ---------- */
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const turn = (deg) => document.querySelector(".drawing").style.setProperty("--turn", `${deg}deg`);
  addEventListener("pointermove", (e) => turn(e.clientX / 14), { passive: true });
  addEventListener("scroll", () => turn(scrollY / 8), { passive: true });
}

/* ---------- Press a symbol square and it keeps its colour ----------
   Decoration only, so it is hidden from screen readers and needs no keyboard. */
document.querySelector(".table").addEventListener("click", (e) => e.target.closest("g")?.classList.toggle("lit"));
/* ---------- Press the logo and its paint stays yellow until the next press ---------- */
$("paint").hidden = false;
$("paint").addEventListener("click", (e) => {
  const paint = e.currentTarget;
  paint.setAttribute("aria-pressed", String(paint.getAttribute("aria-pressed") !== "true"));
});

// Safari on iPhone shows pressed colours only when the page listens for touches.
document.addEventListener("touchstart", () => {}, { passive: true });

/* ---------- Uncontracted Unified English Braille ---------- */
const LETTERS = [1, 12, 14, 145, 15, 124, 1245, 125, 24, 245, 13, 123, 134, 1345, 135, 1234, 12345, 1235, 234, 2345, 136, 1236, 2456, 1346, 13456, 1356];
const MARKS = {
  ",": [2], ";": [23], ":": [25], ".": [256], "!": [235], "?": [236], "'": [3], "’": [3], "-": [36],
  "/": [456, 34], "(": [5, 126], ")": [5, 345], "&": [4, 12346], "@": [4, 1], "+": [5, 235], "=": [5, 2356],
  "#": [456, 1456], "%": [46, 356], "$": [4, 234], "*": [5, 35], "_": [46, 36],
};
const CAPITAL = 6;
const NUMBER = 3456;
const GRADE1 = 56;

const cell = (dots) => String.fromCodePoint(0x2800 + [...String(dots)].reduce((n, d) => n + (1 << (d - 1)), 0));

// One entry per character: its Braille cells as dot numbers, or null if there is no match here.
function toBraille(chars) {
  let inNumber = false;
  return chars.map((ch, i) => {
    if (ch === " ") { inNumber = false; return []; }
    if (/[0-9]/.test(ch)) {
      const digit = LETTERS[(Number(ch) + 9) % 10];
      const cells = inNumber ? [digit] : [NUMBER, digit];
      inNumber = true;
      return cells;
    }
    if (/[a-z]/i.test(ch)) {
      const cells = [LETTERS[ch.toLowerCase().charCodeAt(0) - 97]];
      if (/[A-Z]/.test(ch)) cells.unshift(CAPITAL);
      else if (inNumber && /[a-j]/.test(ch)) cells.unshift(GRADE1);
      inNumber = false;
      return cells;
    }
    const goesOn = (ch === "." || ch === ",") && inNumber && /[0-9]/.test(chars[i + 1] ?? "");
    inNumber = goesOn;
    return MARKS[ch] ?? null;
  });
}

const toBinary = (ch) => [...new TextEncoder().encode(ch)].map((b) => b.toString(2).padStart(8, "0"));

/* ---------- Word drawing ---------- */
const STEP = 100;
const ROW = 170;
let words = [];
let rowLength = 0;

function shape(parent, name, attrs) {
  const el = document.createElementNS("http://www.w3.org/2000/svg", name);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  parent.append(el);
  return el;
}

function drawLetter(svg, ch, cells, x, y, i) {
  const g = shape(svg, "g", {});
  g.style.setProperty("--i", i);
  if (ch === " ") {
    for (const d of [-7, 0, 7]) shape(g, "path", { class: "bit", d: `M${x + d} ${y - 12}V${y + 12}` });
    return;
  }
  const r = 25 + (ch.codePointAt(0) % 4) * 3;
  shape(g, "circle", { class: "r1", cx: x, cy: y, r });
  if (/[aeiou]/i.test(ch)) shape(g, "circle", { class: "r2", cx: x, cy: y, r: r + 20 });
  const bits = toBinary(ch).join("");
  [...bits].forEach((bit, n) => {
    const a = (n / bits.length) * 2 * Math.PI - Math.PI / 2;
    const at = (d) => `${(x + d * Math.cos(a)).toFixed(1)} ${(y + d * Math.sin(a)).toFixed(1)}`;
    if (bit === "1") shape(g, "path", { class: "bit", d: `M${at(r + 3)}L${at(r + 14)}` });
    else {
      const [cx, cy] = at(r + 7).split(" ");
      shape(g, "circle", { class: "zero", cx, cy, r: 1.8 });
    }
  });
  const many = cells?.length ?? 0;
  cells?.forEach((dots, c) => {
    const cx = x + (c - (many - 1) / 2) * 19;
    for (const d of String(dots)) {
      shape(g, "circle", { class: "pip", cx: cx + (d > 3 ? 4.5 : -4.5), cy: y - 10 + ((d - 1) % 3) * 10, r: 3.4 });
    }
  });
  shape(g, "text", { x, y: y + 72 }).textContent = ch;
}

function layOut() {
  const width = $("glyphs").clientWidth;
  rowLength = Math.max(3, Math.min(12, Math.floor(width / (width < 600 ? 84 : 78))));
  const braille = toBraille(words);
  const rows = Math.ceil(words.length / rowLength);
  const wide = (rows > 1 ? rowLength : words.length) * STEP;
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", `0 0 ${wide} ${rows * ROW - 10}`);
  svg.style.maxWidth = `${wide * 1.15}px`;
  for (let row = 0; row < rows; row++) {
    const y = row * ROW + 62;
    const part = words.slice(row * rowLength, (row + 1) * rowLength);
    // The thread runs between the letters, not through them.
    part.forEach((ch, c) => {
      if (c) shape(svg, "path", { class: "axis", d: `M${c * STEP - 5} ${y}h10` });
      drawLetter(svg, ch, braille[row * rowLength + c], c * STEP + 50, y, row * rowLength + c);
    });
  }
  $("glyphs").replaceChildren(svg);
}

function write(text) {
  words = [...text];
  const braille = toBraille(words);
  layOut();
  $("out-text").textContent = text;
  $("out-braille").textContent = words.map((ch, i) => ch === " " ? " " : braille[i] ? braille[i].map(cell).join("") : "\uFFFD").join("");
  $("out-binary").textContent = words.flatMap(toBinary).join(" ");
  return words.filter((_, i) => !braille[i]);
}

$("writer").hidden = false;
$("writer").addEventListener("submit", (e) => {
  e.preventDefault();
  const text = $("words").value.trim();
  if (!text) {
    $("status").textContent = "Type a word first, then choose Draw.";
    $("words").focus();
    return;
  }
  const missed = write(text);
  $("status").textContent = `Drew ${text}. The Braille and binary follow the drawing.` +
    (missed.length ? ` No Braille here for ${[...new Set(missed)].join(" ")}.` : "");
});
write("just a geek");

let lastWidth = $("glyphs").clientWidth;
new ResizeObserver(([entry]) => {
  if (Math.abs(entry.contentRect.width - lastWidth) < 2) return;
  lastWidth = entry.contentRect.width;
  layOut();
}).observe($("glyphs"));

/* ---------- Contact details ----------
   Scrambled so they never appear as text in any file. This stops harvesters
   that read pages without pressing buttons. It is not encryption. */
const unscramble = (codes) => String.fromCharCode(...codes.map((n, i) => n ^ (i % 7 + 73)));
const CONTACT = [
  { label: "Call ", scheme: "tel:", text: [97, 115, 123, 123, 100, 110, 124, 121, 123, 102, 123, 126, 126, 125], link: [98, 123, 114, 124, 122, 125, 127, 120, 125, 120, 124, 127] },
  { label: "Email ", scheme: "mailto:", text: [45, 37, 37, 35, 59, 47, 33, 103, 61, 36, 62, 63, 43, 35, 37, 10, 33, 57, 62, 58, 98, 40, 103, 44, 41, 40, 37, 97, 42, 37, 38], link: [45, 37, 37, 35, 59, 47, 33, 103, 61, 36, 62, 63, 43, 35, 37, 10, 33, 57, 62, 58, 98, 40, 103, 44, 41, 40, 37, 97, 42, 37, 38] },
];

$("reveal").hidden = false;
$("show").addEventListener("click", () => {
  for (const item of CONTACT) {
    const a = document.createElement("a");
    a.href = item.scheme + unscramble(item.link);
    a.textContent = item.label + unscramble(item.text);
    const li = document.createElement("li");
    li.append(a);
    $("details").append(li);
  }
  $("reveal").hidden = true;
  $("print-note").hidden = true;
  $("details").hidden = false;
  $("details").querySelector("a").focus();
});
