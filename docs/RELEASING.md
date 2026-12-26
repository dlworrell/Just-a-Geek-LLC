<!--
SPDX-FileCopyrightText: Donovan Worrell

SPDX-License-Identifier: Apache-2.0
Catalyst-File-ID: urn:uuid:610c5460-1b56-4281-a57e-446e39223d30
-->

# Releasing

This repository follows [Catylist ADR-0013](https://github.com/dlworrell/Catylist/blob/main/docs/adr/ADR-0013-daily-fitment-and-release-branches.md):
work moves through three protected branches, and a release is published only
after the owner approves it.

## Branches

| Branch | Holds | Changes by |
|---|---|---|
| `dev-daily` | Daily work: fixes and current issues | Pull request from a topic branch (`fix/<issue>-<slug>`, `feat/<slug>`, `docs/<slug>`) cut from `dev-daily` |
| `fitment` | Promoted work while AEMS reviews and tests it | Promotion pull request `dev-daily` → `fitment`, opened by `catylist-ring-0` |
| `main` (default) | Released work only | Release candidate pull request `fitment` → `main`, opened by `catylist-ring-0` |

All three refuse deletion, force pushes and direct pushes, and accept only
signed commits and merge commits (Catylist ADR-0006). The `fitment/source`
check fails a pull request into `fitment` whose head is not `dev-daily`, and
one into `main` whose head is not `fitment`.

## How a change reaches a release

1. **Merge into `dev-daily`.** Open a pull request from your topic branch; CI
   and ring-0 run on it.
2. **Promotion.** When `dev-daily` is ahead of `fitment` and green, the AEMS
   fitment cycle (every 30 minutes) opens the promotion pull request. The
   owner merges it.
3. **Fitment review.** AEMS reviews what reached `fitment` and files each
   finding as an issue labelled `fitment` and its severity. Fix it on
   `fix/<issue>-<slug>` into `dev-daily` with `Fixes #<issue>` in the commit
   message, one `Fixes #N` line per issue. The AEMS fitment cycle closes the
   issue, not GitHub: on its first run after that commit reaches `fitment`
   (runs are every 30 minutes), it comments naming the commit and closes the
   issue as completed. GitHub's own closing keywords act only when a commit
   reaches the default branch (`main`), which here is release time. If a
   finding is wrong, say why on the issue; the owner closes it as not
   planned. AEMS documents the rules under "What closes a fitment issue" in
   [fitment-cycle.md](https://github.com/dlworrell/AEMS/blob/main/docs/engineering/fitment-cycle.md).
   The `fitment` check fails while any test check fails or a `blocker` or
   `major` fitment issue is open.
4. **Release candidate.** When the `fitment` check passes, AEMS opens the
   release candidate pull request `fitment` → `main`. The owner merges it.
   Merging it also publishes the website, as described below.
5. **Publish.** The owner runs the **Release** workflow
   (`.github/workflows/release.yml`) on `main`:
   [Actions → Release → Run workflow](https://github.com/dlworrell/Just-a-Geek-LLC/actions/workflows/release.yml),
   branch `main`, version such as `0.1.0` (no leading `v`; `0.1.0-rc.1` makes
   a pre-release).
6. **Approve.** The `publish` job waits at the `release` environment. Open the
   run, choose **Review deployments**, tick `release` and **Approve and
   deploy**. Only then is the `v<version>` tag created on the tested commit,
   with a GitHub release and generated notes.

The workflow refuses before publishing if:

- it was dispatched from a branch other than `main`, or the version is malformed;
- the release tag already exists, or `git ls-remote` fails and cannot establish
  whether it exists. The workflow does not treat a failed lookup as an absent
  tag. If the lookup failed, resolve the network or access error and rerun;
- a check run on the selected `main` commit is incomplete or did not conclude
  `success`, `neutral`, or `skipped`; a latest commit status is not
  `success` (including `pending`); or no independent check runs or commit
  statuses are available. The Release workflow's own check runs are excluded
  by run ID. Wait for pending checks or statuses, resolve failures, and then
  rerun the Release workflow.

## Publishing the website

Every change to `main` runs the **Publish website** workflow
(`.github/workflows/publish-site.yml`). Merging the release candidate is the
approval ([ADR-0001](adr/ADR-0001-publish-website-from-main.md)), and the version
tag in steps 5 and 6 is separate. The workflow runs the
site tests, then `tools/publish_site.py`:

- connects to the host by FTP over TLS and refuses an unencrypted or
  unrecognised server;
- stops unless the folder it opens holds this site's home page;
- reads every live file and uploads only those that differ from `public/`. Each
  upload is read back and compared before it replaces the live file;
- never deletes a live file. Remove a retired page by hand in cPanel;
- never changes the live `.htaccess`, where cPanel keeps its own lines. When
  `public/.htaccess` changes, the run warns, and the owner copies the rules in.

`main` is the source of the site. A file uploaded by hand is replaced at the next
run unless the same change is on `main`.

If a run fails, GitHub emails the person who merged. Open the run, read the red
line, then choose **Re-run failed jobs**. Running it again is safe: a run
for an older commit uploads nothing once `main` has moved on. A failed run
also holds the Release workflow until it passes. A run removes its own temporary
file when an upload arrives damaged. If the connection drops first, a file whose name
ends in `.publishing` can stay in `public_html`. The next run that uploads the same file
replaces it; otherwise delete it in cPanel. To undo a publish, revert the
change through the same three branches, or upload the older file in cPanel and
then revert.

### One-time setup: the `website` environment

1. In cPanel, under **FTP Accounts**, add an account whose directory is exactly
   `public_html`, with its own strong password. An account that opens in the folder
   above also works: the job goes into `public_html` and touches nothing else. Its
   sign-in could reach the rest of the hosting account, though, so `public_html` is safer.
2. In <https://github.com/dlworrell/Just-a-Geek-LLC/settings/environments>, make an
   environment named `website`. Under **Deployment branches and tags**, allow only
   `main`.
3. In that environment, add the secrets `FTP_USERNAME` (the full name, such as
   `name@just-a-geek.com`) and `FTP_PASSWORD`.

To change the password, change it in cPanel and then in the secret. If GoDaddy moves
the account to another data centre, the certificate name in the workflow
(`FTP_TLS_NAME`) must change too.

## One-time setup: the `release` environment

The approval in step 6 depends on the `release` environment at
<https://github.com/dlworrell/Just-a-Geek-LLC/settings/environments>. It should have:

- **Required reviewers:** the repository owner;
- **Prevent self-review:** off (a single-owner repository has no one else to
  approve);
- **Deployment branches and tags:** selected branches, `main` only.

AEMS's **Apply Catylist Rulesets** workflow creates and checks this setup for
every repository in AEMS `config/fitment.json`. Without the environment,
`publish` runs without waiting for approval, so check it before the first
release.
