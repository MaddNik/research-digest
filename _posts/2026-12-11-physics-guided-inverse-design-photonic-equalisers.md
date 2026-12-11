---
title: "Physics-guided inverse design of integrated photonic equalisers"
date: 2026-12-11 08:05:00 +0200
categories: [Photonics]
tags: [optical-interconnects, inverse-design, reservoir-computing, equalization]
link: https://arxiv.org/abs/2612.11161
byline: "Ruben Van Assche and Peter Bienstman (arXiv:2612.11161, Dec 7 2026)"
description: "A closed-form diagnostic computed from optical-state statistics screens photonic equaliser architectures 13 to 36 times faster than repeated optimization, and inverse design with it cuts mean-squared error by 33.5 percent and optical loss by 17.3 decibels."
---

Designing integrated photonic equalisers for optical links conventionally requires repeated black-box optimization of an optical readout because a photodiode removes phase information, so many differing solutions produce the same measured intensity. The authors introduce a task-specific analytical diagnostic that rapidly characterizes computational suitability for equalization through symbol-class contrast, accessibility of the target to quadratic combinations of states, and compatibility with square-law detection, computed directly from optical-state statistics and closed-form regression without iterative training of the physical readout. Across variations in transmission conditions, network size, excitation, and propagation topology, this diagnostic correlates with equalization performance at Spearman correlations between 0.961 and 0.993. Using the diagnostic for inverse design yields architectures that cut mean-squared error by 33.5 percent, bit-error ratio by a factor of 6.6, and optical loss by 17.3 decibels relative to an unoptimized uniform-delay reference across ten unseen phase realizations, while screening is 13 to 36 times faster than repeated readout optimization.
