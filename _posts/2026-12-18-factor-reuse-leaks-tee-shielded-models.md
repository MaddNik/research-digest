---
title: "Factor Reuse Leaks: Recovering TEE-Shielded Models from Obfuscated Weights"
date: 2026-12-18 08:33:00 +0200
categories: [Hardware Security]
tags: [trusted-execution-environment, model-extraction, weight-obfuscation, llm-security]
link: https://arxiv.org/abs/2612.26319
byline: "Hao Yang, Liuqiao Chen, Haifeng Qian, and Junqing Gong (arXiv:2612.26319, Dec 16 2026)"
description: "Reusing mask factors to save scarce TEE memory in TEE-shielded LLM partitioning links masked weights across layers, letting a cross-layer attack recover over 97 percent agreement with target answers on Llama models without any queries."
---

TEE-shielded LLM partition (TSLP) aims to keep fine-tuned weights private on a user's device by holding secret weight masks inside a trusted execution environment while an untrusted GPU computes with the masked weights, but because TEE memory is scarce, reusing the factors that form these masks across layers is attractive even though it links the masked weights across layers. The paper introduces FactorMatch, which exploits this link through cross-layer recovery by subtracting the public pretrained weights and removing the estimated common mask structure; in a controlled BERT example, factor reuse reduces logical secret storage by 91.7 percent. Across three classification model and task pairs, reuse raises mean cross-layer agreement with target answers by 34 to 45 percentage points, and on two Llama targets, cross-layer recovery exceeds 97 percent agreement without any queries. Using independent factor pools instead cuts this agreement to about 20 percent, yet layerwise recovery still reaches 99.34 percent and reproduces target-specific mistakes, leading the authors to conclude that TSLP protection must be evaluated against both the cross-layer and layerwise recovery routes.
