<!--
SPDX-FileCopyrightText: Donovan Worrell

SPDX-License-Identifier: Apache-2.0
-->

# Domain and hosting

What is known about where the site runs, as of 2026-12-26, and a way to keep it
running without a new subscription. This page records facts. It buys and changes
nothing.

## Inventory

| Item | What is known | Evidence |
|---|---|---|
| Domain | `just-a-geek.com`, in use | [publish-site.yml](../.github/workflows/publish-site.yml) |
| Host | GoDaddy shared hosting with cPanel. The site is the `public_html` folder | [RELEASING.md](RELEASING.md#publishing-the-website) |
| Server | Apache, which reads `.htaccess`, and PHP for one file | [.htaccess](../public/.htaccess), [activity.php](../public/activity.php) |
| Publishing | GitHub Actions, by FTP over TLS, when `main` changes | [ADR-0001](adr/ADR-0001-publish-website-from-main.md) |
| Sign-in | Two secrets in the GitHub environment `website`, usable only from `main` | [RELEASING.md](RELEASING.md#one-time-setup-the-website-environment) |
| Copy of the site | The repository holds every published file except cPanel's own lines in `.htaccess` | `public/` |

## Not recorded here

The owner can see these in the GoDaddy account. Keep the answers there, not in this
public repository.

- Renewal dates and prices for the domain and the hosting plan.
- Whether both renew automatically, and with which payment method.
- Other domains or sites on the same plan, and whether email depends on it.
- Whether the host makes backups.

## Proposal: no new subscription

1. **Stay on the current plan.** It already serves everything the site uses.
   Publishing uses GitHub Actions, which GitHub documents as
   [free for public repositories](https://docs.github.com/en/billing/concepts/product-billing/github-actions)
   on its standard runners.
2. **If the plan ends or its price is not worth it,** the static pages could move to
   GitHub Pages, which is also available for public repositories. The domain renewal
   would still be needed. Three things would change: `activity.php` would not run, so
   the page would keep its dated figures; `.htaccess` would not apply, so only
   `robots.txt` would turn crawlers away; and publishing would need a new workflow.
3. Moving is a separate decision. It would need its own decision record and the
   owner's approval, because it changes DNS.
