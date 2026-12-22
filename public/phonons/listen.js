// SPDX-FileCopyrightText: Donovan Worrell
// SPDX-License-Identifier: Apache-2.0
//
// Plays the parts of the explanation one after another. Without this file each
// part still has its own player.
(() => {
  "use strict";
  const parts = [...document.querySelectorAll(".listen audio")];
  const button = document.getElementById("play-all");
  let current = null; // the part being read in "all" mode

  function show() {
    button.textContent = current && !current.paused ? "Pause" : current ? "Keep listening" : "Listen to it all";
  }
  function stopAll() { current = null; show(); }
  function start(part) {
    current = part;
    // If the sound cannot start, go back to the first label. Being paused early is fine.
    part.play().catch((error) => { if (error.name !== "AbortError") stopAll(); });
    show();
  }

  button.addEventListener("click", () => {
    if (current && !current.paused) current.pause();
    else start(current || parts[0]);
  });
  parts.forEach((part, i) => {
    part.addEventListener("play", () => {
      parts.forEach((other) => { if (other !== part) other.pause(); });
      if (current) current = part; // choosing another part carries on from there
      show();
    });
    part.addEventListener("pause", show);
    part.addEventListener("ended", () => {
      if (part !== current) return;
      if (parts[i + 1]) { parts[i + 1].currentTime = 0; start(parts[i + 1]); } else stopAll();
    });
  });
  document.getElementById("all").hidden = false;
})();
