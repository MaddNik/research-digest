---
title: "ALCHEMY: Modular Auto-Parallel GPU Compilation for Lattice-Based Cryptography"
date: 2026-12-18 08:12:00 +0200
categories: [PQC]
tags: [gpu-acceleration, kyber, dilithium, mlir-compiler]
link: https://arxiv.org/abs/2612.22348
byline: "Xingyu Jiang, Chenya Sun, Xiao Liang, and Zhengrong Wang (arXiv:2612.22348, Dec 14 2026)"
description: "ALCHEMY is a compiler framework that generates fused GPU implementations for lattice-based KEMs, signatures, and proof systems, beating NVIDIA cuPQC on Kyber and Dilithium and providing the first efficient GPU implementation of LaBRADOR."
---

Lattice-based cryptography increasingly spans key encapsulation mechanisms, signatures, and proof systems that share highly parallel polynomial arithmetic, but their GPU implementations remain mostly handwritten and scheme-specific, creating a recurring engineering burden and leaving demanding prover workloads such as lattice-SNARK pipelines without reusable infrastructure. ALCHEMY turns this manual optimization problem into a structured compilation problem by combining a ring-aware polynomial substrate, a structured kernel contract, and an MLIR-based lowering pipeline that generates fused GPU implementations while keeping protocol-specific logic explicit and bounded. The authors instantiate one stack across Kyber, Dilithium, and LaBRADOR, and across end-to-end workloads ALCHEMY achieves geometric mean speedups of 1.30 times over NVIDIA's state-of-the-art cuPQC for Kyber and 1.10 times for Dilithium, up to 1.44 times. For LaBRADOR, ALCHEMY provides the first efficient GPU implementation and achieves roughly 100 times the throughput of the state-of-the-art CPU implementation, and the authors plan to open-source ALCHEMY along with the protocol implementations.
