---
title: "TEEBleed: Trust-Boundary Vulnerabilities in TEE-Protected DNN Frameworks"
date: 2026-12-11 08:30:00 +0200
categories: [Hardware Security]
tags: [trusted-execution-environment, model-extraction, memory-disclosure]
link: https://eprint.iacr.org/2026/3245
byline: "JungHyeon Park and Seungkwang Lee (IACR ePrint 2026/3245, Dec 7 2026)"
description: "TEEBleed shows that five open-source TEE-shielded DNN partitioning frameworks let an attacker who controls output sizes read past the bounds of protected model state, achieving complete model recovery on multiple framework-platform combinations."
---

On-device deep neural network inference can use a Trusted Execution Environment (TEE) to protect model state from a compromised Rich Execution Environment (REE), and TEE-shielded DNN partitioning (TSDP) frameworks split computation between the REE and TEE to limit the performance and memory overhead of running an entire model inside the resource-constrained TEE. The authors identify a trust-boundary vulnerability in which an REE-controlled output size can bound memory reads without sufficient validation against a protected source object's actual size, and they present TEEBleed, a cross-framework attack that manipulates output sizes under full REE attacker control to induce out-of-bounds disclosure of protected data into REE-visible memory. They analyze five open-source TEE-based frameworks for DNN and machine learning workloads, DarkneTZ, PPFL, SmartZone, TensorShield, and DeepTrust-RT, across three platforms, NVIDIA Jetson Orin Nano, RADXA ROCK4B+, and Raspberry Pi 3B+, finding direct reuse of the vulnerable path in two frameworks and the same missing validation in two related modified trusted-application paths. Experiments show protected model-state disclosure including complete recovery of targeted model state in multiple framework-platform settings, with reconstructed models for DarkneTZ, PPFL, and DeepTrust-RT matching the Top-1 predictions of their victim models on all 1,000 test inputs per framework, demonstrating that TEE isolation alone is insufficient when modified trusted-application paths retain unsafe bounds handling.
