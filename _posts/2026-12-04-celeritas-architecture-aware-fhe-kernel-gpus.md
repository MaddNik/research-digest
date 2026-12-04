---
title: "Celeritas: Architecture-Aware FHE Kernel Generation Across Diverse GPUs"
date: 2026-12-04 08:15:00 +0200
categories: [FHE]
tags: [ckks, gpu-acceleration, bootstrapping, kernel-generation]
link: https://arxiv.org/abs/2612.06132
byline: "Siddharth Jayashankar et al. (arXiv:2612.06132, Dec 3 2026)"
description: "Celeritas generates CKKS kernels specialized to each target GPU's hardware balance, bootstrapping in 6.6 milliseconds on an NVIDIA B300 and running encrypted ResNet-50, BERT-Base, and Llama3-8B workloads 1.8 to 2.2 times faster than prior work."
---

GPUs differ in memory bandwidth, arithmetic throughput, and native instruction support, so optimizations tuned for one GPU are often suboptimal or even counterproductive on another, a problem compounded by kernel fusion producing diverse call shapes that favor different execution strategies. Celeritas is a code-generation framework that specializes CKKS kernels to the target GPU and fused kernel shape, guided by an architectural analysis of FHE bottlenecks that adapts algorithms to each GPU's limiting resource and leverages Tensor Cores in various formats. On an NVIDIA B300 GPU, Celeritas runs CKKS bootstrapping in 6.6 milliseconds, twice as fast as the prior Cerium system, and in 3.8 milliseconds with multi-GPU scaling. Applications run 1.8 to 2.2 times faster than prior work: on eight B300s, ResNet-50 classifies an encrypted ImageNet image in 0.89 seconds, encrypted BERT-Base runs in 4.5 seconds, and Llama3-8B prefill runs in 22 seconds, and on a next-generation VR200 GPU, Celeritas bootstraps in 4.4 milliseconds with four VR200s roughly matching the speed of eight B300s.
