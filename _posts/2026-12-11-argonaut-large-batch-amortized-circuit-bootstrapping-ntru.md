---
title: "Argonaut: Large-Batch Amortized Circuit Bootstrapping via NTRU"
date: 2026-12-11 08:17:00 +0200
categories: [FHE]
tags: [tfhe, ntru, circuit-bootstrapping, lookup-tables]
link: https://eprint.iacr.org/2026/3237
byline: "Hongyu Wang et al. (IACR ePrint 2026/3237, Dec 7 2026)"
description: "Argonaut is a scalable amortized circuit bootstrapping scheme for TFHE built on a compact NTRU ciphertext structure, achieving up to 34.0 times speedup over a prior amortized scheme and up to 987.6 times speedup on confidential blockchain workloads on GPU."
---

TFHE-style fully homomorphic encryption is well suited to logic-intensive workloads through versatile bootstrapping, but bootstrapping individual messages and circuit gates has prohibitive computational overhead, and prior amortized circuit bootstrapping (ACBS) schemes that pack ciphertexts to share bootstrapping cost do not scale their amortization gains with increasing packing capacity. The authors present Argonaut, a scalable ACBS scheme built on a compact NTRU-based ciphertext structure that supports large-batch message packing while maintaining amortization efficiency. They identify an inherent convolutional property of coefficient-wise key combinations and exploit it with an exact NTT-based block convolution algorithm using the overlap-save method, unlocking the computational benefits of block one-hot keys in batched blind rotation, and they recast the ACBS output representation to generate CMux-compatible ciphertexts for efficient lookup table evaluation via CMux trees and vertical packing. Compared with state-of-the-art amortized and non-amortized circuit bootstrapping schemes, Argonaut achieves speedups of up to 34.0 times and 13.6 times respectively, and it accelerates encrypted decision forests and confidential blockchains by up to 194.2 times and 4.5 times on CPUs, and 987.6 times and 24.3 times on GPUs, compared with Concrete-ML and TFHE-rs.
