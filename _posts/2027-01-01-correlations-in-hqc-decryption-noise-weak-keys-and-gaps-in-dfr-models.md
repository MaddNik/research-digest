---
title: "Correlations in HQC Decryption Noise: Weak Keys and Gaps in DFR Models"
date: 2027-01-01 08:33:00 +0200
categories: [PQC]
tags: [hqc, code-based-cryptography, cryptanalysis, key-encapsulation]
link: https://eprint.iacr.org/2026/3689
byline: "Kirill Vedenev (IACR ePrint 2026/3689, Dec 30 2026)"
description: "HQC's Model 2 decryption noise analysis misses correlations from cyclic polynomial multiplication, so heuristic failure rates sit up to 2 to the 31.5 above the specification bounds, and weak keys exist."
---

HQC's IND-CCA2 security needs a negligible decryption failure rate, and exact noise analysis is intractable, so bounds rest on simplified models such as Model 2 of the specification, which treats the noise as invariant under coordinate permutations. The paper proves that for all three parameter sets, every nonzero-frequency complex Fourier coefficient of the integer noise products has a much heavier tail than Model 2 predicts. Since the inner code blocks occupy contiguous intervals of the ring, large low-frequency components raise the error rate on about half of all blocks at once without raising the expected total weight. Combined with single-block simulations, this gives heuristic failure estimates of 2 to the minus 120.4, 172.5 and 225.5 for HQC-1, HQC-3 and HQC-5. These exceed the Model 2 bounds by factors of 2 to the 7.5, 23.9 and 31.5. A class of weak keys with large low-frequency Fourier coefficients accounts for almost all of the excess. The estimates are heuristic.
