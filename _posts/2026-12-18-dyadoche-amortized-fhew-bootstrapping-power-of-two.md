---
title: "DyadocHE: Amortized FHEW Bootstrapping over Power-of-Two Cyclotomics"
date: 2026-12-18 08:21:00 +0200
categories: [FHE]
tags: [fhew, tfhe, amortized-bootstrapping, power-of-two-cyclotomics]
link: https://eprint.iacr.org/2026/3321
byline: "Songyu Wu et al. (IACR ePrint 2026/3321, Dec 11 2026)"
description: "DyadocHE is the first efficient amortized FHEW/TFHE bootstrapping framework for general secrets natively over power-of-two cyclotomics, reaching amortized runtimes as low as 6.37 milliseconds under NTRU."
pick: "Amortized TFHE bootstrapping that works over power-of-two cyclotomics, the rings that FFT and NTT hardware is usually built for."
---

Amortized FHEW/TFHE bootstrapping improves throughput by refreshing multiple ciphertexts simultaneously within polynomial moduli, but existing constructions face a trade-off: transform-based schemes for general secrets rely on prime-order cyclotomics, while power-of-two constructions only achieve practical efficiency with sparse secrets. DyadocHE is presented as the first efficient amortized FHEW bootstrapping framework for general secrets natively over power-of-two cyclotomics, built on a new Transposed Cyclotomic CRT that gives an exact sparse factorization of negacyclic polynomial multiplication tailored to amortized blind rotation, achieving O(2 to the rho minus 1 times n to the 1 over rho) amortized complexity across rho stages for batch size n. This factorization lets the preceding computation be reused across arbitrary lookup tables, enabling multi-LUT evaluation on each message without noise amplification or precision loss, and the authors also instantiate the scheme under NTRU, where carefully designed initial blind rotation eliminates inter-stage scheme switching and reduces noise growth. The implementation achieves amortized runtimes of 16.63 to 143.12 milliseconds under RLWE and 6.37 to 41.35 milliseconds under NTRU across precisions of 6 to 8 bits.
