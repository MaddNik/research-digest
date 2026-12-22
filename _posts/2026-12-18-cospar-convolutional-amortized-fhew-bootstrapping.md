---
title: "CoSPAR: Convolutional Amortized FHEW Bootstrapping from Sparse Secrets"
date: 2026-12-18 08:22:00 +0200
categories: [FHE]
tags: [fhew, tfhe, sparse-secrets, amortized-bootstrapping]
link: https://eprint.iacr.org/2026/3317
byline: "Songyu Wu, Binwu Xiang, Hao Jiang, and Yi Deng (IACR ePrint 2026/3317, Dec 11 2026)"
description: "CoSPAR closes a logarithmic gap in sparse-secret amortized FHEW bootstrapping by evaluating secret shifts as convolutions, bootstrapping messages in as little as 0.80 milliseconds and beating prior work by up to 36.3 times."
---

In FHEW/TFHE bootstrapping, blind rotation natively requires O(n) homomorphic operations for an LWE secret of dimension n, and when the secret is sparse with Hamming weight h much smaller than n, the cost should ideally drop to O(h), but the prior amortized sparse-secret bootstrapping approach evaluates each secret shift bit by bit, leaving an O(log n) multiplicative gap from that target. CoSPAR closes this gap and achieves O(h) homomorphic operations per message by observing that, across a batch of n packed ciphertexts, decomposing the accumulators turns each secret shift into a linear convolution that can be evaluated via Fourier transforms rather than O(log n) sequential bit layers. The shift-based variant, CoSPAR-S, factors each shift into a small number of stages over short windows to keep evaluation keys compact and batch transforms fast, bootstrapping 4-, 6-, and 8-bit messages in 0.80 to 4.41 milliseconds per message, which is 2.79 to 2.89 times faster than the prior sparse-secret method and 1.48 to 4.07 times faster than a recent USENIX Security 2026 baseline. Extending the same convolutional approach to single-message bucket-based bootstrapping yields CoSPAR-B, which amortizes the O(n) key-assembly overhead of that scheme to O(h) operations per message, reducing per-message runtime by 4.9 to 36.3 times.
