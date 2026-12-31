// SPDX-FileCopyrightText: Donovan Worrell
//
// SPDX-License-Identifier: Apache-2.0

// Opens a picture larger on the page. Without this file each link opens the picture itself.
const viewer = document.getElementById('viewer');
const image = document.getElementById('view-image');
const title = document.getElementById('view-title');
const count = document.getElementById('view-count');
let pieces = [];
let at = 0;

function show(index) {
  at = (index + pieces.length) % pieces.length;
  const link = pieces[at];
  image.removeAttribute('src');
  image.src = link.href;
  image.alt = link.closest('figure').querySelector('img').alt;
  title.textContent = link.textContent;
  count.textContent = `${at + 1} of ${pieces.length}`;
}

for (const link of document.querySelectorAll('.pieces a')) {
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || !viewer.showModal) return;
    event.preventDefault();
    pieces = [...link.closest('.pieces').querySelectorAll('a')];
    show(pieces.indexOf(link));
    viewer.showModal();
  });
}

document.getElementById('view-back').addEventListener('click', () => show(at - 1));
document.getElementById('view-next').addEventListener('click', () => show(at + 1));
document.getElementById('view-close').addEventListener('click', () => viewer.close());
viewer.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') show(at - 1);
  if (event.key === 'ArrowRight') show(at + 1);
});
// Land on the picture last seen, not the one first opened.
viewer.addEventListener('close', () => pieces[at].focus());

// Starting one film pauses the others, so their music never overlaps.
const films = document.querySelectorAll('.films video');
for (const film of films) {
  film.addEventListener('play', () => films.forEach(other => other !== film && other.pause()));
}
