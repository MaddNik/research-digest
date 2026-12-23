---
title: "Whiteout: Low-Overhead Statistical Zero Knowledge for Lattice-Based Succinct Arguments"
date: 2026-12-23 08:32:00 +0200
categories: [Cryptography]
tags: [zero-knowledge, lattice-cryptography, polynomial-commitments, snark]
link: https://eprint.iacr.org/2026/3534
byline: "Quang Dao et al. (IACR ePrint 2026/3534, Dec 22 2026)"
description: "Whiteout makes sumcheck-based lattice arguments statistically zero knowledge, adding 7 to 13 KiB to Jolt proofs and making zero knowledge over 40 times cheaper for the verifier than LaZer."
---

Lattice polynomial commitments give small, fast-to-verify post-quantum succinct arguments, such as Jolt with Akita, but these are not zero knowledge, and existing lattice zero-knowledge arguments are large, slow to verify or only computationally hiding. Whiteout is a compiler that makes any sumcheck-based argument over Akita statistically zero knowledge while staying sound under Module-SIS. It ports the BlindFold recipe to lattices: hide the prover messages, defer verifier checks, randomize the witness of those checks and prove the randomized statement without zero knowledge. Only the short witness left after a few Akita folds is randomized, using an LNP22-style Sigma protocol, so overhead stays nearly fixed as statements grow. For Jolt traces of 2 to the 20 to 2 to the 24 cycles, it adds 7 to 13 KiB to proofs, 2.2% to 25% to single-thread proving and 7 to 10 ms to verification. For 32,768 Falcon-512 signatures in Aerie, it adds 12.4 KiB and 0.17 s with 16 threads.
