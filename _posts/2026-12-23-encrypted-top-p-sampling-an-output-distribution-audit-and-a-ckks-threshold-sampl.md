---
title: "Encrypted Top-p Sampling: An Output-Distribution Audit and a CKKS Threshold Sampler"
date: 2026-12-23 08:02:00 +0200
categories: [FHE]
tags: [ckks, encrypted-inference, llm-inference, threshold-encryption]
link: https://arxiv.org/abs/2612.29811
byline: "Ye Ye and Weicheng Wang (arXiv:2612.29811, Dec 18 2026)"
description: "Input-independent noise plus argmax cannot reproduce top-p sampling, so the authors audit a published encrypted decoder and present a CKKS threshold sampler."
---

An encrypted language-model service that returns only a sampled token must choose it without decrypting the logits. A published encrypted decoder claims to reproduce top-p, but the authors show that input-independent noise followed by argmax cannot do so for V of at least 3 tokens and p between 1/V and 1. With exact argmax, the printed noise law confines output to a fixed one-logit window. On teacher-forced logits from eight models and six datasets, its mean total variation distance from top-p at p = 0.9 is 0.199 to 0.508, and in generation it resembles greedy decoding, reducing diversity and pass@k. The authors present a CKKS threshold sampler and give conditions under which its decisions match exact arithmetic. With uniform secrets, 638 of 640 draws were clean and inside the nucleus. Under sparse secrets, the first sample cost 2.4 times as much as a softmax-only comparator, and the original scored run completed only 19 of 20 positions before repair.
