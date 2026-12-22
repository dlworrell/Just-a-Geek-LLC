// SPDX-FileCopyrightText: Donovan Worrell
// SPDX-License-Identifier: Apache-2.0
//
// Plays the parts of the explanation one after another. Without this file each
// part still has its own player.
(() => {
  "use strict";
  const parts = [...document.querySelectorAll(".listen audio")];
  const button = document.getElementById("play-all");
  const status = document.getElementById("all-status");
  let current = null; // the part being read in "all" mode

  function show() {
    button.textContent = current && !current.paused ? "Pause" : current ? "Keep listening" : "Listen to it all";
  }
  // A browser can keep a "not found" answer, so ask for a fresh copy next time.
  function failed(part) {
    part.src = `${part.getAttribute("src").split("?")[0]}?again=${Date.now()}`;
    status.textContent = "The sound could not start. Please press the button again.";
    stopAll();
  }
  function stopAll() { current = null; show(); }
  function start(part) {
    current = part;
    status.textContent = "";
    // If the sound cannot start, go back to the first label. Being paused early is fine.
    part.play().catch((error) => { if (error.name !== "AbortError") failed(part); });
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
