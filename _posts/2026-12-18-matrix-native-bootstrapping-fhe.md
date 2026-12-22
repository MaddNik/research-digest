---
title: "Matrix-Native Bootstrapping for Matrix-Native Fully Homomorphic Encryption"
date: 2026-12-18 08:20:00 +0200
categories: [FHE]
tags: [gentry-lee-scheme, matrix-fhe, bootstrapping, gpu-acceleration]
link: https://eprint.iacr.org/2026/3331
byline: "Rending Ouyang, Heng Zhang, Pan Xiao, Jian Liu, Cong Zhang, Kui Ren, and Chun Chen (IACR ePrint 2026/3331, Dec 12 2026)"
description: "AirShip batches blind rotations across ciphertext slices using the Gentry-Lee scheme's native matrix operations, achieving 8.03 to 12.32 times speedups and bootstrapping sixteen 256 by 256 matrices in 118 milliseconds on one GPU."
---

The Gentry-Lee (GL) fully homomorphic encryption scheme natively supports batched matrix operations, making it attractive for matrix-intensive applications, and prior work (SHIP) showed that CKKS bootstrapping can be reorganized into a shallow, highly parallelizable computation that laid the foundation for low-depth bootstrapping in GL. However, the existing low-depth GL bootstrapping method largely leaves GL's native matrix-processing capability untapped, since its dominant stage applies secret-dependent blind rotation independently to each ciphertext slice. This paper presents AirShip, a low-depth bootstrapping method tailored to GL that batches blind rotations across all slices using GL's native matrix operations, reducing bootstrapping cost while exposing additional parallelism, and it further introduces ring-aware optimizations for key switching, number-theoretic transforms, and slot-to-coefficient conversion. AirShip achieves speedups of 8.03 to 12.32 times over the prior low-depth method across the evaluated parameter sets, and on a single GPU it bootstraps a ciphertext containing sixteen 256 by 256 complex matrices in 118 milliseconds.
