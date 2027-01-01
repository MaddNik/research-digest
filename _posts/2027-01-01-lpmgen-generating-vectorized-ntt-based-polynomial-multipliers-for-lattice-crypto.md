---
title: "LPMGen: Generating Vectorized NTT-Based Polynomial Multipliers for Lattice Cryptography"
date: 2027-01-01 08:24:00 +0200
categories: [PQC]
tags: [ntt, avx-512, implementation, ml-kem]
link: https://eprint.iacr.org/2026/3612
byline: "Jieyu Zheng (IACR ePrint 2026/3612, Dec 24 2026)"
description: "LPMGen generates AVX2 and AVX-512 NTT multipliers that cut cycles by 6.9 percent for ML-KEM and 5.6 percent for ML-DSA against pq-crystals assembly."
---

Vectorised NTT-based polynomial multiplication for lattice cryptography needs heavy manual tuning whenever the ring or the vector architecture changes. LPMGen is a code generator for AVX2 and AVX-512 with C and Jasmin backends. It jointly optimises coefficient layouts and modular reductions across the forward NTT, the NTT-domain multiplication and the inverse NTT, using a cost model to shortlist schedules and an autotuner to pick compiled kernels on the target processor. Tested on an Intel Xeon Platinum 8380 across 23 dimension and modulus pairs, generated C uses 6.9 percent fewer cycles than pq-crystals assembly for ML-KEM and 5.6 percent fewer for ML-DSA. The Jasmin backend uses 9.5 percent fewer cycles than libjade for ML-KEM and 20.4 percent fewer than formosa-mldsa for ML-DSA, and it uses 17.1 to 42.0 percent fewer than three NGCC submissions. For Saber with Clang it beats Toom-Cook by 27.7 percent, but with GCC it stays within 1 percent of Toom-Cook and uses 8.2 percent more cycles than the multi-modulus NTT.
