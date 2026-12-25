---
title: "Five Rounds Suffice: Strong Quantum Security of Feistel Networks"
date: 2026-12-25 08:16:00 +0200
categories: [Cryptography]
tags: [block-cipher, provable-security, quantum-cryptography]
link: https://eprint.iacr.org/2026/3524
byline: "Yuexing Yue, Hailun Yan, and Siwei Sun (IACR ePrint 2026/3524, Dec 22 2026)"
description: "Five rounds of a balanced Feistel network are a strong quantum-secure pseudorandom permutation, with advantage at most 16 q squared over 2 to the n over 2."
---

Four Feistel rounds give a strong pseudorandom permutation classically, are insecure against quantum superposition queries, and seven rounds were previously shown to suffice. Whether five rounds suffice was open. The authors prove it: for balanced five-round Feistel on 2n bits with independent uniform round functions, the distinguishing advantage is at most the minimum of 1 and 16 q squared over 2 to the n over 2 for q adaptive quantum queries in both directions. They adapt Carolan's compressed-oracle framework, using a spectral bound on the outer functions and a uniqueness argument for the global matching on a forest. Both outer functions can be derived from one n-bit key in the tweakable setting. For unbalanced Feistel with a 4 to 3 split, the query bound for constant advantage improves from 2 to the n over 4 to 2 to the 2n over 7.
