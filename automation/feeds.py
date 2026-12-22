"""New papers from the arXiv API and the IACR ePrint OAI feed."""
import re
import time
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from dataclasses import dataclass
from datetime import date

ARXIV = "https://export.arxiv.org/api/query?"
EPRINT = "https://eprint.iacr.org/oai?"
ARXIV_QUERIES = (
    "cat:physics.optics",
    "cat:cs.CR",
    "cat:quant-ph AND abs:photonic",
    "cat:cs.ET AND abs:photonic",
    'cat:cs.AR AND (abs:encryption OR abs:cryptographic OR abs:"side-channel" OR abs:security)',
)
PAGE = 200
ATOM = "{http://www.w3.org/2005/Atom}"
DC = "{http://purl.org/dc/elements/1.1/}"
OAI = "{http://www.openarchives.org/OAI/2.0/}"


@dataclass(frozen=True)
class Paper:
    """One paper; `id` is `arxiv-2612.10367` or `eprint-2026-3223`, and also names its work files."""

    id: str
    title: str
    authors: tuple
    abstract: str
    link: str
    published: date

    @property
    def byline(self):
        a = self.authors
        if len(a) > 3:
            names = a[0] + " et al."
        elif len(a) == 3:
            names = f"{a[0]}, {a[1]}, and {a[2]}"
        else:
            names = " and ".join(a)
        kind, number = self.id.split("-", 1)
        where = f"arXiv:{number}" if kind == "arxiv" else "IACR ePrint " + number.replace("-", "/")
        return f"{names} ({where}, {self.published:%b} {self.published.day} {self.published.year})"


def download(url, attempts=4):
    """The bytes at `url`, retried with growing pauses; a refusal (HTTP 4xx other than 429) is not retried."""
    request = urllib.request.Request(url, headers={"User-Agent": "research-tracker-automation"})
    for attempt in range(attempts):
        try:
            with urllib.request.urlopen(request, timeout=90) as response:
                return response.read()
        except OSError as e:
            refused = isinstance(e, urllib.error.HTTPError) and 400 <= e.code < 500 and e.code != 429
            if refused or attempt == attempts - 1:
                raise
            time.sleep(5 * 2**attempt)


def plain(text):
    r"""One line, with simple TeX markup such as `$\textsf{X}$` reduced to its text."""
    text = re.sub(r"\\(?:text|math)\w*\s*\{([^{}]*)\}", r"\1", text or "")
    return " ".join(re.sub(r"\$([^$]*)\$", r"\1", text).split())


def parse_arxiv(xml):
    papers = []
    for entry in ET.fromstring(xml).iter(ATOM + "entry"):
        number = re.sub(r"v\d+$", "", entry.findtext(ATOM + "id").rsplit("/abs/", 1)[1])
        papers.append(Paper(
            id="arxiv-" + number,
            title=plain(entry.findtext(ATOM + "title")),
            authors=tuple(plain(a.findtext(ATOM + "name")) for a in entry.iter(ATOM + "author")),
            abstract=entry.findtext(ATOM + "summary").strip(),
            link=f"https://arxiv.org/abs/{number}",
            published=date.fromisoformat(entry.findtext(ATOM + "published")[:10]),
        ))
    return papers


def parse_eprint(xml):
    """Papers of an OAI answer. The first dc:date is the submission; later ones are revisions."""
    papers = []
    for record in ET.fromstring(xml).iter(OAI + "record"):
        link = record.findtext(f".//{DC}identifier")
        authors = tuple(plain(c.text) for c in record.iter(DC + "creator"))
        if not link or not authors:
            continue  # withdrawn
        papers.append(Paper(
            id="eprint-" + "-".join(link.rsplit("/", 2)[1:]),
            title=plain(record.findtext(f".//{DC}title")),
            authors=authors,
            abstract=(record.findtext(f".//{DC}description") or "").strip(),
            link=link,
            published=date.fromisoformat(record.findtext(f".//{DC}date")[:10]),
        ))
    return papers


def arxiv_since(query, since, until):
    """Every page of one arXiv query over submission days."""
    dated = f"({query}) AND submittedDate:[{since:%Y%m%d}0000 TO {until:%Y%m%d}2359]"
    start = 0
    while True:
        params = {"search_query": dated, "start": start, "max_results": PAGE, "sortBy": "submittedDate"}
        page = parse_arxiv(download(ARXIV + urllib.parse.urlencode(params)))
        yield from page
        time.sleep(3)  # arXiv asks for three seconds between calls
        if len(page) < PAGE:
            return
        start += PAGE


def eprint_since(since, until):
    """Every page of the ePrint feed; it also holds older papers revised in the window."""
    params = {"verb": "ListRecords", "metadataPrefix": "oai_dc", "from": since, "until": until}
    while params:
        xml = download(EPRINT + urllib.parse.urlencode(params))
        yield from parse_eprint(xml)
        token = ET.fromstring(xml).findtext(f".//{OAI}resumptionToken")
        params = {"verb": "ListRecords", "resumptionToken": token} if token else None


def new_papers(since, until):
    """Papers first submitted from `since` to `until`, each once."""
    found = {p.id: p for query in ARXIV_QUERIES for p in arxiv_since(query, since, until)}
    found.update((p.id, p) for p in eprint_since(since, until))
    return [p for p in found.values() if since <= p.published <= until]
