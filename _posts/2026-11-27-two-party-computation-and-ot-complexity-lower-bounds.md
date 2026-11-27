---
title: "Beyond the Input-Length Barrier: AND and OT Complexity of Two-Party Computation"
date: 2026-11-27 08:21:00 +0200
categories: [Cryptography]
tags: [secure-two-party-computation, oblivious-transfer, lower-bounds, information-theoretic-security]
link: https://eprint.iacr.org/2026/3038
byline: "Divesh Aggarwal et al. (IACR ePrint 2026/3038, Nov 25 2026)"
description: "New unconditional lower bounds show that computing inner product, equality, and Hamming proximity securely requires more AND or oblivious transfer calls than the per-party input length, a barrier that had stood unbroken since 2004."
---

A natural quantitative question in secure two-party computation is how many calls to a complete primitive, such as AND or oblivious transfer, are necessary to securely compute a given function, and prior lower bounds for perfectly information-theoretically secure protocols had topped out at the per-party input length n. This paper gives the first explicit AND lower bounds beyond the input length: for inner product, equality, and Hamming proximity of n-bit strings, the authors prove lower bounds of 1.29n plus a logarithmic term AND calls. They also show that almost every Boolean function on two n-bit inputs requires 1.26n minus a logarithmic term oblivious transfer calls. For inner product, the authors also improve the classical 2n AND upper bound with a perfectly secure randomized protocol using 1.71n plus a lower-order term AND calls. Finally, they prove a general derandomization theorem showing that near the natural counting limit, randomized protocols can be derandomized without increasing the number of AND calls, settling open 2- and 3-call derandomization cases and identifying 4 calls as the point where randomness first helps.
