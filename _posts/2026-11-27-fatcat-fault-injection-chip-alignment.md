---
title: "FATCAT: Fault Injection Attacks Targeting Chip-level Alignment"
date: 2026-11-27 08:34:00 +0200
categories: [Hardware Security]
tags: [fault-injection, electromagnetic-attack, model-alignment, embedded-ai]
link: https://arxiv.org/abs/2611.31129
byline: "Peter Horvath et al. (arXiv:2611.31129, Nov 23 2026)"
description: "A non-invasive electromagnetic fault injection attack on GPU-accelerated systems-on-chip silently eliminates refusal behavior in large language and vision-language models, and on a robotic arm it causes hazardous physical motion."
---

Model alignment is the primary mechanism for making modern foundation models refuse malicious prompts, but existing adversarial evaluations implicitly assume the underlying hardware is trustworthy. The authors present FATCAT, which they describe as the first physical fault-injection attack able to eliminate refusal in modern large language and vision-language models, using a non-invasive electromagnetic fault injection attack on GPU-accelerated systems-on-chip that requires only physical access and neither software execution privileges nor model-layer access. An autonomous radio-frequency side-channel trigger synchronizes electromagnetic faults to the prompt prefill phase, corrupting safety-critical memory transactions in off-chip and on-chip LPDDR memory without crashing the system or otherwise disturbing model coherence. On an NVIDIA Jetson Orin Nano and AGX Thor running Llama 3.2 1B and Gemma 3 1B, localized physical faults reliably force the models to fulfill restricted requests, showing that model-level alignment alone provides no robust security guarantee without hardware-level fault tolerance. The authors further demonstrate physical-world consequences on a six-degree-of-freedom robotic manipulator controlled by a SmolVLA vision-language-action policy, where the attack silently corrupts the model and forces the arm into abrupt, hazardous lunges, including two instances where the arm attempted to pinch one of the paper's authors.
