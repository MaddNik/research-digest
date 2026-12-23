---
title: "SQUID: Efficient Verifiable FHE Beyond RNS"
date: 2026-12-23 08:24:00 +0200
categories: [FHE]
tags: [verifiable-computation, ckks, bootstrapping, tfhe]
link: https://eprint.iacr.org/2026/3455
byline: "Jules Dumezy et al. (IACR ePrint 2026/3455, Dec 18 2026)"
description: "SQUID proves CKKS bootstrapping for the first time, at 2 to the 16 degree in 109 s single-threaded with a 5.5 MB proof, and proves a TFHE bootstrapping in 4.4 s."
pick: "It gives the first proofs of CKKS bootstrapping and a TFHE bootstrapping proof in 4.4 s, showing what verifiable FHE now costs."
---

FHE gives a client no guarantee that the server computed honestly, and existing verifiable FHE proof systems are scheme-specific and, for CKKS, limited to small parameters without bootstrapping. SQUID is scheme-agnostic and works on the bivariate representation, where every operation is an integer polynomial except normalizations that propagate carries and round. Proving each normalization pins down the outputs of an unmodified scheme. SQUID checks the integer identities at a random root modulo a verifier-chosen prime and the small relations with LogUp-GKR, under one hash-based commitment. A zero-knowledge variant, SQUID-Ink, covers servers with private inputs. Implemented in the poulpy library, it gives the first proofs of CKKS bootstrapping and of FHE bootstrapping with failure probability below 2 to the minus 128. At N = 2 to the 16, a 17-level, 20-bit-precision bootstrapping takes 16 s, is proven in 109 s (25 s on 18 threads) and verified in 150 ms. A TFHE bootstrapping at failure probability 2 to the minus 128 is proven in 4.4 s, 2.5 times faster than the state of the art.
