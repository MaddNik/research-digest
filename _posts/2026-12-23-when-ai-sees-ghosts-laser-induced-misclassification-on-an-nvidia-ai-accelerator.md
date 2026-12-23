---
title: "When AI Sees Ghosts: Laser-Induced Misclassification on an NVIDIA AI Accelerator"
date: 2026-12-23 08:33:00 +0200
categories: [Hardware Security]
tags: [fault-injection, hardware-security, machine-learning, electromagnetic-side-channel]
link: https://eprint.iacr.org/2026/3536
byline: "Karim M. Abdellatif (IACR ePrint 2026/3536, Dec 22 2026)"
description: "Back-side laser fault injection on an NVIDIA Jetson Nano consistently misclassifies MNIST digits without knowledge of the model weights."
---

Deep learning inference runs increasingly on dedicated accelerators such as NVIDIA GPUs, which widens the physical attack surface. This is presented as the first experimental study of laser fault injection applied directly to an NVIDIA Jetson Nano SoC to cause misclassification at inference time. The authors characterise the chip's electromagnetic leakage to find the prediction window and thin the silicon from about 400 to about 160 micrometres for back-side illumination. Synchronised laser pulses then corrupt on-chip computation. On an MLP trained on MNIST, a digit 7 is consistently misread as 0 or 2 without prior knowledge of the weights, alongside collateral anomalies such as timeouts and invalid DGEMM argument errors. The authors propose hardware and software countermeasures, including a dummy-layer obfuscation scheme, but the abstract reports no evaluation of them. The experiments cover one small model on one device.
