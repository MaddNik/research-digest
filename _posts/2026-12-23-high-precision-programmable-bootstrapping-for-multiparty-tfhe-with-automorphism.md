---
title: "High-Precision Programmable Bootstrapping for Multiparty TFHE with Automorphism-Based Blind Rotation"
date: 2026-12-23 08:27:00 +0200
categories: [FHE]
tags: [tfhe, programmable-bootstrapping, blind-rotation, threshold-fhe]
link: https://eprint.iacr.org/2026/3507
byline: "Kang Hoon Lee and Ji Won Yoon (IACR ePrint 2026/3507, Dec 21 2026)"
description: "Automorphism-based blind rotation for multiparty TFHE gives 4-bit and 8-bit programmable bootstrapping in 34.8 ms and 122.9 ms with sixteen parties."
pick: "It speeds up programmable bootstrapping for multiparty TFHE by 21 to 25 times over earlier methods, directly relevant to TFHE accelerator work."
---

In multiparty TFHE, aggregating independently sampled secret shares reduces programmable bootstrapping precision at fixed parameters. Meta-PBS and extended bootstrapping compensate, but their CMux-based blind rotations cost more computation or larger keys as parties are added. The authors adapt them to automorphism-based blind rotation, giving AutoMeta and AutoEBS. AutoMeta uses the small refinement digits of Meta-PBS so each refinement rotation needs at most one key switch for bases two to five. AutoEBS uses the subring structure of the secret to rotate in an extended ring, with smaller bootstrapping keys through a signed-digit representation of the masks. Sequential key generation is adapted and analysed for privacy and noise. At 128-bit security with sixteen parties and ternary shares, single-threaded 4-bit and 8-bit PBS take 34.8 ms and 122.9 ms. AutoMeta is 21 times faster than EBS with indicator keys at 4 bits and 25 times faster than CMux-based Meta-PBS at 8 bits. Each extra Boolean function of a 4-bit input with AutoEBS costs 1.4 to 1.7 ms.
