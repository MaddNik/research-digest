---
title: "Timing-Based Exact Weight Extraction from Folded Deep Equilibrium Networks"
date: 2027-01-01 08:20:00 +0200
categories: [Hardware Security]
tags: [timing-side-channel, model-extraction, fpga-security, key-recovery]
link: https://eprint.iacr.org/2026/3606
byline: "Grégoire Tournois (IACR ePrint 2026/3606, Dec 24 2026)"
description: "Execution timing alone recovers all 528 core parameters of a fixed-point folded deep equilibrium network on an FPGA bit-exactly, in 87 seconds or 25 to 43 minutes depending on threshold access."
pick: "It extracts every weight of a model on an FPGA from timing alone, a direct warning for anyone building early-exit or data-dependent hardware accelerators."
---

A folded deep equilibrium network reuses one hardware layer until the change between consecutive states falls below a stopping threshold. Early exit saves time and energy on easy inputs but makes latency a direct function of the secret weights. The author recovers all parameters of the recurrent core of a fixed-point network on an FPGA from timing alone, up to a permutation of hidden coordinates, without reading outputs or internal registers. A single timed status read acts as a noiseless 1-bit oracle, with zero errors in 8 million board tests. When the attacker can set the threshold, binary search extracts all 528 parameters bit-exactly in 87 seconds. With the threshold locked, bisection on count-change boundaries still determines every weight, taking 25 to 43 minutes across three weight sets on the board. Random dummy iterations, timing jitter and count rounding raise query cost but do not prevent extraction, and a constant iteration count closes the channel at the price of dynamic-compute savings. The abstract reports fitting to state dimension 24 in software and stalling at 32, so scaling to larger models is unshown.
