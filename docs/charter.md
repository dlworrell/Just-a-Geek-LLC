<!--
SPDX-FileCopyrightText: Donovan Worrell

SPDX-License-Identifier: Apache-2.0
-->

# Website charter

Status: Proposed
Owner: Donovan Worrell

This charter gathers what the site, its README and its decision records already
say. It adds no new promise. Where it differs from them, they win.

## Purpose

just-a-geek.com catalogues Donovan's work, makes it more accessible to people who
care to look, and serves as a working laboratory. (Source: the Welcome section of
[the main page](../public/index.html).)

## Audience

- People who may want to work with Just a Geek, LLC and need to get in touch.
- People interested in the projects: the phonon paper, the GPU kernels, the cooling
  controller, the election tool, and the art.
- Family and friends, who have their own plain explanation of the paper.
- Readers and listeners who use voice control, a screen reader, a Braille display or
  dyslexia-friendly text. They are part of every group above, not a separate edition.

## What the site is

- Static HTML, CSS and JavaScript in `public/`, with no build step. One PHP file counts
  public GitHub commits, and the page still works without it.
- No accounts, forms, payments, advertising or visitor tracking.
- No requests from the browser to other sites.

## Who owns the content

| Content | Owner and terms |
|---|---|
| Text, code and drawings made for the site | Donovan Worrell, under the [Apache License 2.0](../LICENSES/Apache-2.0.txt) where a file says so |
| Fonts | Their authors, under the [SIL Open Font License 1.1](../LICENSES/OFL-1.1.txt) |
| Art and photographs | Donovan Worrell. No open license is stated for them |
| Rebuilt cloth in `navy.jpg`, and the film music | Public domain, as the [README](../README.md) records |
| Client names and quotes | Quoted from the JAG company resume |

## Out of scope

- A shop, a blog engine, a content management system or anything needing a database.
- Contact details in plain text, mailing addresses, and unedited uploads. The README
  has the rules.
- The projects themselves. Each lives in its own repository.

## Releases

Changes reach the site through the three branches in [RELEASING.md](RELEASING.md).
Merging a release candidate into `main` publishes it
([ADR-0001](adr/ADR-0001-publish-website-from-main.md)). The hosting facts and what is
still unknown are in [hosting.md](hosting.md). What a preview must pass is in
[preview.md](preview.md).

## Not decided yet

Only the owner can answer these. Nothing waits for them today.

1. Should the art and photographs carry a stated license or an "all rights reserved"
   line on the About page?
2. Who can renew the domain and the hosting if the owner is unavailable?
3. When does the site stop calling itself "the first sketch"?
