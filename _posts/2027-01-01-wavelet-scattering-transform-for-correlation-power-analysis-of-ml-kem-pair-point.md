---
title: "Wavelet Scattering Transform for Correlation Power Analysis of ML-KEM Pair-Pointwise Multiplication under Temporal Countermeasures"
date: 2027-01-01 08:19:00 +0200
categories: [Hardware Security]
tags: [ml-kem, power-analysis, side-channel, side-channel-countermeasure]
link: https://eprint.iacr.org/2026/3601
byline: "Yliess MENET (IACR ePrint 2026/3601, Dec 24 2026)"
description: "Wavelet scattering preprocessing restores correlation power analysis of ML-KEM pair-pointwise multiplication against random delays and clock jitter, where realignment and spectral baselines fail under jitter."
---

Correlation power analysis recovers secret coefficients of ML-KEM pair-pointwise multiplication, but it needs aligned traces, which random delays and clock jitter break. The author uses the wavelet scattering transform as non-profiled preprocessing before the analysis, since it is invariant to time shifts up to an averaging scale and stable under small deformations. On public Cortex-M4 traces of one pair-pointwise multiplication with simulated delays and jitter, the attack works under a delay once the averaging scale reaches the delay amplitude, and under jitter the averaging alone suffices. Higher scattering orders widen the working region and lower the number of traces needed. Because desynchronisation also removes the time window non-profiled analysis uses to drop false candidates, a decision rule based only on public values keeps the correct pair. Against realignment and spectral baselines, the transform is the only one that survives clock jitter. The delays and jitter are simulated on public traces of a single operation.
