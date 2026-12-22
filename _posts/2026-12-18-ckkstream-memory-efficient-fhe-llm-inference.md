---
title: "CKKStream: Memory-Efficient Fully Homomorphic LLM Inference via Quantized Plaintext Streaming"
date: 2026-12-18 08:17:00 +0200
categories: [FHE]
tags: [ckks, llm-inference, gpu-acceleration, plaintext-streaming]
link: https://arxiv.org/abs/2612.19702
byline: "Yongwoo Oh and Hyoungshick Kim (arXiv:2612.19702, Dec 12 2026)"
description: "CKKStream cuts the encoded-weight storage needed for encrypted LLM inference by up to 57.5 times and runs the full 32-layer LLaMA-3.1-8B decoder stack on a single 32 gigabyte GPU."
---

Fully homomorphic encryption (FHE) can protect user inputs during large language model inference, but existing systems do not scale to modern checkpoints because CKKS encoding expands public model weights to hundreds of gigabytes and nonlinear operators must span the widest range the whole network produces, forcing costly bootstrapping. CKKStream is a checkpoint-compiled FHE inference system for the public-model setting, where model weights are public but user inputs and intermediate activations stay encrypted; its quantized plaintext streaming stores CKKS weight plaintexts as narrow pre-RNS coefficients and only materializes the level-specific residue-number-system representation when each weight is used. Its softmax, SiLU, and RMSNorm operators use a separate compiled domain per layer and head, cutting normalization depth to 14 and softmax normalization to two bootstraps. Against a baseline with a reported 694 gigabyte expanded-plaintext footprint, CKKStream reduces encoded-weight storage to 12.1 to 85.9 gigabytes, an 8.1 to 57.5 times reduction, and runs the complete 32-layer LLaMA-3.1-8B decoder stack on a 32 gigabyte NVIDIA RTX 5090, reproducing every PyTorch decision on MRPC and matching the plaintext next token on 98 to 99 percent of WikiText-2 windows at a modest perplexity cost.
