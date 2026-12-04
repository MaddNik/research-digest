---
title: "ZKCache: Cache Side-Channel Attacks on Zero-Knowledge Machine Learning Systems"
date: 2026-12-04 08:33:00 +0200
categories: [Hardware Security]
tags: [cache-side-channel, zero-knowledge-ml, model-extraction, halo2]
link: https://arxiv.org/abs/2611.39602
byline: "Sen Deng et al. (arXiv:2611.39602, Nov 29 2026)"
description: "ZKCache recovers a hidden neural network's architecture from cache contention during zero-knowledge proof generation, reaching 98.6 percent operator-type accuracy and exact topology recovery for ResNet-18 in 83.3 percent of trials."
---

Zero-knowledge machine learning lets a prover convince a verifier that a neural network was evaluated correctly while keeping the model, the input, or both private, which is useful for protecting a proprietary model inside a hosted proving service, but zero-knowledge protects only the proof transcript, not the proving software's memory-access behavior. ZKCache shows that an unprivileged process sharing a CPU with the prover, with no shared memory and no privileged performance counters, can recover the proprietary architecture purely from cache contention during proof generation by pairing cache-contention measurements with a source-level model of how a network's shape drives the prover's work, combining learned trace evidence with exact structural constraints to recover operator types, hyperparameters, and the computation graph. Evaluated on two open-source Halo2-based zero-knowledge machine learning systems, EZKL and TeleSparse, on VGG16 and ResNet-18, ZKCache recovers operator types with 98.6 percent accuracy and hyperparameters with 93.2 percent accuracy, and for ResNet-18 it recovers the exact topology, meaning the complete operator-type sequence together with all residual connections, in 83.3 percent of trials. The authors also show the leak is mitigable through a compiler defense that groups shape-compatible layers under a developer-specified budget, hiding per-layer parameters for a 53 percent end-to-end overhead, demonstrating that transcript-level zero knowledge alone does not keep a model's architecture secret.
