---
title: "TAU: Fast Secure Transformer Inference Using Only Generic MPC Correlations"
date: 2026-12-25 08:19:00 +0200
categories: [Cryptography]
tags: [mpc, transformer-inference, private-inference, lookup-tables]
link: https://eprint.iacr.org/2026/3542
byline: "Guy Zyskind (IACR ePrint 2026/3542, Dec 22 2026)"
description: "TAU does secure transformer inference in plain secret sharing using only generic MPC correlations, with a GeLU protocol using 17.98 times less communication than SHAFT."
---

Nonlinear layers are the main bottleneck in arithmetic MPC transformer inference. Function secret sharing gives low online latency but needs function-specific dealer keys, and plain secret sharing costs more on nonlinear layers. TAU builds IntervalSelect, which compares a secret with n public thresholds using small digit-by-digit lookup tables from generic input-independent correlations. Its GeLU protocol uses 17.98 times less communication and is 6.05 to 6.50 times faster than SHAFT, in 7 rounds instead of 19. RadixSoftmax uses 51% fewer rounds and 16.43 times less communication at length 128. On unmodified GPT-2 and BERT, TAU cuts latency 2.90 to 4.02 times on LAN against SHAFT and is 4.45 to 9.88 times faster than Sigma. A Gemma 4 E4B next-token query with fixed weights takes 31.59 s on LAN.
