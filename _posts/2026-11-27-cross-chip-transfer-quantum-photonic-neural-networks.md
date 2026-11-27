---
title: "Cross-chip transfer in quantum photonic neural networks"
date: 2026-11-27 08:05:00 +0200
categories: [Photonics]
tags: [quantum-photonics, photonic-neural-networks, fabrication-variability, chip-to-chip-transfer]
link: https://arxiv.org/abs/2611.34313
byline: "Iqra Bashir et al. (arXiv:2611.34313, Nov 25 2026)"
description: "A Monte Carlo ensemble training method lets a single set of parameters for a quantum photonic neural network transfer across fabrication variability between chips without per-chip retraining."
---

Fabrication variability makes it difficult to reuse one set of trained parameters across a batch of quantum photonic chips without extra chip-specific optimization. The authors examine how device-specific compensation and task tolerance affect cross-chip performance, and show for squared operator loss that reducing a chip's own error through compensation tends to increase expected loss on independent chips. To address this, they introduce Monte Carlo ensemble training, which optimizes one shared parameter set by averaging losses over simulated chip realizations drawn from a statistical model of fabrication-induced parameter errors. In simulations of a quantum photonic neural network, this method reduces mean conditional process infidelity and increases mean postselection probability on unseen chips for CNOT synthesis and Ising dynamics tasks, compared with single-chip training, sharpness-aware training, and a covariance-informed variant. In a classification task, high accuracy persists despite substantial changes in the underlying optical transformation, and the trained shared parameters can be reused without device-specific retraining on unseen chips drawn from the same fabrication distribution.
