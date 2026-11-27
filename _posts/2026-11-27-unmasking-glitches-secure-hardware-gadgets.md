---
title: "Unmasking Glitches: Why Secure Hardware Gadgets Still Leak"
date: 2026-11-27 08:28:00 +0200
categories: [Hardware Security]
tags: [side-channel-analysis, masking, glitches, probing-security]
link: https://eprint.iacr.org/2026/3030
byline: "Dev M. Mehta et al. (IACR ePrint 2026/3030, Nov 24 2026)"
description: "Gate-level evaluation of three masked AND gadgets with formal probing security guarantees shows that timing perturbations from input transitions, clock skew, and temperature still create reproducible, data-dependent glitch leakage."
---

Probing-based security notions, including glitch-aware extensions such as the robust probing model, underpin the design and verification of masked hardware and enable systematic gadget construction and automated verification, yet prior work has shown that temperature or voltage manipulation can still induce leakage often attributed to transient glitches without a clear root cause. The authors perform a gate-level evaluation of three representative masked AND gadgets, HPC2, HPC3, and COMAR, under timing perturbations from input transitions, clock skew, and temperature variation, finding that all three factors share a common mechanism: they create timing differences in signal arrivals that alter glitch onset, duration, and propagation. They introduce three metrics to determine whether a glitch reveals sensitive value-dependent behavior, based on changes in glitch behavior across sensitive equivalence classes, variation of glitch timing with the sensitive value, and recurrence of glitches on the same internal node for one value but not another. Using these metrics along with HSPICE supply-current and glitch-only correlation analyses, the authors show that timing perturbations induce reproducible, sensitive-value-dependent glitches, and they support the finding with post-silicon optical probing measurements that confirm the same timing-difference mechanism in real secure gadgets. The results show that gadgets with formal probing security and composability guarantees can still exhibit observable, data-dependent glitch patterns, motivating timing-aware refinement layers for secure hardware evaluation.
