---
title: "Rounding the Security in HAETAE’s Hyperball Sampler"
date: 2026-12-23 08:28:00 +0200
categories: [PQC]
tags: [lattice-signatures, discrete-gaussian-sampling, rejection-sampling, provable-security]
link: https://eprint.iacr.org/2026/3515
byline: "Hyeongmin Choe and Julien Devevey (IACR ePrint 2026/3515, Dec 21 2026)"
description: "A rigorous security analysis of HAETAE's fixed-point hyperball sampler finds four gaps, bounds the loss at 3 bits under four constraints, and its fixes are adopted in HAETAE v1.2.0 and v1.2.1."
---

HAETAE, a candidate for the Korean signature standard, uses a fixed-point constant-time hyperball sampler built on a rejection-based discrete Gaussian sampler, with a CDT layer, uniform low bits and a polynomial approximation of the exponential. The authors find four gaps in the provable-security analysis caused by precision choices: the exponential approximation, the CDT, using a discrete in place of a continuous Gaussian, and the fixed-point arithmetic. They prove that under four constraints an implementation loses at most 3 bits of security against the ideal framework, using Renyi divergences. Explicit remedies leave key and signature sizes unchanged, and the HAETAE team adopted all six changes after private disclosure. The corrected implementations stay constant-time, but AVX2 signing takes about 1.6 times the cycles of the July 2024 baseline. They also give a lower bound on the commitment min-entropy needed for the ideal scheme's proof.
