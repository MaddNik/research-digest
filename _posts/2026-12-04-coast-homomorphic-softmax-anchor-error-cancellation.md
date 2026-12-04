---
title: "COAST: Accurate and Efficient Homomorphic Softmax via Anchor Error Cancellation"
date: 2026-12-04 08:19:00 +0200
categories: [FHE]
tags: [homomorphic-softmax, ckks, llm-inference, bootstrapping]
link: https://arxiv.org/abs/2612.00710
byline: "Rui Li, Wenyuan Wu, and Weijie Miao (arXiv:2612.00710, Dec 1 2026)"
description: "COAST reconstructs homomorphic softmax from a low-cost, coarse log-partition anchor so that shared anchor error cancels during normalization, cutting maximum absolute error by up to 7.3 times 10^4 and speeding up computation by up to 4.80 times over prior methods."
---

Softmax is expensive under homomorphic encryption because accurately approximating its exponential and reciprocal operations over wide dynamic ranges requires high multiplicative depth and costly bootstrapping. COAST reconstructs probabilities from the original logits using a low-cost, coarse log-partition anchor, and cancellation of the shared anchor error during normalization relaxes intermediate precision requirements and reduces bootstrapping overhead. The authors establish an output-error bound over specified approximation domains and show that for fixed polynomial degrees, COAST has O(n) time complexity and O(log n) multiplicative depth for n logits. Zero-shot plaintext evaluation on five benchmarks with Llama-3.1-8B, Qwen3.8-27B, and Gemma-4-31B shows COAST largely preserves model accuracy, and in 128-key encrypted experiments it reduces maximum absolute error by factors of up to 3.0 times 10^4 and 7.3 times 10^4 and achieves speedups of up to 2.36 times and 4.80 times compared to the THOR (CCS 2025) and Cho et al. methods respectively.
