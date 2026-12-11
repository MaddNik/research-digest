---
title: "Arbitrary Spectral Synthesis with Neural-Network-Controlled Photonic Integrated Circuits: A Numerical Study"
date: 2026-12-11 08:04:00 +0200
categories: [Photonics]
tags: [programmable-photonics, spectral-synthesis, neural-network-control]
link: https://arxiv.org/abs/2612.10367
byline: "Clement Deleau et al. (arXiv:2612.10367, Dec 7 2026)"
description: "A neural network trained on a differentiable circuit model predicts modulator settings for programmable photonic integrated circuits to synthesize arbitrary spectra thousands of times faster than random-start least-squares fitting."
---

Programmable photonic integrated circuits (PICs) can be reconfigured to implement arbitrary spectral responses, but finding the modulator settings that reproduce a desired response is a highly degenerate inverse problem usually solved by repeated black-box optimization. The authors numerically study six circuit architectures over the 1540 to 1560 nanometer band against 1,024 human-designed target spectra, finding that a hybrid cascade of Mach-Zehnder interferometers with tunable all-pass ring resonators in both arms best reproduces the targets among comparably sized circuits. To cut the computational cost of fitting, they train an artificial neural network directly through the differentiable circuit model, without labelled solutions, to either replace least-squares fitting outright or to initialize it near a good solution. For a cascade of eight ring-loaded Mach-Zehnder interferometers, the trained network alone matches the accuracy of one random-start fit at about 3,000 times lower computational cost, and a multi-head version refined by one fit each beats 4,096 random-start fits for over 200 times less computation. On simulated chips with fabrication errors, a one-time calibration and brief fine-tuning of the network lets every target be computed offline as accurately as fitting on the chip itself.
