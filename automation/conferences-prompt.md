You maintain the Conferences list for a personal research-tracking site
(built from `_data/` and published on GitHub Pages). You are running
non-interactively (headless) in the local git checkout at
`C:/Users/NikshipthMaddugaru/projects/research-digest/src/site` (Windows), which is already
authenticated to push to GitHub. Work entirely within this directory.

Style rules: do NOT use em dashes, do NOT use emojis.

## 1. Sync the repo
Run `git pull --rebase` first.

## 2. Research upcoming conferences
Find notable UPCOMING conferences (events whose dates are in the future relative
to today) in the semiconductor, photonics and cryptography domains. Cover all
three areas, with reputable events on every continent (Europe, North America,
Asia, South America, Africa, Oceania).

There is no web-search tool available. Start from this fixed seed list of
official homepages (fetch each with `fetch_url`, mode text) and follow the
links on each page to find the current or next edition's dates, location, and
program:
- Semiconductor / FPGA / EDA / circuits:
  FPL: https://fpl.org/
  ACM/SIGDA FPGA: https://www.isfpga.org/
  DATE: https://www.date-conference.com/
  DAC: https://dac.com/
  ISSCC: https://www.isscc.org/
  ESSERC (successor to ESSCIRC/ESSDERC, merged 2024): https://www.esserc2026.org/
    (this one rotates to a year-numbered domain each edition; if that URL is
    stale, fetch https://www.esserc2026.org/ anyway and follow any "next
    edition" link, or fall back to searching IEEE CEDA's event listing if you
    have another verified URL for it)
  CICC: https://www.ieee-cicc.org/
  VLSI Symposium: https://www.vlsisymposium.org/
  Hot Chips: https://hotchips.org/
  ICCAD: https://iccad.com/
- Photonics:
  OFC: https://www.ofcconference.org/
  ECOC: https://www.ecocexhibition.com/
  CLEO: https://cleoconference.org/
  SPIE Photonics West: https://spie.org/conferences-and-exhibitions/photonics-west
  IEEE Photonics Conference (IPC): https://ieee-ipc.org/
  Integrated Photonics Research (IPR, part of Optica's Advanced Photonics
    Congress): https://www.optica.org/events/congress/advanced_photonics_congress/
- Cryptography:
  IACR events (list of IACR conferences and workshops): https://www.iacr.org/events/
  FC: https://fc27.ifca.ai/
  PKC: https://pkc.iacr.org/2027/
  NDSS: https://www.ndss-symposium.org/ndss2027/
  FHE.org: https://fhe.org/conferences/conference-2027/
  CT-RSA: https://www.esat.kuleuven.be/cosic/events/ct-rsa-2027/
  Real World Crypto: https://rwc.iacr.org/2027/
  Eurocrypt: https://eurocrypt.iacr.org/2027/
  HOST: https://host.conferences.computer.org/2027/
  PQCrypto: https://pqcrypto2027.ca
  IEEE S&P: https://sp2027.ieee-security.org/
  FSE: https://fse.iacr.org/2027/
  ACNS: https://acns2027.isg.rhul.ac.uk/
  ACISP: https://acisp.org/
  EuroS&P: https://eurosp2027.ieee-security.org/
  Africacrypt: https://africacrypt2027.ci/
  ACM AsiaCCS: https://asiaccs2027.cityu.edu.mo/
  USENIX Security: https://www.usenix.org/conference/usenixsecurity27
  CRYPTO: https://crypto.iacr.org/2027/
  AsiaJCIS: https://asiajcis.github.io/www/2027/
  CHES: https://ches.iacr.org/2027/
  ACM CCS: https://www.sigsac.org/ccs/CCS2027/
  Asiacrypt: https://iacr.org/meetings/asiacrypt/
- Semiconductor and photonics in Asia, Oceania, South America and Africa:
  VLSID: https://vlsid.org/
  ASP-DAC: https://www.aspdac.com/aspdac2027/
  EDTM: https://attend.ieee.org/edtm-2027
  Laser World of Photonics China: https://www.world-of-photonics-china.com.cn/en
  ISPD: https://ispd.cc/
  IOPC: https://conference2027.sbfoton.org.br/
  SiPhotonics: https://ieee-siphotonics.org/
  OPIC: https://opicon.jp/
  OECC/IP: https://www.oeccip2027.org/
  ISLPED: https://islped.org/

These homepages sometimes redirect or link to a year-specific subdomain (e.g.
`2026.fpl.org`) for the current edition; follow those links with another
`fetch_url` call rather than guessing the year-numbered URL yourself. Include
any other conference you're confident fits "semiconductor, photonics or
cryptography" and look significant, fetched from a URL you already have (not
searched for). Add new entries to the existing list rather than aiming for a
fixed count. Drop any new conference you cannot verify from the fetched page
content.

## 3. Write the data file
Update `_data/conferences.yml`: keep every existing entry unless the event is
cancelled or past, and add the newly verified upcoming conferences. Use exactly
this shape, one entry per conference:

```yaml
- name: "<full name, with acronym>"
  domain: <Semiconductor | Photonics | Cryptography>
  continent: <Europe | North America | Asia | South America | Africa | Oceania | Online>
  location: "<City, Country>"
  dates: "<human readable dates, for example September 1 to 4, 2026>"
  start: <YYYY-MM-DD start date, for sorting>
  end: <YYYY-MM-DD last day, or omit if the dates are to be announced>
  about: "<one or two sentences on what the conference is about>"
  url: "<official conference URL, or empty string if none found>"
  submission: "<paper submission deadline, human readable, or omit if unknown>"
  earlybird: "<early-bird registration deadline, human readable, or omit if unknown>"
  late_deadline: "<late / regular / on-site registration deadline, or omit if unknown>"
  speakers:
    - "<Name (role, affiliation) - talk title, e.g. Jane Doe (Keynote, MIT) - Photonic computing>"
    - "<another confirmed keynote / invited / panel speaker>"
  panel: "<one short sentence on the panel or program highlights, or omit if unknown>"
```

Rules:
- Keep existing entries unless the event is cancelled or past (its `end` date, or
  `start` when there is no `end`, is before today). Add new conferences only when
  their `start` date is in the future.
- `start` must be a valid YYYY-MM-DD date (used for sorting on the page).
- Keep the `end` field: write the last day as YYYY-MM-DD whenever the dates give
  one, and omit it only when the dates are to be announced (then write "to be
  announced" in `dates`).
- `continent` is the continent of the host city (the page groups conferences by it).
  Use "Online" only for fully virtual events.
- Prefer the official site for `url`; if you cannot find a reliable one, set `url: ""`.
- `submission`, `earlybird`, `late_deadline`, `speakers`, and `panel` are OPTIONAL.
  Include a field only if you can VERIFY it from the official site or program; OMIT the
  field entirely (do not write an empty value or a guess) when the information is not
  available or not yet announced. These render in a collapsible "Panel & speakers"
  sub-menu and a deadlines line, so only add them when they are real and relevant.
- `speakers` is a list of confirmed keynote / invited / panel speakers (a few of the
  most notable is enough); omit the whole list if none are announced yet.
- Keep the explanatory comment lines at the top of the file.
- No em dashes, no emojis.

## 4. Publish
```
git add _data/conferences.yml
git commit -m "Update conferences, <today's date>"
git push origin main
```
The GitHub Actions workflow builds and deploys automatically on push. After
pushing, confirm with `git log -1 --oneline`, then report the number of
conferences listed and the commit hash. If the push fails, retry once; if it
still fails, print the exact error.
