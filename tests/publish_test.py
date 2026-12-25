# SPDX-FileCopyrightText: Donovan Worrell
#
# SPDX-License-Identifier: Apache-2.0
"""Checks tools/publish_site.py against a pretend host. Run: python3 tests/publish_test.py"""
import contextlib
import ftplib
import io
import os
import pathlib
import sys
import tempfile
import unittest
from unittest import mock

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent / "tools"))
import publish_site as site  # noqa: E402

RULES = b"Options -Indexes\n"


class Host:
    """Holds files in memory and refuses what a real FTP server refuses."""

    def __init__(self, files, damage=False):
        self.files, self.damage = dict(files), damage
        self.folders = {str(p) for f in files for p in pathlib.PurePosixPath(f).parents}
        self.folders.add(".")
        self.renamed = []

    def retrbinary(self, command, write):
        name = command.removeprefix("RETR ")
        if name not in self.files:
            raise ftplib.error_perm("550 No such file")
        write(self.files[name])

    def storbinary(self, command, source):
        name = command.removeprefix("STOR ")
        if str(pathlib.PurePosixPath(name).parent) not in self.folders:
            raise ftplib.error_perm("553 No such folder")
        self.files[name] = source.read()[: -1 if self.damage else None]

    def mkd(self, name):
        if name in self.folders:
            raise ftplib.error_perm("550 File exists")
        if str(pathlib.PurePosixPath(name).parent) not in self.folders:
            raise ftplib.error_perm("550 No such folder")
        self.folders.add(name)

    def rename(self, old, new):
        self.files[new] = self.files.pop(old)
        self.renamed.append(new)


class Publish(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.public = pathlib.Path(folder.name)
        self.wanted = {"index.html": b"new page", "a/b/art.jpg": b"\x00\xff\r\n", "main.js": b"same"}
        for name, data in {**self.wanted, ".htaccess": RULES}.items():
            path = self.public / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(data)
        self.live = {"index.html": b"old page", "main.js": b"same",
                     "mine.txt": b"not in the repository", ".htaccess": RULES + b"# cPanel\n"}

    def run_publish(self, host):
        return site.publish(host, self.public, log=lambda _: None)

    def test_uploads_only_what_differs_and_keeps_the_rest(self):
        host = Host(self.live)
        changed, warnings = self.run_publish(host)
        self.assertEqual(changed, ["a/b/art.jpg", "index.html"])  # The page goes last.
        self.assertEqual(host.renamed, changed)
        self.assertEqual(host.files, {**self.live, **self.wanted})
        self.assertEqual(warnings, [])
        self.assertEqual(self.run_publish(host), ([], []))

    def test_warns_about_htaccess_but_never_changes_it(self):
        for live in (b"# only cPanel\n", None):
            host = Host({**self.live, ".htaccess": live} if live else
                        {k: v for k, v in self.live.items() if k != ".htaccess"})
            _, warnings = self.run_publish(host)
            self.assertEqual(len(warnings), 1)
            self.assertEqual(host.files.get(".htaccess"), live)

    def test_refuses_an_account_that_starts_somewhere_else(self):
        host = Host({"public_html/index.html": b"old page"})
        before = dict(host.files)
        with self.assertRaises(site.PublishError):
            self.run_publish(host)
        self.assertEqual(host.files, before)

    def test_a_damaged_upload_leaves_the_live_file_alone(self):
        host = Host(self.live, damage=True)
        with self.assertRaises(OSError):
            self.run_publish(host)
        self.assertEqual(host.files["index.html"], b"old page")
        self.assertEqual(host.renamed, [])

    def test_missing_sign_in_fails_with_a_plain_message(self):
        output = io.StringIO()
        with mock.patch.dict(os.environ, {}, clear=True), contextlib.redirect_stdout(output):
            self.assertEqual(site.main(), 1)
        self.assertIn("FTP_PASSWORD", output.getvalue())

    def test_the_real_site_is_publishable(self):
        names = site.site_files(site.PUBLIC)
        self.assertIn("index.html", names)
        self.assertNotIn(".htaccess", names)


if __name__ == "__main__":
    unittest.main()
