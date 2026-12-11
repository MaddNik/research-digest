---
title: "MatNova: Asymptotically Efficient Matrix Triple PCGs with GPU Acceleration"
date: 2026-12-11 08:26:00 +0200
categories: [Cryptography]
tags: [pseudorandom-correlation-generators, secure-two-party-computation, gpu]
link: https://eprint.iacr.org/2026/3233
byline: "Neha Jawalkar et al. (IACR ePrint 2026/3233, Dec 6 2026)"
description: "MatNova is the first implementation of a pseudorandom correlation generator for matrix triples, achieving a 10 to the 6th power speedup and 3 times 10 to the 5th power less communication than prior PCG-based approaches for secure two-party computation."
---

Efficient secure two-party computation relies on correlated randomness, and pseudorandom correlation generators (PCGs) let parties expand such randomness locally from short correlated seeds, but while practical PCGs exist for simple correlations like oblivious linear evaluation, generating the matrix triples needed for secure machine learning and data analytics has remained costly. The authors present a new PCG construction for matrix triples that reduces seed size by at least a factor of k, the matrix dimension, and computational cost by a factor of r log k with r settable to 64, achieving a 3,000 times reduction in seed size and 360 times fewer field operations than the best prior PCG construction for 2,048 instances of 512 by 512 matrix triples. They extend the construction to convolution triples and authenticated matrix triples, and present MatNova, the first implementation of a matrix-triple PCG, with optimized CPU and GPU versions. Compared with prior PCG-based approaches using simpler correlations, MatNova achieves a 10 to the 6th power speedup and a 3 times 10 to the 5th power reduction in communication, and compared with the best GPU-based homomorphic encryption systems for generating matrix triples, MatNova achieves a 17 to 43 times speedup and reduces communication by 1,541 to 8,808 times.
