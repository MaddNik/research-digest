---
title: "Power Side-Channel Evaluation using Multi-FPGA Systems"
date: 2026-11-27 08:32:00 +0200
categories: [Hardware Security]
tags: [side-channel-analysis, fpga-emulation, processor-security, pre-silicon-evaluation]
link: https://arxiv.org/abs/2611.32652
byline: "Yaswanth Tavva et al. (arXiv:2611.32652, Nov 24 2026)"
description: "Scissors, a security-aware multi-FPGA partitioning method, improves pre-silicon power side-channel evaluation of complex out-of-order processors, needing far fewer traces for key recovery than unpartitioned or security-unaware partitioned designs."
---

Complex out-of-order processors are hard to evaluate for power side-channel leakage before tapeout, since a single FPGA often lacks sufficient capacity while conventional CAD-based analysis is too slow for the trace counts practical attacks require, and existing multi-FPGA partitioning schemes are not security-aware, which hurts attack performance. The authors present Scissors, a security-aware multi-FPGA partitioning approach that uses side-channel vulnerability factor analysis to identify signals correlated with the secret key, keeping strongly key-correlated signals confined to one measured FPGA partition while moving the rest to separate support FPGAs to improve observability of the leakage. Evaluated through RTL simulation and physical measurement on a two-FPGA testbed using frequency-domain correlation power analysis with a Hamming-weight leakage model, RTL ablation shows only 68 to 71 high-vulnerability-factor signals dominate key recovery. For a single-core processor, Scissors recovers the key with 12,000 traces compared with 49,000 for an unpartitioned design and 43,000 for a prior partitioning tool, improving correct-key correlation by 2.83 times, and for a quad-core processor that exceeds a single FPGA's capacity, Scissors cuts required traces from 111,000 to 66,000 while also reducing RTL-to-bitstream generation time from over 61 hours to under 7 hours.
