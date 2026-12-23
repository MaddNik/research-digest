---
title: "How Fast Can You Do the NTT of ML-DSA on ARM Cortex-M4?"
date: 2026-12-23 08:23:00 +0200
categories: [PQC]
tags: [ml-dsa, ntt, embedded-systems, implementation]
link: https://eprint.iacr.org/2026/3450
byline: "Tun-You Chien, Han-Hsuan Lin, and Bo-Yin Yang (IACR ePrint 2026/3450, Dec 18 2026)"
description: "A four-instruction Barrett-based butterfly cuts ML-DSA NTT cycles on Cortex-M4 by 10.7%, the inverse NTT by 6.5% and the small-input NTT by 15.3% against the state of the art."
---

ML-DSA (FIPS 204) uses NTTs modulo the 23-bit prime 8380417, and the best earlier 32-bit Cortex-M4 NTTs use Montgomery multiplication at five instructions per butterfly. The authors present a four-instruction butterfly based on Barrett multiplication by a constant. They reorganize layer merging as 2+3+3 and merge the last inverse NTT layer with its final scaling. For inputs with very small coefficients, such as the secret s1 and the challenge c, the first two layers need no modular reduction, at ten instructions per four coefficients. Compared with the state of the art on the Cortex-M4, the NTT uses 10.7% fewer cycles, the inverse NTT 6.5% fewer, and the small-input NTT 15.3% fewer.
