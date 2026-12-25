---
title: "LPMGen: Generating Vectorized NTT-Based Polynomial Multipliers for Lattice Cryptography"
date: 2026-12-25 08:15:00 +0200
categories: [PQC]
tags: [ntt, avx-512, implementation, lattice-cryptography]
link: https://arxiv.org/abs/2612.41018
byline: "Jieyu Zheng (arXiv:2612.41018, Dec 24 2026)"
description: "LPMGen generates vectorised AVX2 and AVX-512 NTT polynomial multipliers that use 6.9% fewer cycles than pq-crystals assembly for ML-KEM."
pick: "A generator for NTT multipliers that beats hand-written ML-KEM and ML-DSA assembly, relevant to anyone optimising lattice arithmetic in hardware or software."
---

Vectorised NTT-based polynomial multiplication needs extensive manual optimisation whenever the ring or target architecture changes. LPMGen is a code generator with C and Jasmin backends that jointly optimises coefficient layouts and modular reductions across forward NTT, pointwise multiplication and inverse NTT. A cost model shortlists schedules and an autotuner picks compiled kernels on the target processor. On an Intel Xeon Platinum 8380 across 23 dimension and modulus pairs, generated C code cuts cycles by 6.9% for ML-KEM and 5.6% for ML-DSA against pq-crystals assembly. The Jasmin backend uses 9.5% fewer cycles than libjade for ML-KEM and 20.4% fewer than formosa-mldsa for ML-DSA. For Saber the result depends on the compiler: 27.7% fewer cycles than Toom-Cook with Clang, but 8.2% more than the multi-modulus NTT with GCC.
