---
title: "Beyond the Error Weight: Sequential Monte Carlo Lower Bounds on HQC's Decoding Failure Rate"
date: 2027-01-01 08:09:00 +0200
categories: [PQC]
tags: [hqc, code-based-cryptography, parameter-selection]
link: https://arxiv.org/abs/2612.45071
byline: "Yunfan Zhang and Weijun Fang (arXiv:2612.45071, Dec 28 2026)"
description: "Sequential Monte Carlo certifies 99 percent lower bounds on HQC decoding failure rates of 2 to the minus 121.38, 172.72 and 229.48, and a block-weight variance statistic finds weak keys and ciphertexts."
---

At HQC's target decoding failure rates of 2 to the minus 127, 192 and 256, direct simulation cannot observe a failure. The authors build a sequential Monte Carlo method that guides particles through rising decoder-margin thresholds, tests terminal failures with the reference decoder, and converts independent runs into one-sided lower confidence bounds. Joint sampling over all five sparse vectors certifies 99 percent lower bounds of 2 to the minus 121.38, 172.72 and 229.48 for HQC-1, HQC-3 and HQC-5, above the targets by 5.62, 19.28 and 26.52 bits. The largest single-block variance ranks conditional failure rates with Spearman correlation 0.904 to 0.965, against negative 0.083 to 0.258 for total-weight variance, and screening with it finds weak keys and ciphertexts with lower bounds 16.5 to 22.5 bits above the limits. A fixed public coordinate permutation is shown to suppress these weak instances at 5 to 9 percent KEM overhead, but certifying an upper bound on the failure rate remains open.
