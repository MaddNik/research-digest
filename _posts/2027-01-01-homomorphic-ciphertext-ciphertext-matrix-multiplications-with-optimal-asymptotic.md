---
title: "Homomorphic Ciphertext--Ciphertext Matrix Multiplications with Optimal Asymptotic Key-Switching Complexity"
date: 2027-01-01 08:40:00 +0200
categories: [FHE]
tags: [matrix-multiplication, key-switching, lower-bounds, ckks]
link: https://eprint.iacr.org/2026/3706
byline: "Lawrence Lim et al. (IACR ePrint 2026/3706, Dec 30 2026)"
description: "Ciphertext-ciphertext matrix multiplication under high slot utilization needs a tight theta of n to the 2/3 key switches, with 20 to 31 percent lower latency than Tricycle."
---

In slot-encoded schemes such as BGV, BFV and CKKS, matrix multiplication cost is governed by key switching from rotations and relinearizations. Under low slot utilization, with O(n cubed) slots per ciphertext, multiplying two n by n matrices takes O(log n) rotations, but under high utilization, with O(n squared) slots, the best known algorithms need O(n) rotations, and sublinear complexity was open. Building on bicyclic encodings, the authors give the first construction with O(n to the 2/3) key switches, O(n) multiplications and multiplicative depth one. They prove matching lower bounds of Omega(n) multiplications and Omega(n to the 2/3) total key switches, and extend the analysis to ciphertext-plaintext multiplication, where they say these are the first key-switching lower bounds. Against Tricycle, the implementation cuts latency by 30.8 and 20.1 percent and key switches by 35.4 and 25.8 percent for (99 by 100) times (100 by 101) and (125 by 126) times (126 by 127) products.
