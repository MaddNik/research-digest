---
title: "Fully Homomorphic Encryption without Rings: Plain LWE with a Practical Error Refresh"
date: 2027-01-01 08:26:00 +0200
categories: [FHE]
tags: [tfhe, lwe, bootstrapping, gpu-acceleration]
link: https://eprint.iacr.org/2026/3618
byline: "Philippe Chartier and Mohammed Lemou (IACR ePrint 2026/3618, Dec 24 2026)"
description: "A plain-LWE error refresh takes 7.2 ms for 2-bit messages on an H200 GPU, but costs 4.0 to 5.7 times TFHE-rs programmable bootstrapping per function and needs 1 to 7 GB of keys."
---

Practical bootstrapping relies on ring or module LWE, and plain LWE, the assumption behind FrodoKEM, is the fallback if that structure is ever broken, but it has had no practical bootstrapping. The authors carry the FHEW and TFHE error refresh over to plain LWE: after a modulus switch, the rounded error is the only unknown and is recovered modulo a small prime by rotating a packed table, at one external product per key bit. The same rotation multiplies two ciphertexts without error growth, computes the sign and evaluates arbitrary functions. The packing depends on a new circular assumption on cross terms of the packed keys, not reduced to LWE, and results hold conditional on two circular assumptions. At an estimated 128-bit security and failure probability of 2 to the minus 128, a refresh takes 7.2 ms for 2-bit messages and 14 ms for 8-bit messages on an Nvidia H200. Against TFHE-rs on the same GPU, evaluating a function of a 2 to 6-bit message costs 4.0 to 5.7 times its programmable bootstrapping, unoptimised batch throughput is 57 times lower, and keys take 1 to 7 GB.
