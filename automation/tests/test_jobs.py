"""Tests of the content jobs without network, model or git. Run: python -m unittest discover -s automation/tests"""
import json
import sys
import tempfile
import unittest
from datetime import date
from pathlib import Path
from unittest import mock
from urllib.error import HTTPError

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import conferences  # noqa: E402
import feeds  # noqa: E402
import repo  # noqa: E402
import stories  # noqa: E402
import summaries  # noqa: E402
import weekly  # noqa: E402

ARXIV = """<feed xmlns="http://www.w3.org/2005/Atom"><entry>
<id>http://arxiv.org/abs/2612.31358v2</id><title>Fast
  $\\textsf{TFHE}$ gates</title><summary> We do X. </summary><published>2026-12-18T18:58:44Z</published>
<author><name>Ann Lee</name></author><author><name>Bo Ek</name></author></entry></feed>"""

EPRINT = """<OAI-PMH xmlns="http://www.openarchives.org/OAI/2.0/" xmlns:dc="http://purl.org/dc/elements/1.1/"><ListRecords>
<record><metadata><dc:identifier>https://eprint.iacr.org/2026/1834</dc:identifier><dc:title>Old, revised</dc:title>
<dc:creator>A B</dc:creator><dc:date>2026-08-30T00:54:12Z</dc:date><dc:date>2026-12-21T22:11:56Z</dc:date></metadata></record>
<record><header status="deleted"/></record></ListRecords></OAI-PMH>"""

RESULT = {"field": "FHE", "tags": ["tfhe"], "description": "A long enough sentence \u2014 with the result of it.", "body": "Body. " * 50}


def paper(i, authors=("A B",)):
    return feeds.Paper(f"arxiv-2612.0000{i}", f'Paper "{i}": a title', authors, "abs", f"https://arxiv.org/abs/2612.0000{i}", date(2026, 12, 17))


class Feeds(unittest.TestCase):
    def test_arxiv_entry(self):
        p, = feeds.parse_arxiv(ARXIV)
        self.assertEqual((p.id, p.title, p.link), ("arxiv-2612.31358", "Fast TFHE gates", "https://arxiv.org/abs/2612.31358"))
        self.assertEqual(p.byline, "Ann Lee and Bo Ek (arXiv:2612.31358, Dec 18 2026)")

    def test_eprint_uses_the_submission_date_and_skips_withdrawn(self):
        p, = feeds.parse_eprint(EPRINT)
        self.assertEqual((p.id, p.published), ("eprint-2026-1834", date(2026, 8, 30)))
        self.assertIn("IACR ePrint 2026/1834, Aug 30 2026", p.byline)

    def test_byline_of_three_and_of_more_authors(self):
        self.assertTrue(paper(1, ("A", "B", "C")).byline.startswith("A, B, and C ("))
        self.assertTrue(paper(1, ("A", "B", "C", "D")).byline.startswith("A et al. ("))


class Weekly(unittest.TestCase):
    def test_due_only_when_the_latest_friday_has_no_run(self):
        friday, saturday = date(2026, 12, 25), date(2026, 12, 26)
        self.assertTrue(weekly.is_due(friday, date(2026, 12, 18)))
        self.assertTrue(weekly.is_due(saturday, date(2026, 12, 18)))
        self.assertFalse(weekly.is_due(saturday, friday))
        self.assertFalse(weekly.is_due(date(2026, 12, 24), date(2026, 12, 18)))

    def test_paper_key_ignores_version_and_file_form(self):
        keys = {weekly.paper_key(u) for u in ("http://arxiv.org/abs/2612.31358v2", "https://arxiv.org/pdf/2612.31358.pdf", "https://arxiv.org/abs/2612.31358/")}
        self.assertEqual(keys, {"arxiv.org/abs/2612.31358"})

    def test_posts_from_results(self):
        with tempfile.TemporaryDirectory() as d, mock.patch.object(repo, "POSTS", Path(d)):
            results = Path(d) / "papers"
            results.mkdir()
            for i in range(1, 8):
                (results / f"arxiv-2612.0000{i}.json").write_text(json.dumps({**RESULT, "pick": "Because."}), encoding="utf-8")
            (results / "arxiv-2612.00008.json").write_text('{"field": "FHE"', encoding="utf-8")
            (results / "arxiv-2612.00009.json").write_text(json.dumps({**RESULT, "tags": ["Bad Tag"]}), encoding="utf-8")
            (results / "invented.json").write_text(json.dumps(RESULT), encoding="utf-8")
            posts = weekly.write_posts([paper(i) for i in range(1, 10)], results, date(2026, 12, 25))
            self.assertEqual(len(posts), 7)
            texts = [p.read_text(encoding="utf-8") for p in posts]
        self.assertEqual(posts[0].name, "2026-12-25-paper-1-a-title.md")
        self.assertIn('title: "Paper \\"1\\": a title"', texts[0])
        self.assertIn('description: "A long enough sentence, with the result of it."', texts[0])
        self.assertEqual(sum("\npick: " in t for t in texts), weekly.MAX_PICKS)


class Conferences(unittest.TestCase):
    def test_lost_upcoming(self):
        before = '# c\n\n- name: "A 2027: x"\n  start: 2027-01-01\n  end: 2027-01-02\n\n- name: "B 2026: y"\n  start: 2026-01-01\n'
        self.assertEqual(conferences.lost_upcoming(before, "# c\n", date(2026, 12, 22)), ["A 2027"])
        self.assertEqual(conferences.lost_upcoming(before, before, date(2026, 12, 22)), [])


    def test_without_deadline(self):
        def entry(name, start, more=""):
            return f'\n- name: "{name}: x"\n  start: {start}\n  url: "https://{name}.example"\n{more}'

        text = "# c\n" + entry("SOON", "2027-01-10") + entry("OPEN", "2027-06-01") + entry("KNOWN", "2027-06-01", '  submission: "March 1, 2027"\n')
        self.assertEqual(conferences.without_deadline(text, date(2026, 12, 22)), ["- OPEN: https://OPEN.example"])


class Summaries(unittest.TestCase):
    FORM = "### Source URL\n\n{}\n\n### Paper title\n\nT\n\n### Category\n\nPQC\n\n### Summary level\n\nfull\n"

    def test_request(self):
        self.assertEqual(summaries.request_of(self.FORM.format("https://arxiv.org/pdf/2612.10367v1")), ("https://arxiv.org/abs/2612.10367", "full", "PQC"))
        with self.assertRaises(summaries.BadRequest):
            summaries.request_of(self.FORM.format("https://evil.example/x.pdf"))

    def test_a_refused_pdf_is_a_bad_request(self):
        with mock.patch.object(feeds, "download", side_effect=HTTPError("u", 403, "Forbidden", None, None)) as get:
            with self.assertRaises(summaries.BadRequest):
                summaries.download_pdf("https://eprint.iacr.org/2026/1")
        get.assert_called_once_with("https://eprint.iacr.org/2026/1.pdf")

    def test_save(self):
        content = {"title": "A <b> C", "publisher": "arXiv:1", "tags": ["x"], "sections": [{"heading": "Overview", "body_html": "<p>Hi</p>", "figures": ["p1-1.png"]}]}
        with tempfile.TemporaryDirectory() as d:
            root = Path(d)
            (root / "p1-1.png").write_bytes(b"png")
            manifest = root / "summaries.yml"
            manifest.write_text('# head\n\n- slug: "old"\n  source_url: "https://arxiv.org/abs/2612.10367"\n', encoding="utf-8")
            with mock.patch.object(repo, "SUMMARIES", root), mock.patch.object(summaries, "MANIFEST", manifest):
                slug = summaries.save(content, root, "https://arxiv.org/abs/1", "PQC", date(2026, 12, 25))
                self.assertEqual(slug, "a-b-c-2026-12-25")
                self.assertTrue((root / slug / "assets" / "p1-1.png").is_file())
                self.assertIn("<h1>A &lt;b&gt; C</h1>", (root / slug / "index.html").read_text(encoding="utf-8"))
                self.assertTrue(manifest.read_text(encoding="utf-8").startswith(f'# head\n\n- slug: "{slug}"\n  title: '))
                self.assertEqual(summaries.existing("https://arxiv.org/abs/2612.10367v3"), "old")
                content["sections"][0]["figures"] = ["../secret"]
                with self.assertRaises(RuntimeError):
                    summaries.save(content, root, "l", "PQC", date(2026, 12, 26))


class Stories(unittest.TestCase):
    """The model and the checker are faked: `answers` are the files each run writes, `verdicts` the checker's replies."""

    def run_write(self, answers, verdicts, finished=True):
        self.prompts = []
        with tempfile.TemporaryDirectory() as d:
            root = Path(d)
            (root / "s" / "assets").mkdir(parents=True)
            (root / "s" / "index.html").write_text("x", encoding="utf-8")
            (root / "s" / "assets" / "f.png").write_bytes(b"png")

            def ask(prompt, cwd, writable, minutes):
                self.prompts.append(prompt)
                self.assertEqual((cwd / "source.md").read_text(encoding="utf-8"), "# T\n[figure f.png]\n")
                self.assertTrue((cwd / "figures" / "f.png").is_file())
                answer = answers.pop(0)
                if answer:
                    (cwd / writable).write_text(answer, encoding="utf-8")
                return finished

            with mock.patch.object(repo, "SUMMARIES", root), mock.patch.object(repo, "WORK", root / "work"), \
                    mock.patch.object(repo, "run", return_value="# T\n[figure f.png]\n"), mock.patch("agent.ask", side_effect=ask), \
                    mock.patch.object(stories, "faults", side_effect=lambda *_: verdicts.pop(0)):
                self.assertEqual(stories.missing(), ["s"])
                done = stories.write("s")
                file = stories.story_file("s")
                return done, file.read_text(encoding="utf-8") if file.is_file() else None

    def test_writer_then_second_reader(self):
        self.assertEqual(self.run_write(["one", "two"], ["", ""]), (True, "two"))
        self.assertEqual(len(self.prompts), 2)
        self.assertIn("second reader", self.prompts[1])

    def test_complaints_go_back_to_the_model(self):
        self.assertEqual(self.run_write(["bad", "good", "read"], ["result: is missing", "", ""]), (True, "read"))
        self.assertIn("result: is missing", self.prompts[1])
        self.assertTrue(self.prompts[1].startswith(self.prompts[0]))

    def test_no_version_passes(self):
        self.assertEqual(self.run_write(["a", "b", "c"], ["x", "x", "x"]), (False, None))

    def test_a_run_cut_short_stops_instead_of_trying_again(self):
        with self.assertRaises(RuntimeError):
            self.run_write([None], [], finished=False)
        self.assertEqual(len(self.prompts), 1)

    def test_the_summary_is_published_without_a_story(self):
        with tempfile.TemporaryDirectory() as d:
            work = Path(d)
            (work / "content.json").write_text("{}", encoding="utf-8")
            with mock.patch.object(repo, "fresh_work_dir", return_value=work), mock.patch.object(repo, "SUMMARIES", work), \
                    mock.patch.object(summaries, "download_pdf", return_value=b""), mock.patch.object(summaries, "extract"), \
                    mock.patch("agent.ask", return_value=True), mock.patch.object(summaries, "save", return_value="s"), \
                    mock.patch.object(stories, "write", side_effect=RuntimeError("no")) as write, mock.patch.object(repo, "publish") as publish:
                self.assertEqual(summaries.summarise("l", "deep", "PQC", date(2026, 12, 26), True), "s")
            write.assert_called_once_with("s")
            publish.assert_called_once()


if __name__ == "__main__":
    unittest.main()
