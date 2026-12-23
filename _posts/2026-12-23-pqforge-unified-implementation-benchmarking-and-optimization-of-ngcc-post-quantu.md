---
title: "PQForge: Unified Implementation, Benchmarking, and Optimization of NGCC Post-Quantum Candidates on ARM and RISC-V"
date: 2026-12-23 08:26:00 +0200
categories: [PQC]
tags: [benchmarking, risc-v, implementation, post-quantum]
link: https://eprint.iacr.org/2026/3496
byline: "Ningyue Zhang et al. (IACR ePrint 2026/3496, Dec 21 2026)"
description: "PQForge puts all 119 candidates of China's NGCC post-quantum program into one framework and reports median speedups of 2.19 times on ARM and 3.05 times on RISC-V."
---

China's NGCC program lists 119 post-quantum candidates but had no open, systematic optimization and measurement corpus. PQForge builds them in one framework with one known-answer-test harness and one paired measurement protocol. The authors optimize and measure 118 candidates with 576 parameter sets on ARM (Apple M4 Pro) and 104 candidates with 503 sets on RISC-V (SpacemiT K3, RVA23 vector crypto), with memory and size data for 1087 configurations. Median end-to-end gains over each platform's reference are 2.19 times on ARM and 3.05 times on RISC-V, peaking at 606 and 174 times. Widening vector lanes is not itself an optimization on a throughput-limited vector unit, and the largest headroom is invisible to function-level profiles. Within-family spread exceeds between-family differences by one to two orders of magnitude, and the most widely declared crypto extensions are the least productive. The code is released under Apache-2.0.
