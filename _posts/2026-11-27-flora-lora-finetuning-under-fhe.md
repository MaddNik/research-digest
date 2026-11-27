---
title: "FLoRA: LoRA Fine-Tuning for Language Models under Fully Homomorphic Encryption"
date: 2026-11-27 08:16:00 +0200
categories: [FHE]
tags: [low-rank-adaptation, encrypted-inference, privacy-preserving-ml, language-models]
link: https://eprint.iacr.org/2026/3033
byline: "Omar Ahmed and Nektarios Georgios Tsoutsos (IACR ePrint 2026/3033, Nov 25 2026)"
description: "FLoRA trains and runs low-rank adapters for a language model entirely on fully homomorphically encrypted data, keeping fine-tuning inputs confidential from an untrusted cloud provider."
---

Deploying and fine-tuning language models on cloud infrastructure exposes sensitive prompts and proprietary datasets to the plaintext processing that low-rank adaptation (LoRA) normally requires, which creates a privacy risk when the cloud provider is not trusted. The authors introduce FLoRA, a privacy-preserving framework for encrypted language model fine-tuning and inference using fully homomorphic encryption. FLoRA trains low-rank adapters and performs inference entirely on encrypted data, keeping data confidential from the serving environment throughout both training and inference. The authors evaluate FLoRA by fine-tuning the SmolLM2-360M model on the SST-2 sentiment dataset and report stable performance and efficiency for this privacy-preserving adaptation approach.
