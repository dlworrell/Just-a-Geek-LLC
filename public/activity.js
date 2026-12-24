// SPDX-FileCopyrightText: Donovan Worrell
//
// SPDX-License-Identifier: Apache-2.0
//
// Replaces the dated GitHub figures in the page with newer ones from activity.php.
// If that file is missing or GitHub is down, the dated figures stay.
"use strict";

(async () => {
  const response = await fetch("activity.php?v=4");
  if (!response.ok || !response.headers.get("Content-Type")?.includes("json")) return;
  const { as_of, total, days, top } = await response.json();
  if (!total || !top.length) return;

  const byId = (id) => document.getElementById(id);
  const perDay = total / days.length;
  const date = new Date(`${as_of}T12:00:00Z`).toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" });
  byId("rate").textContent = perDay < 1 ? perDay.toFixed(1) : Math.round(perDay);
  byId("activity-note").textContent =
    `${total} public commits in the ${days.length} days to ${date}, on ${days.filter(Boolean).length} different days. Merges count too.`;

  const tallest = Math.max(...days);
  byId("bars").setAttribute("d", days
    .map((n, i) => (n ? `M${10 + 20 * i} 118V${118 - Math.max(2, Math.round(108 * n / tallest))}` : ""))
    .join(""));

  byId("busiest").replaceChildren(...top.map(({ repo, commits }) => {
    const row = document.createElement("li");
    const link = document.createElement("a");
    const count = document.createElement("span");
    link.href = `https://github.com/${repo}`;
    link.textContent = repo.split("/")[1];
    count.textContent = `${commits} ${commits === 1 ? "commit" : "commits"}`;
    row.append(link, " ", count);
    return row;
  }));
})().catch(() => {});
