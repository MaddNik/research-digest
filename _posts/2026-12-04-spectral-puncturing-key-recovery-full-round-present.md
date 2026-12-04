---
title: "Spectral Puncturing: Statistical Theory and Key Recovery for Full-Round PRESENT"
date: 2026-12-04 08:23:00 +0200
categories: [Cryptography]
tags: [present-cipher, linear-cryptanalysis, key-recovery, block-cipher]
link: https://eprint.iacr.org/2026/3128
byline: "Zhongfeng Niu, Kai Hu, and Meiqin Wang (IACR ePrint 2026/3128, Nov 30 2026)"
description: "A new statistical framework for multidimensional linear cryptanalysis with spectral puncturing gives an analytical key-recovery attack on full 31-round PRESENT-128 with predicted success probability 52 percent and expected time 2^126.93 encryptions."
---

The authors develop a statistical framework for multidimensional linear key recovery with spectral puncturing and instantiate it for the PRESENT block cipher. Bijective pushforwards place core correlations and observable characters in a common inner-product space, where orthogonal projection separates structural correlations from a residual described by a uniform-sphere model, while independent uniform input whitening explains the zero key-ensemble mean without assuming zero correlations at fixed keys, and a uniform-permutation model gives exact wrong-key moments. For 31-round PRESENT-128, the recovery procedure combines material-equivalence classes, fast Walsh-Hadamard transforms, and exact key-schedule folding, and under the stated statistical and verification-cost models the full-codebook configuration has predicted success probability 52 percent and expected time 2^126.93 full encryptions, with storage under 2^114 64-bit blocks. The paper also covers partial codebooks and 30-round variants, and a 16-bit Small-PRESENT experiment with 30,000 correct keys measured 54.5 percent acceptance against a frozen 52 percent prediction, exposing a discrepancy in the Gaussian approximation that the authors note affects only the statistical model rather than the full-size cost estimates, which remain analytical.
