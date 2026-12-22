---
title: "PHORGE: Specification-Driven Inverse Routing Synthesis for Photonic Integrated Circuits"
date: 2026-12-18 08:08:00 +0200
categories: [Photonics]
tags: [photonic-integrated-circuits, inverse-design, eda, routing-synthesis]
link: https://arxiv.org/abs/2612.19748
byline: "Hongjian Zhou et al. (arXiv:2612.19748, Dec 12 2026)"
description: "PHORGE reformulates routing in photonic integrated circuits as physical synthesis toward a prescribed circuit response, cutting power-normalized response error by 61.3 times over path-length matching."
---

Routing in photonic integrated circuits does more than establish connectivity, since routed waveguides contribute phase, delay, loss, dispersion, and reflection that determine the end-to-end circuit response, yet existing routing tools remain largely connectivity-first and geometry-centric. PHORGE reformulates photonic routing as a specification-driven inverse synthesis problem by combining constructive routing synthesis, which generates a legal, specification-informed initialization, with differentiable inverse routing refinement that jointly optimizes the routing against the post-layout circuit response. Across diverse two-dimensional and three-dimensional large-scale photonic integrated circuit benchmarks, PHORGE achieves a 61.3 times reduction in power-normalized end-to-end circuit-response error over path-length matching routing, while maintaining zero design-rule violations and a path-level RMS phase error of only 1.07 degrees. The authors also demonstrate a fabrication-aware use case in which reserved routing degrees of freedom passively compensate for fabrication-induced response errors, showing that routing geometry can serve as a controllable physical synthesis resource for scalable photonic circuit design.
