---
title: "Practical Collision Attack on Full RIPEMD-128"
date: 2027-01-01 08:37:00 +0200
categories: [Cryptography]
tags: [collision-attack, hash-functions, cryptanalysis]
link: https://eprint.iacr.org/2026/3700
byline: "Zhengrong Lu, Hongbo Yu, and Xiaoyun Wang (IACR ePrint 2026/3700, Dec 30 2026)"
description: "A practical collision attack on full 64-step RIPEMD-128 under the standard initial value, with an estimated cost of 2 to the 60.55 compression function evaluations and a verified three-block colliding pair."
---

Earlier verifiable standard-IV collisions on RIPEMD-128 reached 54 steps. This paper extends them to the complete 64-step function using a multi-block framework. A distinguished-point birthday search finds a near-collision in Block 1, and later blocks use SAT-solver-based modular differential characteristics with message modification. Fixing a few bits of selected message words in advance raises the probability that uncontrolled conditions in rounds 2 and 3 hold, giving a single-block step-fraction cost of 2 to the 55.2 to 2 to the 56.42 evaluations. A Markov transition trade-off gives an estimated total of 2 to the 60.55 compression function evaluations, and the authors exhibit a verified three-block colliding pair found in practice. Because Block 1 treats the compression function as a black box, the framework carries over to fixed-prefix collisions at the same complexity and to equal-length, block-aligned chosen-prefix collisions up to a small constant factor.
