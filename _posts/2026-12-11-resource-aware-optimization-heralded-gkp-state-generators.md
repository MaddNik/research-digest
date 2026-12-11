---
title: "Resource-Aware Optimization for Heralded GKP State Generators"
date: 2026-12-11 08:06:00 +0200
categories: [Photonics]
tags: [quantum-photonics, gkp-states, fault-tolerance, photonic-quantum-computing]
link: https://arxiv.org/abs/2612.10889
byline: "Marc Fernández et al. (arXiv:2612.10889, Dec 7 2026)"
description: "A design methodology gives exact conditions for when heralded generators produce target Gottesman-Kitaev-Preskill states and translates the resulting quality-versus-rate tradeoff into component counts and runtime estimates for a photonic quantum computer."
---

Photonic quantum computers need non-Gaussian states, and Gottesman-Kitaev-Preskill (GKP) states produced by heralded generators are the leading encoding, but it has been unclear exactly when a given generator can produce a target state and how the quality and rate of such generators translate into overall machine cost. The authors derive conditions under which a multimode non-Gaussian state generator produces a target state exactly, yielding design rules for choosing the heralding pattern, and compute the tradeoff between state quality and generation rate when the target cannot be reached exactly. They show that without losses, two control modes suffice to enter the fault-tolerance band. Turning the optimal points into physical circuits, they analyze sensitivity to calibration errors and estimate the components and runtime of a large-scale quantum computer built from them, finding that resource-minimizing generators reach a quality of 6 to 7.5 decibels, while the highest-quality designs cost three to four orders of magnitude more because cost is set by heralding success probability.
