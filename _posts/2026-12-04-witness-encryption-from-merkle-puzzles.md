---
title: "Witness Encryption from Merkle Puzzles"
date: 2026-12-04 08:24:00 +0200
categories: [Cryptography]
tags: [witness-encryption, merkle-puzzles, random-oracle-model, fine-grained-cryptography]
link: https://eprint.iacr.org/2026/3124
byline: "Ziyi Guan and Eylon Yogev (IACR ePrint 2026/3124, Nov 30 2026)"
description: "The first construction of witness encryption for NP from a random oracle alone uses Merkle's puzzles to achieve a near-quadratic gap between honest parties and an unbounded eavesdropper."
---

Motivated by renewed attention to the assumptions underlying public-key cryptography, the authors ask how much of public-key cryptography can be recovered from a cryptographic hash function alone. Merkle's puzzles give key agreement, and thus public-key encryption, with a quadratic gap between the work of honest parties and that of a classical eavesdropper, and this paper asks whether more advanced primitives can achieve a similar gap. The authors use Merkle's puzzles to construct witness encryption for NP in the random oracle model, which they state is the first construction of witness encryption for NP from a random oracle alone. The scheme has a near-quadratic gap: for every fixed epsilon between 0 and 1, encryption and decryption with a witness take time O(T) where T is polynomial in the input length n, while on a false statement every adversary making at most T^(2-epsilon) queries has negligible advantage even with unbounded computation, and the scheme is also extractable against polynomial-time adversaries within this query bound. As a corollary, the authors obtain a one-bit argument for NP in the random oracle model with soundness against provers within the same query bound.
