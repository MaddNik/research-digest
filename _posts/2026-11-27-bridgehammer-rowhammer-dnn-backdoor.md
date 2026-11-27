---
title: "BridgeHammer: DNN Backdoor Attack via CPU-iGPU Shared-memory Rowhammer"
date: 2026-11-27 08:33:00 +0200
categories: [Hardware Security]
tags: [rowhammer, model-integrity, heterogeneous-soc, fault-injection]
link: https://arxiv.org/abs/2611.34684
byline: "Yufei Wang, Saion K. Roy, and Yunsi Fei (arXiv:2611.34684, Nov 25 2026, DATE 2027)"
description: "BridgeHammer implants a backdoor into deep learning models running on integrated GPUs by using CPU-side Rowhammer bit flips on memory shared between the CPU and iGPU, achieving an average 88.9 percent attack success rate across six model configurations."
---

Heterogeneous systems-on-chip share physical memory between CPUs and integrated GPUs, creating a path for CPU-side memory corruption to compromise the integrity of deep learning models run on the iGPU, but implanting a targeted backdoor requires carefully chosen weight changes that face two challenges: finding vulnerable DRAM locations that actually hold the targeted weights, and timing the fault to align memory placement before zero-copy binding and inference. The authors present BridgeHammer, a Rowhammer-based backdoor attack that coordinates targeted weight placement before zero-copy binding for the iGPU with fault injection timed just before inference, after which the iGPU uses the corrupted model for all subsequent inferences. They evaluate BridgeHammer on a heterogeneous Intel CPU-iGPU platform using OpenVINO, targeting ResNet-20, VGG-16, and ResNet-50 at both INT8 and FP32 precision. Across all six configurations, BridgeHammer achieves an 88.9 percent average attack success rate and 86.3 percent average clean accuracy, with reliable target-page placement and bit-flip reproduction, demonstrating a new integrity vulnerability on heterogeneous CPU-iGPU SoCs that motivates cross-domain memory integrity protections.
