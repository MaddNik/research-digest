---
title: "Two-Round Lattice-Based Threshold Signatures with Single-Column Dual Simulation"
date: 2027-01-01 08:34:00 +0200
categories: [PQC]
tags: [threshold-signatures, lattice-signatures, module-lwe]
link: https://eprint.iacr.org/2026/3695
byline: "Bingqian Liu et al. (IACR ePrint 2026/3695, Dec 30 2026)"
description: "A two-round lattice threshold signature for small committees gives signatures of 4418 to 5448 bytes for 4 to 8 signers under Module-LWE and Module-SIS."
---

Threshold signatures let any t of n parties sign under one key, and two-round lattice constructions keep online latency low, but small committees need both small signatures and low per-signer communication under standard assumptions. The scheme relies only on Module-LWE and Module-SIS. Its main technical step is a single-column dual simulation technique for replicated secret sharing, which isolates the simulation to one unknown elementary share so that one message-dependent commitment vector serves every active set and the extra commitment matrix of earlier dual-simulation schemes is dropped. With modulus-switching compression this gives smaller parameters. Unforgeability is proved under static corruptions of up to t minus 1 parties in the classical random-oracle model, assuming trusted key distribution. For n of 4, 6 and 8 at 128-bit classical security, signatures are 4418, 4820 and 5448 bytes with 8.64 to 10.91 kB of per-signer communication per attempt, and signing takes 1.56 to 1.90 ms locally in Go, or 445 to 565 ms over a trans-Pacific WAN.
