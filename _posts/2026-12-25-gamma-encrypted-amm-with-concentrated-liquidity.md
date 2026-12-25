---
title: "Gamma: Encrypted AMM with Concentrated Liquidity"
date: 2026-12-25 08:24:00 +0200
categories: [FHE]
tags: [ckks, gpu-acceleration, bootstrapping, lookup-tables]
link: https://eprint.iacr.org/2026/3567
byline: "Jung Hee Cheon et al. (IACR ePrint 2026/3567, Dec 23 2026)"
description: "Gamma evaluates Uniswap-style concentrated liquidity under CKKS and executes an encrypted trade in 86.4 ms on one GPU at 64 bits of precision."
pick: "A CKKS application with high-precision comparison, lookup tables and bootstrapping on a GPU, which gives concrete latency numbers for an accelerator builder."
---

Automated market makers normally give traders no privacy, and the few private designs only offer an anonymity set. Gamma aims at single-trade privacy together with concentrated liquidity, so that traders do not rely on others and liquidity providers keep capital efficiency. It homomorphically evaluates the Uniswap v3 and v4 liquidity logic, which can involve hundreds of price ticks, and uses CKKS SIMD to avoid a latency blowup. The contributions are high-precision CKKS methods for comparison, inversion, lookup tables and bootstrapping. With 64 bits of precision and 1,024 price intervals, a trade takes 86.4 ms on a single GPU, or 54.1 ms amortised. An extension to 256 bits of precision takes 179.4 ms.
