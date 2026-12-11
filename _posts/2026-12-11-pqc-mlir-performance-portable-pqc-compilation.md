---
title: "pqc-mlir: Performance-Portable Compilation of Post-Quantum Cryptography Across CPU Architectures"
date: 2026-12-11 08:08:00 +0200
categories: [PQC]
tags: [ml-kem, ml-dsa, compiler, implementation]
link: https://arxiv.org/abs/2612.14665
byline: "Hsuan-Yun Hung, Jenq-Kuen Lee, and Jia-Hui Su (arXiv:2612.14665, Dec 9 2026)"
description: "An MLIR-based compiler generates ML-KEM and ML-DSA implementations for RISC-V, x86-64, and AArch64 from one algorithmic description, beating liboqs 0.16.0 median execution time on all 90 tested benchmark cases."
---

Fast post-quantum cryptography implementations usually need architecture-specific hand tuning, which makes performance portability across CPU architectures difficult. The authors present pqc-mlir, an MLIR-based compiler that generates high-performance ML-KEM and ML-DSA implementations for RISC-V, x86-64, and AArch64 from a single unified algorithmic description, using four domain-specific dialects that preserve cryptographic semantics across algorithm expansion, module-lattice sampling, polynomial arithmetic, and SHA-3 computation. These abstractions enable optimizations such as bound-aware modular arithmetic, vectorized rejection sampling, cost-driven Keccak batching, and sparse polynomial multiplication, lowered through a shared vector framework targeting RVV, AVX2, AVX-512, and NEON. Across 90 benchmark cases on five platform configurations, pqc-mlir achieves lower median execution time than liboqs 0.16.0 in every measured case, with relative execution times from 0.25 to 0.97 times the baseline, and geometric-mean speedups of 2.0 to 4.9 times over scalar lowering with LLVM auto-vectorization. Differential testing confirms the generated code agrees with liboqs output for all six parameter sets on tested inputs, though the authors note that side-channel security and formal implementation assurance remain outside the scope of this performance-oriented prototype.
