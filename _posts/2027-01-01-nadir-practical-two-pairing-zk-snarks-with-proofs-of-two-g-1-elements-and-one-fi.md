---
title: "NADIR: Practical Two-Pairing zk-SNARKs with Proofs of Two G_1 Elements and One Field Element"
date: 2027-01-01 08:23:00 +0200
categories: [Cryptography]
tags: [snark, zero-knowledge, pairing-based-cryptography]
link: https://eprint.iacr.org/2026/3611
byline: "Peimin Gao, Yuxi Xue, and Man Ho Au (IACR ePrint 2026/3611, Dec 24 2026)"
description: "NADIR is a zk-SNARK with proofs of two G1 elements and one field element, 128 bytes on BLS12-381 and 96 bytes on BN254, verified with two pairings."
---

NADIR is a publicly verifiable zk-SNARK for square rank-1 constraint systems with constant-size verification keys and a quasilinear prover. On BLS12-381 proofs take 128 bytes, against 192 for Groth16, 176 for Polymath and 160 for PARI, and on BN254 NADIR takes 96 bytes against 128 for the others. Proof size falls by merging the quotient term with one of the witness polynomials, and a modified polynomial opening reuses existing commitment keys and saves one pairing. Knowledge soundness holds in the algebraic group model with oblivious sampling and the random oracle model under the (2N plus 3)-power discrete logarithm assumption, and the scheme is perfectly complete and zero-knowledge in the non-programmable random oracle model. Under a circuit lower bound assumption on 3SAT, NADIR has the minimum proof size within a class of pairing-equation SNARKs over Type-III pairings. In a Rust implementation on squaring chains, proving is 10 to 15 percent faster than PARI and 34 to 38 percent faster than Groth16, verification takes under 1 ms, and the BLS12-381 verifier on Ethereum uses 14 percent less gas than PARI.
