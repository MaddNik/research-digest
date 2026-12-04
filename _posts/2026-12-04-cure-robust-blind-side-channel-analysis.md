---
title: "CURE: Robust Blind Side-Channel Analysis under Noisy Pseudo-Labels"
date: 2026-12-04 08:31:00 +0200
categories: [Hardware Security]
tags: [side-channel-analysis, deep-learning, blind-sca, pseudo-labels]
link: https://eprint.iacr.org/2026/3135
byline: "Jintong Yu et al. (IACR ePrint 2026/3135, Dec 1 2026)"
description: "CURE strengthens deep learning-based blind side-channel analysis against noisy pseudo-labels using two new components, tolerating injected Gaussian noise up to sigma equals 1.8 and points-of-interest windows up to 1000 samples on AES and ASCON."
---

Most side-channel analysis techniques require knowledge of the corresponding plaintexts or ciphertexts, which can be inaccessible in practical settings such as OCB-mode encryption and EMV payment systems, motivating blind side-channel analysis that works without that information through a three-phase procedure. Recent deep learning-based blind frameworks recover keys by training neural networks to refine pseudo-labeled traces, but their effectiveness depends on pseudo-label reliability, which degrades under high measurement noise and wide points-of-interest windows, exposing two limitations: cluster-center meta-weight validation sets become unreliable under low signal-to-noise leakage, and single-model pseudo-label correction is vulnerable to confirmation bias from early fitting to wrong labels. CURE addresses both limitations while retaining the meta-weighting principle of the prior TAME method, adding Leakage-Loss Reliability Estimation, which estimates pseudo-label reliability from loss behavior over the full training set, and Cross-Model Leakage Co-Training, which trains two independently initialized correction models that exchange and fuse meta-weight signals to mitigate single-model bias. Evaluated against existing methods on AES, Kyber, and ASCON under a 4 by 4 grid of injected-noise standard deviations and points-of-interest window sizes, CURE consistently outperforms the comparison methods and, on AES and ASCON, tolerates injected Gaussian noise up to sigma equals 1.8 and points-of-interest windows up to 1000 samples.
