---
title: "Cadence: Efficient Proofs for Approximate Homomorphic Encryption Schemes"
date: 2026-12-23 08:25:00 +0200
categories: [FHE]
tags: [ckks, verifiable-computation, encrypted-inference, key-switching]
link: https://eprint.iacr.org/2026/3470
byline: "Anna P. Y. Woo, Quang Dao, and Wenting Zheng (IACR ePrint 2026/3470, Dec 19 2026)"
description: "Cadence proves CKKS computations 5.3 to 6.0 times faster than the prover components reported for Batch, Pack, and Prove, and proves an OpenFHE hybrid key switch in under one second."
---

Homomorphic encryption does not show that an untrusted server performed the requested computation, and proving CKKS operations is hard because constraints over different arithmetic domains share witness values. The prover must balance the cost of each constraint kind against committing to the shared witness and keeping it consistent. Cadence designs new techniques for proving CKKS ring arithmetic, coefficient bounds and automorphisms. It compiles computation graphs into proof relations that remove redundant witnesses and skip inactive RNS limbs after rescaling. Lightweight witness-consistency checks let specialised proofs over different algebraic domains share one committed witness. On the three neural-network benchmarks of Batch, Pack, and Prove, combined single-threaded proving and verification is 5.3 to 6.0 times lower than the prover-component subtotals reported there. A proof for a single OpenFHE HYBRID key switch takes under one second on one thread.
