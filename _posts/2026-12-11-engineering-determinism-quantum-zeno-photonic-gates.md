---
title: "Engineering Determinism in Quantum Zeno Photonic Gates"
date: 2026-12-11 08:07:00 +0200
categories: [Photonics]
tags: [quantum-photonics, photonic-gates, quantum-zeno-blockade, microresonator]
link: https://arxiv.org/abs/2612.10262
byline: "Chitra Madhavi Vadlamani, Daniel Lopez, and Yuping Huang (arXiv:2612.10262, Dec 7 2026)"
description: "A machine-learning-guided search finds input pulse shapes that make a quantum Zeno blockade controlled-phase gate deterministic, needing 23 times fewer exact simulations than exhaustive search."
---

Scalable photonic quantum computing needs deterministic logic gates between single photons that require no heralding or post-selection, and a controlled-phase gate based on quantum Zeno blockade in a chi-squared microresonator has been proposed for this, but its clean operation occupies only a small region of parameter space depending sensitively on input photon shape, width, and relative delay. The authors turn this sensitivity into a design problem, introducing an algorithm that takes resonator parameters and returns input pulse profiles that make the gate deterministic, meaning it needs no heralding or post-selection and leaves no temporal entanglement between the photons. The algorithm trains a machine-learning surrogate on exact two-photon simulations and refines it with active learning, then screens the full parameter space in seconds, verifying and ranking every candidate against the exact simulator. The search needs 23 times fewer exact simulations and 30 times less computation than exhaustive search, and applied to a lithium niobate microring it identifies an exponentially rising pump matched to the time-reversed cavity decay as the best choice among eleven tested pulse shapes, with the remaining pulse parameters following simple rules set by cavity lifetimes.
