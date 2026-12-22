---
title: "FastPOKÉ-4D: Efficient and Secure Public-Key Encryption via Four-Dimensional Isogenies"
date: 2026-12-18 08:15:00 +0200
categories: [PQC]
tags: [isogeny-based-encryption, four-dimensional-isogenies, poke, pkc-2027]
link: https://eprint.iacr.org/2026/3344
byline: "Jianming Lin, Kaizhan Lin, Saiyu Wang, Chang-An Zhao, and Yuhao Zheng (IACR ePrint 2026/3344, Dec 13 2026)"
description: "FastPOKÉ-4D introduces a new isogeny-generation algorithm that avoids explicit four-dimensional isogeny computations, speeding up the POKE-4D public-key encryption variant by up to 2.83 times in key generation."
---

POKE, introduced by Basso and Maino at Eurocrypt 2025, is one of the fastest isogeny-based public-key encryption protocols based on a SIDH-like structure and higher-dimensional representations, and its four-dimensional variant POKE-4D has attracted attention because its scalar masking matrix resists the generalized MOXZ adaptive attack. Despite this favorable security property, POKE-4D suffers from an efficiency bottleneck caused by four-dimensional isogeny computations during key generation and decryption. This paper proposes TwinPathGenIso, an algorithm for generating and evaluating an isogeny that admits an efficient four-dimensional representation while avoiding explicit four-dimensional isogeny computations during key generation, and combines this acceleration with an explicit POKE-4D framework and a quadratic twist trick to construct FastPOKE-4D. The authors establish IND-CPA security in the random oracle model under an explicit computational assumption and provide a C implementation that, for the NIST-I parameter set, achieves speedups of 2.83 times (key generation) and 1.90 times (encryption) over POKE, and 3.15 times and 1.68 times over PIKE, at the cost of a more expensive decryption phase.
