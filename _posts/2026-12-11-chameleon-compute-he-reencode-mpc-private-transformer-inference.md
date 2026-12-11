---
title: "Chameleon: Compute in HE, Re-encode via MPC for Private Transformer Inference"
date: 2026-12-11 08:21:00 +0200
categories: [FHE]
tags: [transformer-inference, hybrid-he-mpc, latency]
link: https://arxiv.org/abs/2612.11328
byline: "Caokai Liang et al. (arXiv:2612.11328, Dec 7 2026)"
description: "Chameleon evaluates all Transformer operators under homomorphic encryption and restricts MPC to sparse block-boundary re-encoding, achieving up to 4.0 times speedup over prior hybrid systems and far fewer interaction rounds on BERT-base."
---

Privacy-preserving Transformer inference aims to protect both user inputs and proprietary model parameters, but existing hybrid systems that evaluate linear operators with homomorphic encryption (HE) and nonlinear operators with secure multiparty computation (MPC) make inference highly sensitive to network latency because of frequent interactive nonlinear evaluation. The authors present Chameleon, a low-interaction hybrid framework that evaluates all Transformer operators in HE while restricting MPC to secure re-encoding and refresh at selected HE-block boundaries, replacing frequent operator-level interaction with sparse block-level interaction. This is realized through HE Computation, MPC Re-encoding (HCMR), whose execution rules compose heterogeneous HE representations efficiently while avoiding model-wide bootstrapping, and through subring-adaptive SinC packing that accelerates matrix-heavy blocks by packing independent block-product tasks into otherwise unused capacity. In matched CPU experiments, Chameleon achieves up to 4.0 times and 3.5 times speedups over two prior hybrid systems called BLB and BumbleBee, and on BERT-base it uses 22.8 times and 32.6 times fewer interaction rounds than BLB and BOLT. At 400 megabits per second, raising round-trip time from 0.5 to 120 milliseconds adds only 16 seconds to Chameleon's runtime, versus 4.9 and 10.9 minutes for BLB and BumbleBee.
