# SPDX-FileCopyrightText: Donovan Worrell
#
# SPDX-License-Identifier: Apache-2.0
"""Checks tools/publish_site.py against a pretend host. Run: python3 tests/publish_test.py"""
import contextlib
import ftplib
import io
import os
import pathlib
import ssl
import sys
import tempfile
import unittest
from unittest import mock

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent / "tools"))
import publish_site as site  # noqa: E402

RULES = b"Options -Indexes\n"
OLD, NEW = (site.SITE_MARK + word for word in (b"old page", b"new page"))


class Host:
    """Holds files in memory and refuses what a real FTP server refuses."""

    def __init__(self, files, damage=False, keeps=False):
        self.files, self.damage, self.keeps = dict(files), damage, keeps
        self.folders = {str(p) for f in files for p in pathlib.PurePosixPath(f).parents}
        self.folders.add(".")
        self.renamed = []
        self.outside = getattr(self, "outside", {})

    def cwd(self, name):
        """Go into a folder. As on a real server, the rest is then out of view."""
        inside = {f: d for f, d in self.files.items() if f.startswith(name + "/")}
        if not inside:
            raise ftplib.error_perm("550 No such folder")
        self.outside = {f: d for f, d in self.files.items() if f not in inside}
        self.__init__({f.removeprefix(name + "/"): d for f, d in inside.items()},
                      self.damage, self.keeps)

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

    def delete(self, name):
        if self.keeps:
            raise ftplib.error_perm("550 Permission denied")
        del self.files[name]

    def rename(self, old, new):
        self.files[new] = self.files.pop(old)
        self.renamed.append(new)


class Publish(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.public = pathlib.Path(folder.name)
        self.wanted = {"index.html": NEW, "a/b/art.jpg": b"\x00\xff\r\n", "main.js": b"same"}
        for name, data in {**self.wanted, ".htaccess": RULES}.items():
            path = self.public / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(data)
        self.live = {"index.html": OLD, "main.js": b"same",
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

    def test_goes_into_public_html_from_the_folder_above(self):
        around = {"index.html": b"not the site", "mail/new": b"private", ".htaccess": b"outer"}
        host = Host({**around, **{f"public_html/{n}": d for n, d in self.live.items()}})
        changed, warnings = self.run_publish(host)
        self.assertEqual(changed, ["a/b/art.jpg", "index.html"])
        self.assertEqual(warnings, [])
        self.assertEqual(host.files, {**self.live, **self.wanted})
        self.assertEqual(host.outside, around)

    def test_refuses_a_folder_that_is_not_the_live_site(self):
        for files in ({"mail/new": b"private"}, {"index.html": b"another site"},
                      {"index.html": OLD, "public_html/index.html": b"another site"},
                      {"index.html": OLD, "public_html/cgi-bin/x": b""}):
            host = Host(files)
            with self.assertRaises(site.PublishError):
                self.run_publish(host)
            kept = {**host.outside, **{(f"public_html/{n}" if host.outside else n): d
                                       for n, d in host.files.items()}}
            self.assertEqual(kept, files)
            self.assertEqual(host.renamed, [])

    def test_a_damaged_upload_leaves_the_live_file_alone(self):
        for keeps in (False, True):
            host = Host(self.live, damage=True, keeps=keeps)
            with self.assertRaisesRegex(OSError, "arrived damaged"):
                self.run_publish(host)
            left = {n: d for n, d in host.files.items() if not n.endswith(site.SUFFIX)}
            self.assertEqual(left, self.live)
            # The damaged copy is removed too, unless the host refuses.
            self.assertEqual(len(host.files) - len(left), int(keeps))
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
        # The next run knows the live site by this title. Change both together.
        self.assertIn(site.SITE_MARK, (site.PUBLIC / "index.html").read_bytes())


class Main(unittest.TestCase):
    """main() tries again after a dropped connection, and only then."""

    def run_main(self, *connections, published=(["index.html"], [])):
        output = io.StringIO()
        with mock.patch.object(site, "connect", side_effect=connections) as connect, \
                mock.patch.object(site, "publish", return_value=published), \
                mock.patch.object(site, "seen_by_visitors", return_value=True), \
                mock.patch.object(site.time, "sleep") as sleep, \
                mock.patch.dict(os.environ, {}, clear=True), \
                contextlib.redirect_stdout(output):
            code = site.main()
        return code, connect.call_count, [c.args[0] for c in sleep.call_args_list], output.getvalue()

    def test_tries_again_after_a_dropped_connection(self):
        for error in (OSError("reset"), EOFError(), ftplib.error_temp("421 Busy")):
            code, tries, waits, output = self.run_main(error, mock.MagicMock())
            self.assertEqual((code, tries, waits), (0, 2, [10]))
            self.assertIn("This run changed 1.", output)
            self.assertNotIn("::error::", output)

    def test_gives_up_after_the_last_attempt(self):
        code, tries, waits, output = self.run_main(*[OSError("reset")] * site.ATTEMPTS)
        self.assertEqual((code, tries, waits), (1, 3, [10, 20]))
        self.assertIn("::error::The live site may be partly updated", output)

    def test_does_not_try_again_when_that_cannot_help(self):
        for error in (site.PublishError("wrong folder"), ftplib.error_perm("550 No")):
            code, tries, waits, output = self.run_main(error)
            self.assertEqual((code, tries, waits), (1, 1, []))
            self.assertIn("::error::", output)


class Certificate(unittest.TestCase):
    """Both connections check the certificate against tls_name, not the domain."""

    def setUp(self):
        self.context = mock.MagicMock(protocol=ssl.PROTOCOL_TLS_CLIENT)
        with mock.patch.object(site.ssl, "create_default_context", return_value=self.context) as make, \
                mock.patch.object(site.SecureFTP, "connect") as connect:
            self.ftp = site.SecureFTP("ftp.example.test", "tls.example.test")
        make.assert_called_once_with()  # The defaults verify the certificate and the name.
        connect.assert_called_once_with("ftp.example.test", 21)

    def test_the_sign_in_waits_for_a_checked_connection(self):
        plain, steps = mock.Mock(), []
        self.ftp.sock = plain
        self.context.wrap_socket.side_effect = lambda *a, **k: steps.append("TLS") or mock.MagicMock()
        with mock.patch.object(self.ftp, "voidcmd", side_effect=steps.append), \
                mock.patch.object(site.ftplib.FTP, "login", lambda *a: steps.append("sign in")):
            self.ftp.login("name", "word")
        self.context.wrap_socket.assert_called_once_with(plain, server_hostname="tls.example.test")
        self.assertEqual(steps, ["AUTH TLS", "TLS", "sign in"])

    def test_a_refused_certificate_stops_the_sign_in(self):
        self.ftp.sock = mock.Mock()
        self.context.wrap_socket.side_effect = ssl.SSLCertVerificationError("wrong name")
        with mock.patch.object(self.ftp, "voidcmd"), \
                mock.patch.object(site.ftplib.FTP, "login") as login, \
                self.assertRaises(ssl.SSLCertVerificationError):
            self.ftp.login("name", "word")
        login.assert_not_called()

    def test_file_transfers_are_checked_and_resume_the_session(self):
        control, data = mock.Mock(), mock.Mock()
        self.ftp.sock, self.ftp._prot_p = control, True
        with mock.patch.object(site.ftplib.FTP, "ntransfercmd", return_value=(data, 5)):
            conn, size = self.ftp.ntransfercmd("RETR index.html")
        self.context.wrap_socket.assert_called_once_with(
            data, server_hostname="tls.example.test", session=control.session)
        self.assertEqual((conn, size), (self.context.wrap_socket.return_value, 5))


if __name__ == "__main__":
    unittest.main()
