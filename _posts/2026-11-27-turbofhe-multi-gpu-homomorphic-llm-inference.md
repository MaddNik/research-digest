---
title: "TurboFHE: An Efficient and Scalable Multi-GPU Framework for Homomorphic LLM Inference"
date: 2026-11-27 08:20:00 +0200
categories: [FHE]
tags: [ckks, multi-gpu, llm-inference, compiler-optimization]
link: https://arxiv.org/abs/2611.29244
byline: "Honghui You et al. (arXiv:2611.29244, Nov 22 2026)"
description: "TurboFHE automatically compiles CKKS inference programs into efficient multi-GPU executables, outperforming hand-tuned parallelization plans for homomorphic large language model inference."
---

Fully homomorphic encryption allows privacy-preserving large language model inference but remains computationally demanding, and existing multi-GPU FHE inference systems rely on expert-crafted parallelization plans that generalize poorly across hardware and applications. The authors present TurboFHE, a framework that automatically compiles CKKS inference programs into efficient multi-GPU executables by splitting different computation-graph nodes at the ciphertext and polynomial level. A measurement-based performance model guides a hardware-aware planner that jointly optimizes task partitioning, placement, operand residency, and transfer scheduling, and a backend generates optimized GPU kernels executed with CUDA graphs and selective point-to-point transfers. On a single A100 GPU, TurboFHE achieves a 24.5 times speedup over a prior system's reported BERT-Base inference latency, and for a Llama-3-8B workload it outperforms another prior system's hand-crafted plans by 1.14, 1.16, and 1.24 times on 2, 4, and 8 GPUs respectively. On A100 GPUs, TurboFHE reaches 98.0, 91.8, and 79.3 percent parallel efficiency on 2, 4, and 8 GPUs for the same workload.
