---
title: "Incrementally Verifiable Computation in the Random Oracle Model"
date: 2026-12-23 08:38:00 +0200
categories: [Cryptography]
tags: [verifiable-computation, provable-security, foundations, snark]
link: https://eprint.iacr.org/2026/3552
byline: "Ziyi Guan (IACR ePrint 2026/3552, Dec 22 2026)"
description: "The first construction of incrementally verifiable computation for deterministic computations from a random oracle alone disproves Valiant's conjecture."
---

Incrementally verifiable computation lets a verifier check a long computation without replaying it, with the prover updating a short proof at each step. Valiant asked whether this is possible in the random oracle model, and conjectured that it is impossible for deterministic computations. His recursive construction would need non-black-box use of the random oracle, which was later ruled out. The author disproves the conjecture with the first construction of IVC for deterministic computations from a random oracle alone. An implementation on iterated SHA-256 is competitive with existing IVC implementations. For IVC for NP, where the prover receives a local witness at each step, one-way functions rule out black-box knowledge soundness in the random oracle model. Whether IVC for NP with ordinary soundness is possible stays open.
