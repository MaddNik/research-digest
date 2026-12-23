---
title: "Finite-Sample Lower Confidence Bounds on HQC Decryption Failure Rates via Multilevel Splitting"
date: 2026-12-23 08:18:00 +0200
categories: [PQC]
tags: [hqc, code-based-cryptography, parameter-selection, provable-security]
link: https://eprint.iacr.org/2026/3423
byline: "Jihoon Jang and Donggeun Kwon (IACR ePrint 2026/3423, Dec 17 2026)"
description: "Multilevel splitting gives lower confidence bounds on HQC decryption failure under cyclic products that exceed the failure rates proved for Model 2."
---

The question is how much error positions change the decoding failure probability in HQC, comparing cyclic products with Model 2 of the specification, with uniform messages and the reference decoder. Under independent uniform fixed-weight inputs, a multilevel splitting procedure gives simultaneous coverage of at least 1 minus 2 to the minus 20 for 16 prespecified quantities, evaluated with 48 pseudorandom confirmation runs. The lower confidence bounds on the average failure rate under cyclic products are 2 to the minus 124.45, minus 177.49 and minus 236.90 for HQC-1, HQC-3 and HQC-5. The proved upper bounds under Model 2 are 2 to the minus 128.12, minus 196.33 and minus 257.22. Permuting retained error positions uniformly lowers joint failure probability by more than 2 to the minus 128, 192 and 256 on one prespecified interval per parameter set. The specification lists a different HQC-1 threshold of 2 to the minus 127, which the full failure rate also exceeds. The results depend on the stated assumptions and the reference code's exponents.
