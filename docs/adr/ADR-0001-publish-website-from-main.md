# ADR-0001: Publish the website from main

Status: Accepted
Date: 2026-12-25

## Context

The website is the contents of `public/`, served from a cPanel host. Zips
uploaded by hand let the live site drift from `main`: on this date the live site
was ahead of it. The host also keeps its own lines in the live `.htaccess`.
Catylist ADR-0013 covers approval of version tags and GitHub releases, not when
the live site changes.

## Decision

The owner's merge of a release candidate into `main` is the approval to publish
the website. Version tags and GitHub releases keep their separate approval.

Each change to `main` runs the site tests, checks that the commit is still the
head of `main`, and uploads the files that differ over FTP with verified TLS.
Each upload is read back before it replaces the live file. The job never deletes
a live file or changes the live `.htaccess`. The job works
only inside `public_html`, and stops if this site's home page is not there. The
FTP sign-in is kept in a GitHub environment that only `main` may use.

## Alternatives

- **Keep uploading by hand.** No sign-in is stored on GitHub, but nothing makes
  the live site match the reviewed files.
- **Publish when a version is approved.** The site would match a tag, but every
  correction would wait for a versioned release.

## Consequences

- The live site can change before a version is tagged.
- A run that fails partway leaves some files new and some old until it is run
  again. It also holds the Release workflow.
- The owner removes retired pages and copies `.htaccess` changes by hand.
- If the FTP account opens above `public_html`, a leaked sign-in could reach the rest
  of the hosting account. Limiting the account to `public_html` removes that risk.
- Setup and recovery are in [Publishing the website](../RELEASING.md#publishing-the-website).
