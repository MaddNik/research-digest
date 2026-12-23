---
title: "A General Cube-Root Discrete Logarithm Attack on Pairing-Based Cryptography"
date: 2026-12-23 08:36:00 +0200
categories: [Cryptography]
tags: [cryptanalysis, pairing-based-cryptography, parameter-selection]
link: https://eprint.iacr.org/2026/3546
byline: "Gautam Botrel (IACR ePrint 2026/3546, Dec 22 2026)"
description: "An orbit-batching discrete logarithm algorithm runs in about r to the 1/3 time in pairing target groups when r minus 1 has a suitable divisor, placing BLS12-381 near 2 to the 85 operations in a unit-cost RAM model."
---

The paper gives an unconditional algorithm with cost about r to the 1/3 for discrete logarithms in prime-order r subgroups of finite fields, hence in pairing target groups, whenever r minus 1 has a suitable divisor. Orbit batching uses field addition to compress multiplicative cosets into Frobenius-invariant Gaussian periods and evaluates them in amortized near-constant time per point via one rational generating function. With preprocessing of about r to the 1/2, online time drops to about r to the 1/4. Because pairing-friendly families parameterize r polynomially, this gives smoothness-free attacks across BLS12, BN and BLS24, and r to the 1/3 attacks on families such as BW13, BW14, BLS18 and KSS18. A GPU demonstration solves the 118-bit Cocks-Pinch challenge CP3-240. For BLS12-381 the unit-cost RAM complexity is about 2 to the 85, against about 2 to the 126 for Pollard rho and STNFS, but an Omega(r to the 1/3) memory barrier keeps practical deployments protected.
