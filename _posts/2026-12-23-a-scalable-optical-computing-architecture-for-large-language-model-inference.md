---
title: "A Scalable Optical Computing Architecture for Large Language Model Inference"
date: 2026-12-23 08:06:00 +0200
categories: [Photonics]
tags: [photonic-computing, llm-inference, wavelength-division-multiplexing]
link: https://arxiv.org/abs/2612.33469
byline: "Yuxuan Deng, Lu He, and Xiangdong Zhang (arXiv:2612.33469, Dec 20 2026)"
description: "A multichip optical architecture sharing activations by wavelength-division multiplexing runs Qwen feed-forward layers at 12-bit resolution within 0.005 perplexity of 16-bit floating point in simulation."
pick: "It tackles scaling photonic computing to real LLMs, with simulated 12-bit accuracy near 16-bit floating point and nearly halved feed-forward time."
---

Optical processors could speed up large language model inference only if they handle large weight matrices, keep numerical accuracy and cut time per token. The proposed architecture uses wavelength-division multiplexing to share input activations across chips. Activation magnitudes are encoded once before the light is split, and each chip determines the signs of its products independently, which decouples the number of input modulators from the number of output rows computed in parallel. The same array design covers every feed-forward projection in four Qwen models from about 600 million to over 7 billion parameters. In simulation of Qwen3-0.6B, calibrating the readout range per projection brings perplexity at 12-bit resolution within 0.005 of the 16-bit reference without retraining. At a fixed modulator budget, output parallelism doubles and the estimated feed-forward time nearly halves, given fast readout and high input bandwidth. All results are simulated and cover feed-forward projections.
