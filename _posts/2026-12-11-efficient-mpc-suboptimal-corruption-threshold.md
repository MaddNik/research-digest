---
title: "More Efficient Secure Multiparty Computation from Suboptimal Corruption Threshold"
date: 2026-12-11 08:29:00 +0200
categories: [Cryptography]
tags: [secure-multiparty-computation, galois-rings, player-elimination]
link: https://eprint.iacr.org/2026/3231
byline: "Carsten Baum, Ivan Damgård, and Simon Ljungbeck (IACR ePrint 2026/3231, Dec 6 2026, to appear at PKC 2027)"
description: "Accepting a corruption threshold below one quarter of parties instead of the maximum possible lets two new Galois-ring MPC protocols achieve substantial efficiency gains over optimally resilient alternatives."
---

Secure multiparty computation (MPC) protocols are usually designed to tolerate the maximum number of corruptions possible for a given set of network and setup assumptions, but in many practical deployments improved efficiency may be preferable to optimal resilience. The authors investigate the performance gains available when fewer than a quarter of parties are assumed to be maliciously corrupted, presenting two MPC protocols in this regime, both based on Galois rings and supporting secure evaluation of arbitrary circuits modulo a prime power. Their first protocol provides computational security and extends pseudorandom secret sharing techniques to Galois rings, yielding communication-efficient MPC for a small number of players or a constant corruption threshold. The second protocol provides statistical security and introduces Player Elimination in Parallel (PEiP), a new technique that removes all parties whose preprocessing contributions are malformed in a constant number of rounds; combined with hyperinvertible matrices, PEiP enables a preprocessing phase with low round complexity and low communication overhead. The paper is a minor revision of a publication accepted to PKC 2027.
