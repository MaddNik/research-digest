---
title: "ABLE: Anchor-Based Linear Equivalence for Reconstructing DRAM Address Mappings"
date: 2026-12-04 08:32:00 +0200
categories: [Hardware Security]
tags: [dram, rowhammer, reverse-engineering, memory-security]
link: https://arxiv.org/abs/2611.40493
byline: "Jiajie Wen et al. (arXiv:2611.40493, Nov 30 2026)"
description: "ABLE reverse-engineers undocumented DRAM bank XOR functions using F2 linear equivalence, reaching a 99 percent mean success rate in 2 to 15 seconds and running 12 to 27 times faster than the prior DARE tool across 12 Intel and AMD platforms."
---

Understanding how physical addresses map to DRAM bank coordinates underpins Rowhammer exploitation and memory-security analysis, but modern CPUs leave their XOR bank functions undocumented, and existing reverse-engineering tools struggle because fixed pairwise bit-flip probes miss single-bit functions and cross-function bit sharing, global linear-system solvers break under residual timing false positives, and brute-force mask search incurs exponential overhead. ABLE, short for Anchor-Based Linear Equivalence, reframes bank-mapping reconstruction as an F2 linear equivalence problem, observing that any partition-preserving basis is functionally identical to the hardware's bank indices and targeting a reduced basis where each independent function holds a unique, non-shared anchor bit. After filtering non-bank bits and grouping symmetric bits, ABLE selects an anchor basis and assigns remaining bits through controlled joint bit flipping stabilized by majority voting over independent conflict pairs. Across 12 Intel and AMD DDR4 and DDR5 setups, ABLE reaches a 99 percent mean success rate, ranging from 94 to 100 percent, in 2 to 15 seconds without huge pages, running 12 to 27 times faster than the prior DARE tool.
