---
title: "Auditorus: Verifiable Functional Bootstrapping in Less Than a Second"
date: 2027-01-01 08:14:00 +0200
categories: [FHE]
tags: [tfhe, verifiable-computation, bootstrapping, snark]
link: https://arxiv.org/abs/2612.46710
byline: "Benjamin Benčina et al. (arXiv:2612.46710, Dec 29 2026)"
description: "Auditorus proves TFHE functional bootstrappings at about 0.25 seconds each on one laptop thread, with a 137 KiB proof that verifies in 34 milliseconds."
---

A client that outsources encrypted computation can check the result with a SNARK, but for lattice-based FHE earlier approaches needed costly range proofs to enforce norm bounds on the computation trace. Auditorus is a verifiable scheme for TFHE computations with functional bootstrapping. It relaxes the evaluation relation to impose only l2-norm bounds on much of the trace, and the authors prove that every satisfying trace decrypts correctly under worst-case noise conditions. Bootstrapping is written as linear and quadratic equations, and the individual norm bounds are combined into the single bound supported by RoKoko, a lattice-based argument over cyclotomic rings, so only a small part of the trace needs exact range checks. On one laptop CPU thread, proving 128 dependent bootstrappings takes 32.6 seconds, and the 137 KiB proof verifies in 34 milliseconds. A confidential token transfer between encrypted 64-bit balances uses 126 bootstrappings, padded to 128, and takes 32.4 seconds to prove and 55 milliseconds to verify.
