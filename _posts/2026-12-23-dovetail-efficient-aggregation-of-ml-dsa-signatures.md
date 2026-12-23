---
title: "Dovetail: Efficient Aggregation of ML-DSA Signatures"
date: 2026-12-23 08:35:00 +0200
categories: [PQC]
tags: [ml-dsa, snark, signature-compression, lattice-signatures]
link: https://eprint.iacr.org/2026/3543
byline: "Alberto Centelles, Quang Dao, and Justin Thaler (IACR ePrint 2026/3543, Dec 22 2026)"
description: "Dovetail is a lattice-based SNARK that aggregates 32,768 ML-DSA signatures into a proof of about 114 KB, 14 times smaller than the previous aggregate."
---

ML-DSA signatures are at least 2,420 bytes, so systems verifying many of them need a short proof that a whole batch is valid. That proof must cover both SHAKE256 hashing, cheap over binary fields, and modular arithmetic, cheap over prime fields. Dovetail proves the hashing over a binary field and the arithmetic over prime fields, yet commits to each witness value once, as bits, with a single lattice commitment and one joint opening. It covers all three ML-DSA security levels and aggregates about 27,000 ML-DSA-44 signatures per second on an Apple M5 Max laptop. A batch of 32,768 signatures gives a proof about 700 times smaller than the signatures, growing by about 1 KB per doubling of batch size. Proving costs 22 to 33 times the work of direct verification, and verifying the proof is cheaper only for large enough batches. Knowledge soundness is proved in the classical random-oracle model under Module-SIS.
