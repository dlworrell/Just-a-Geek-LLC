// SPDX-FileCopyrightText: Donovan Worrell
//
// SPDX-License-Identifier: Apache-2.0
//
// The three project demonstrations. Nothing moves until someone presses a button.
"use strict";

{
  const byId = (id) => document.getElementById(id);

  /* ---------- Feature picker: the strip of drawings chooses the big one ---------- */
  const picks = [...document.querySelectorAll("#thumbs button")];
  const show = (id) => picks.forEach((pick) => {
    const on = pick.dataset.stage === id;
    pick.setAttribute("aria-pressed", on);
    byId(pick.dataset.stage).hidden = !on;
  });
  picks.forEach((pick) => pick.addEventListener("click", () => show(pick.dataset.stage)));
  byId("thumbs").hidden = false;
  show("crystal");

  /* ---------- Crystal: every atom keeps to its own straight track ----------
     The three axes of the cage move a third of a cycle apart. Mirroring the
     pattern reverses the order in which they follow each other. */
  const ANGLES = [90, 30, -30, -90, 210, 150];
  const AXIS = [0, 1, 2, 0, 1, 2]; // opposite atoms share an axis
  const atoms = [...document.querySelectorAll("#crystal .atom")];
  const patternName = () => (hand > 0 ? "Q plus" : "Q minus");
  let hand = 1;
  let running = false;
  let phase = 0;
  let last = 0;

  function placeAtoms() {
    atoms.forEach((atom, i) => {
      const d = 34 * Math.cos(phase + hand * AXIS[i] * 2 * Math.PI / 3);
      const a = ANGLES[i] * Math.PI / 180;
      atom.setAttribute("transform", `translate(${(d * Math.cos(a)).toFixed(1)} ${(-d * Math.sin(a)).toFixed(1)})`);
    });
  }
  function vibrate(now) {
    if (!running) return;
    phase += Math.min(now - last, 50) / 1000 * 2.4;
    last = now;
    placeAtoms();
    requestAnimationFrame(vibrate);
  }
  const say = (text) => { byId("crystal-status").textContent = text; };

  byId("crystal-play").hidden = false;
  byId("crystal-run").addEventListener("click", () => {
    running = !running;
    byId("crystal-run").textContent = running ? "Stop the vibration" : "Start the vibration";
    say(running ? `Pattern ${patternName()}. The three pairs of atoms move in turn, each in a straight line.` : "Stopped.");
    if (running) { last = performance.now(); requestAnimationFrame(vibrate); }
  });
  byId("crystal-swap").addEventListener("click", () => {
    hand = -hand;
    placeAtoms();
    say(`Pattern ${patternName()}. The pairs now take turns in the opposite order.`);
  });

  /* ---------- k_smoke, one instruction at a time ---------- */
  const BASE = 7;
  const BLOCK = 8;
  const OUT = 0x200000;
  const hex = (n) => `0x${n.toString(16)}`;
  const LINES = [
    () => "R1 = top of the stack",
    (r, n) => `R0 = ${r[0] = Math.floor(n / BLOCK)}, the block`,
    (r) => `R4 = ${r[4] = 3}`,
    (r, n) => `R3 = ${r[3] = n % BLOCK}, the seat`,
    (r) => { const b = r[0]; r[0] = b * BLOCK + r[3]; return `R0 = ${b} × ${BLOCK} + ${r[3]} = ${r[0]}, the thread number`; },
    (r) => `R3 = ${r[3] = 4}`,
    (r) => `R2 = ${hex(r[2] = OUT + 4 * r[0])}, the address`,
    (r) => `R4 = ${r[0]} × 3 + ${BASE} = ${r[4] = r[0] * 3 + BASE}`,
    (r) => `R3 = ${r[3] = 0}, because this address fits in the low half`,
    (r) => `out[${r[0]}] = ${r[4]}`,
    (r) => `Finished. Thread ${r[0]} stored ${r[4]}.`,
  ];
  const rows = [...byId("listing").children];
  let line = 0;
  let registers = [];

  function restart() {
    line = 0;
    registers = [];
    rows.forEach((row) => row.removeAttribute("aria-current"));
    byId("step").textContent = "Run next line";
    byId("step-status").textContent = "";
  }
  byId("stepper").hidden = false;
  byId("stepper").addEventListener("submit", (e) => {
    e.preventDefault();
    if (line === LINES.length) restart();
    rows[line - 1]?.removeAttribute("aria-current");
    rows[line].setAttribute("aria-current", "step");
    byId("step-status").textContent = `Line ${line + 1}: ${LINES[line](registers, Number(byId("thread").value))}`;
    line += 1;
    if (line === LINES.length) byId("step").textContent = "Run it again";
  });
  byId("again").addEventListener("click", restart);
  byId("thread").addEventListener("input", restart);

  /* ---------- Cooling controller ----------
     Same wording and timing rules as the draft firmware's status line: a
     stopped fan warns for 3 seconds, then the fault latches until cleared. */
  const fans = [1, 2, 3, 4].map((n) => byId(`fan${n}`));
  let powered = false;
  let fan2 = true;
  let timer = 0;

  const report = (text) => { byId("fan-status").textContent = text; };
  const later = (fn, ms) => { clearTimeout(timer); timer = setTimeout(fn, ms); };
  const spin = () => fans.forEach((fan, i) => fan.classList.toggle("on", powered && (i !== 1 || fan2)));
  const faulted = () => !byId("fan-clear").hidden;

  function check() {
    if (fan2) { clearTimeout(timer); report("OK fans 18000,18010,18020,18030 rpm; 8 probes fresh; buses OK"); return; }
    report("WARN fan2 0 rpm");
    later(() => { byId("fan-clear").hidden = false; report("FAULT fan2 0 rpm"); }, 3000);
  }

  byId("fan-play").hidden = false;
  byId("fan-power").addEventListener("click", () => {
    powered = !powered;
    fan2 = true;
    clearTimeout(timer);
    byId("fan-power").textContent = powered ? "Power off" : "Power on";
    byId("fan-stop").textContent = "Stop fan 2";
    byId("fan-stop").hidden = true;
    byId("fan-clear").hidden = true;
    spin();
    if (!powered) { report("Powered off."); return; }
    report("WAIT fans starting at full speed");
    later(() => { byId("fan-stop").hidden = false; check(); }, 2000);
  });
  byId("fan-stop").addEventListener("click", () => {
    fan2 = !fan2;
    byId("fan-stop").textContent = fan2 ? "Stop fan 2" : "Start fan 2";
    spin();
    if (faulted()) report(fan2 ? "FAULT fan2 0 rpm (fan 2 is back, but the fault stays until you clear it)" : "FAULT fan2 0 rpm");
    else check();
  });
  byId("fan-clear").addEventListener("click", () => {
    byId("fan-clear").hidden = true;
    byId("fan-stop").focus();
    check();
  });
}
