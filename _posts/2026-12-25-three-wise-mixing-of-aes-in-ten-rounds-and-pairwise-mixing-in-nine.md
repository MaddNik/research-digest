---
title: "Three-Wise Mixing of AES in Ten Rounds and Pairwise Mixing in Nine"
date: 2026-12-25 08:26:00 +0200
categories: [Cryptography]
tags: [aes, block-cipher, provable-security]
link: https://eprint.iacr.org/2026/3572
byline: "Jianhua Wang and Siwei Sun (IACR ePrint 2026/3572, Dec 23 2026)"
description: "AES is shown to mix three plaintexts to within 0.88 times 2 to the minus 128 statistical distance after ten rounds, and two plaintexts after nine."
---

The paper compares the joint distribution of AES ciphertexts for a fixed tuple of distinct plaintexts with that of a uniformly random permutation, using the same independently uniform whitening and round keys for all encryptions. For three plaintexts the statistical distance is proved to be below 0.88 times 2 to the minus 128 after ten rounds. For two plaintexts it is below 2 to the minus 133 after nine rounds. After six rounds it exceeds 2 to the minus 83, which rules out 2 to the minus 128 statistical security at six rounds for two or more plaintexts.
