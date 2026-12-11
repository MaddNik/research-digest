---
title: "ReFuzzRTL: Fuzzing RISC-V RTL with Reinforcement Learning and Mined Assertions"
date: 2026-12-11 08:34:00 +0200
categories: [Hardware Security]
tags: [hardware-trojans, rtl-verification, risc-v, fuzzing]
link: https://arxiv.org/abs/2612.11070
byline: "Mohammad Reza Heidari Iman, Oscar Francisco Lopez Carrasco, and Giorgio Di Natale (arXiv:2612.11070, Dec 7 2026)"
description: "A reinforcement-learning-based RTL fuzzer with a multi-armed bandit mutation engine detects all nine hardware Trojans injected into three RISC-V processor designs while improving coverage over existing techniques."
---

Hardware verification faces escalating challenges as processor designs grow more complex, with random testing failing to systematically explore corner cases and formal verification struggling with scalability, while machine-learning-guided verification has been limited by scarce high-quality assertion datasets and weak stimulus generation. The authors present ReFuzzRTL, a reinforcement-learning-based RTL fuzzing framework combining intelligent mutation selection with adaptive assertion processing and validation, built around two innovations: a multi-armed bandit mutation engine using UCB1 and epsilon-greedy strategies that dynamically optimizes stimulus generation, and a systematic assertion fault-tagging and filtering procedure that identifies potentially unreliable mined assertions for adaptive mutation selection and property-level validation during fuzzing. Evaluated on three RISC-V processor architectures, Boom, Rocket, and CVA6, ReFuzzRTL improves coverage and differential-mismatch detection efficiency and successfully detects all nine hardware Trojans injected into the designs for testing. The authors also release ReFuzzRTL as an open research platform with automated reporting and standardized datasets to support future machine-learning-assisted hardware verification work.
