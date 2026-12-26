#!/usr/bin/env python3
# SPDX-FileCopyrightText: Donovan Worrell
#
# SPDX-License-Identifier: Apache-2.0
"""Publish public/ to the web host over encrypted FTP.

Reads each live file, and uploads only those that differ from the repository.
An upload goes to a temporary name, is read back and compared, and only then
takes the place of the live file, so visitors never see half a file.

It deletes only its own temporary files, never a live file, and it never changes the live .htaccess, because
cPanel keeps its own lines there. It warns when the two have drifted apart.

Needs FTP_HOST, FTP_TLS_NAME, FTP_USERNAME and FTP_PASSWORD in the environment.
"""
import ftplib
import io
import os
import pathlib
import ssl
import sys
import time
import urllib.request

PUBLIC = pathlib.Path(__file__).resolve().parent.parent / "public"
SITE = "https://just-a-geek.com/"
WEB_ROOT = "public_html"
SITE_MARK = b"<title>Just a Geek, LLC</title>"
KEEP_LIVE = ".htaccess"
SUFFIX = ".publishing"
ATTEMPTS = 3


class PublishError(Exception):
    """A problem that trying again won't fix."""


class SecureFTP(ftplib.FTP_TLS):
    """FTP over TLS that checks the certificate against tls_name.

    The host's certificate names GoDaddy's servers, not this domain. Data
    connections resume the control connection's session, as many servers ask.
    """

    def __init__(self, host, tls_name, timeout=60):
        super().__init__(context=ssl.create_default_context(), timeout=timeout)
        self.connect(host, 21)
        self.host = tls_name  # ftplib checks certificates against self.host

    def ntransfercmd(self, cmd, rest=None):
        conn, size = ftplib.FTP.ntransfercmd(self, cmd, rest)
        if self._prot_p:
            conn = self.context.wrap_socket(
                conn, server_hostname=self.host, session=self.sock.session)
        return conn, size


def read(ftp, name):
    """The live file's bytes, or None when there is no such file."""
    data = io.BytesIO()
    try:
        ftp.retrbinary(f"RETR {name}", data.write)
    except ftplib.error_perm as error:
        if str(error).startswith("550"):
            return None
        raise
    return data.getvalue()


def enter_site(ftp):
    """Go to the live site's folder, or stop when it can't be recognised.

    An account may start in public_html or in the folder that holds it. Every
    later name is relative to this folder, so nothing outside it is touched.
    """
    try:
        ftp.cwd(WEB_ROOT)
    except ftplib.error_perm as error:
        if not str(error).startswith("550"):
            raise
    if SITE_MARK not in (read(ftp, "index.html") or b""):
        raise PublishError(
            "The FTP account does not open in public_html or the folder above it, or the "
            "home page there is not this site's. Nothing was uploaded. Check the "
            "account's directory in cPanel.")


def make_folders(ftp, name):
    for folder in reversed(pathlib.PurePosixPath(name).parents[:-1]):
        try:
            ftp.mkd(str(folder))
        except ftplib.error_perm:
            pass  # It exists. If it could not be made, the upload fails next.


def replace(ftp, name, data):
    temporary = name + SUFFIX
    ftp.storbinary(f"STOR {temporary}", io.BytesIO(data))
    if read(ftp, temporary) != data:
        try:
            ftp.delete(temporary)
        except ftplib.error_perm:
            pass  # The upload is the problem to report. The next run writes over it.
        raise OSError(f"{name} arrived damaged; the live copy was left alone")
    ftp.rename(temporary, name)


def site_files(public):
    """Every file to publish. Pages come last, after the files they use."""
    names = [p.relative_to(public).as_posix() for p in public.rglob("*") if p.is_file()]
    names = [n for n in names if n != KEEP_LIVE]
    return sorted(names, key=lambda n: (n.endswith(".html"), n))


def publish(ftp, public, log=print):
    """Make the live files match public. Returns (changed names, warnings)."""
    enter_site(ftp)
    changed = []
    for name in site_files(public):
        data = (public / name).read_bytes()
        live = read(ftp, name)
        if live == data:
            continue
        if live is None:
            make_folders(ftp, name)
        replace(ftp, name, data)
        changed.append(name)
        log(f"{'added' if live is None else 'updated'} {name}")

    warnings = []
    rules = (public / KEEP_LIVE).read_text().strip()
    live = read(ftp, KEEP_LIVE)
    if live is None or rules not in live.decode("utf-8", "replace").replace("\r\n", "\n"):
        warnings.append(
            "The live .htaccess lacks the rules in public/.htaccess. This job never "
            "changes it. Copy the new rules in by hand and keep cPanel's own lines.")
    return changed, warnings


def seen_by_visitors(public):
    """Whether the public address already serves the new home page."""
    request = urllib.request.Request(
        SITE, headers={"User-Agent": "just-a-geek-publish", "Cache-Control": "no-cache"})
    try:
        with urllib.request.urlopen(request, timeout=30) as answer:
            return answer.read() == (public / "index.html").read_bytes()
    except OSError:
        return False


def connect():
    names = ("FTP_HOST", "FTP_TLS_NAME", "FTP_USERNAME", "FTP_PASSWORD")
    missing = [n for n in names if not os.environ.get(n)]
    if missing:
        raise PublishError(
            f"Missing {', '.join(missing)}. Add the FTP sign-in to the website "
            "environment, as docs/RELEASING.md explains. Nothing was uploaded.")
    host, tls_name, user, password = (os.environ[n] for n in names)
    ftp = SecureFTP(host, tls_name)
    try:
        ftp.login(user.strip(), password)  # Sends nothing until the line is encrypted.
        ftp.prot_p()
    except ftplib.error_perm as error:
        ftp.close()
        raise PublishError(f"The host refused the FTP sign-in ({error}).") from None
    return ftp


def summary(text):
    print(text)
    path = os.environ.get("GITHUB_STEP_SUMMARY")
    if path:
        with open(path, "a", encoding="utf-8") as file:
            file.write(text + "\n\n")


def main():
    changed = []
    for attempt in range(1, ATTEMPTS + 1):
        try:
            with connect() as ftp:
                done, warnings = publish(ftp, PUBLIC)
            changed += done
            break
        except (PublishError, ftplib.error_perm) as error:
            print(f"::error::{error}")
            return 1
        except (OSError, EOFError, ftplib.Error) as error:
            print(f"Attempt {attempt} of {ATTEMPTS} stopped: {error!r}")
            if attempt == ATTEMPTS:
                print("::error::The live site may be partly updated. Run this workflow again.")
                return 1
            time.sleep(10 * attempt)
    total = len(site_files(PUBLIC))
    summary(f"All {total} files on the host match main. This run changed {len(changed)}.")
    for warning in warnings:
        print(f"::warning::{warning}")
    if not seen_by_visitors(PUBLIC):
        print("::warning::The files on the host are right, but the public address did not "
              "show this job the new home page. The host often gives automated visitors a "
              "check page instead. Open https://just-a-geek.com to be sure.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
