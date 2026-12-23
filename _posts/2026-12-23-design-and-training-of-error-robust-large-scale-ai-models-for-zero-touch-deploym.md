---
title: "Design and training of error-robust large-scale AI models for zero-touch deployment on photonic tensor train accelerators"
date: 2026-12-23 08:14:00 +0200
categories: [Photonics]
tags: [photonic-computing, machine-learning, hardware-acceleration]
link: https://arxiv.org/abs/2612.36956
byline: "Anferney Walther et al. (arXiv:2612.36956, Dec 22 2026)"
description: "A digital twin training framework lets tensor train models run on photonic accelerators without per-chip calibration, with 90% of simulated chips within 2 points of digital accuracy on Fashion-MNIST."
---

Photonic tensor train accelerators could cut the energy and cost of AI inference, but hardware non-idealities degrade accuracy, especially for large models. Characterising every non-ideality helps, yet it needs costly calibration of each individual chip. The authors present a digital twin framework that trains models in a hardware-aware way so they are robust to such errors and can be deployed with no per-chip calibration. In simulation, multilayer perceptrons in tensor train form with up to 1.3 million parameters run on photonic accelerators without calibration. On Fashion-MNIST, 90% of simulated chips reach accuracy within 2 percentage points of the same model on a digital computer. The results are simulations for typical assumed non-idealities, not measurements on fabricated chips.
