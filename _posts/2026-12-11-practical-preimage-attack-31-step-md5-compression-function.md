---
title: "A Practical Preimage Attack on the 31-Step MD5 Compression Function"
date: 2026-12-11 08:22:00 +0200
categories: [Cryptography]
tags: [md5, cryptanalysis, preimage-attack, hash-functions]
link: https://eprint.iacr.org/2026/3229
byline: "Tim Cotten (IACR ePrint 2026/3229, Dec 6 2026)"
description: "A new practical preimage attack on the 31-step reduced MD5 compression function works for any fixed chaining value at an expected cost of about 2 to the 32 inner-loop evaluations, far below the previously sketched 2 to the 96."
---

The author presents a practical preimage attack on the 31-step reduced MD5 compression function that works for any fixed chaining value, including the standard RFC 1321 initialization vector, improving substantially on a prior 31-step attack sketched by Aumasson, Meier, and Mendel at an estimated cost of about 2 to the 96 compressions. Working in standard chaining-register notation, the author identifies a structured subspace, defined by seven constant register pins, three neighbor equalities, and linear selector elimination at step 13, on which every step except one consistency check holds identically, leaving a single 32-bit equation to satisfy. Each anchor sweep evaluates up to 2 to the 32 values of the relevant register in constant memory, and under the heuristic that the residual behaves pseudorandomly, the expected cost is about 2 to the 32 inner-loop evaluations, roughly 0.65 times 2 to the 32 compression equivalents. The author is careful to note the construction's limits: because two message words are reconstructed rather than freely chosen, the recovered 512-bit blocks do not carry valid Merkle-Damgard padding and do not invert the padded 31-step hash function, and because one message word is read a second time at step 31, the technique does not extend to 32 steps and does not affect the preimage resistance of full 64-step MD5. The paper provides verification materials including 100 additional verified 31-step preimage examples and an offline verifier.
