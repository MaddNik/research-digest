---
title: "Security Margins at Negligible Cost in FHE Bootstrapping with Sparse Secrets"
date: 2026-12-23 08:31:00 +0200
categories: [FHE]
tags: [ckks, bootstrapping, key-switching, parameter-selection]
link: https://eprint.iacr.org/2026/3528
byline: "Ilaria Chillotti et al. (IACR ePrint 2026/3528, Dec 22 2026)"
description: "Using a smaller modulus with radix decomposition during sparse-secret encapsulation raises estimated sparse-secret attack security from 464.5 to 559.2 bits at Hamming weight 128, with unchanged bootstrapping runtime."
---

Sparse secrets make FHE bootstrapping efficient, and sparse-secret encapsulation lets encryption use dense secrets with large moduli. Recent improved attacks on RLWE with sparse secrets that exploit ring structure show that some earlier parameter sets fall short of their claimed security, and further attacks may follow. Sparser keys would then need to be denser, which slows bootstrapping. The authors build on existing key-switching techniques and use a smaller modulus during encapsulation, with only minimal changes to bootstrapping. Because CKKS usually uses RNS decomposition in key switching, which does not fit a smaller modulus, they use a radix decomposition instead. They implement it, benchmark it, study noise theoretically and estimate security with current estimators. Estimated security against sparse-secret attacks rises from 464.5 to 559.2 bits at Hamming weight 128 and from 161.8 to 183.7 bits at weight 32, with effectively unchanged bootstrapping runtime.
