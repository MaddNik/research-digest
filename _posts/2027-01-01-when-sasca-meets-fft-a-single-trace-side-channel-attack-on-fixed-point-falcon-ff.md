---
title: "When SASCA Meets FFT: A Single-Trace Side-Channel Attack on Fixed-Point Falcon FFT"
date: 2027-01-01 08:38:00 +0200
categories: [Hardware Security]
tags: [falcon, side-channel, belief-propagation, key-recovery]
link: https://eprint.iacr.org/2026/3703
byline: "Zihao Xin, Zhe Liu, and Jiafei Wu (IACR ePrint 2026/3703, Dec 30 2026)"
description: "The first single-trace SASCA on constant-time fixed-point Falcon FFT recovers keys on a Cortex-M4 STM32F405 from memory loads and stores alone."
---

Single-trace soft-analytical side-channel attacks on NTTs are well studied, but Falcon's FFT was unexplored, and recent embedded Falcon implementations use constant-time 64 to 128-bit fixed-point arithmetic. Two obstacles arise: non-modular carries expand variable domains up to 2 to the 128, and complex butterflies form over 3,000 cycles of length 4 that destabilise loopy belief propagation. The authors use the narrow integer support of secret coefficients, Bayesian variable elimination, and asymmetric and binary-tree clustering to compress the Falcon-512 FFT from 11,776 variable nodes to 382 without length-4 cycles. Two-iteration sum-product belief propagation then infers 512-coefficient posteriors from per-limb Hamming-weight leakage in about a minute on a GPU. Lattice methods (I-DSRNA and JQLD) finish key recovery when a trace exposes FFT(f), or both FFT(f) and FFT(g). In simulation over 100 Falcon-512 keys, recovery is 100 percent at low signal-to-noise ratios, and on an ARM Cortex-M4 STM32F405, memory loads and stores alone give 100 percent single-trace key recovery across Q64.64, Q32.32 and 96-bit Q32.64 implementations.
