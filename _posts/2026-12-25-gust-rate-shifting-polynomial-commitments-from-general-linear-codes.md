---
title: "Gust: Rate-Shifting Polynomial Commitments from General Linear Codes"
date: 2026-12-25 08:25:00 +0200
categories: [Cryptography]
tags: [polynomial-commitments, snark, zero-knowledge]
link: https://eprint.iacr.org/2026/3570
byline: "Yuhao Jia et al. (IACR ePrint 2026/3570, Dec 23 2026)"
description: "Gust is a field-agnostic hash-based multilinear polynomial commitment from inflated codes, proving 3.26 times faster than WHIR over Goldilocks at 2 to the 28."
---

STIR and WHIR reduce verifier queries and proof size by lowering the code rate during opening, but only for Reed-Solomon codes over FFT-friendly fields. Gust extends this to general linear codes over arbitrary fields using inflated codes: appending sparse random linear combinations of base-code symbols cuts the rate by a factor sigma and raises relative distance to one minus O(1 over sigma), with each symbol depending on O(log sigma) base symbols. It matches the asymptotic query complexity of STIR and WHIR. At size 2 to the 28 over Goldilocks it proves 3.26 times faster than WHIR with comparable verification and slightly smaller proofs. Over Mersenne-127 it shrinks proofs 10.4 times against BaseFold, and over the field with 2 to the 128 elements it proves 3.31 times faster than FRI-Binius with about half the proof size.
