---
title: "Grounding Intelligence: Neurosymbolic AI for Pre-Silicon SoC Security Verification"
date: 2026-12-25 08:11:00 +0200
categories: [Hardware Security]
tags: [hardware-verification, machine-learning, hardware-security]
link: https://arxiv.org/abs/2612.39932
byline: "Md Shah Imran Shovon et al. (arXiv:2612.39932, Dec 23 2026)"
description: "A neurosymbolic blueprint for pre-silicon SoC security verification lets an LLM propose and symbolic components decide, with a prototype for finite state machine security goals."
---

Security of systems-on-chip is often an afterthought, and traditional verification by information flow tracking, simulation, formal methods and fuzzing needs heavy manual expertise per design. LLMs could reduce that effort, but they hallucinate, vary across runs, have finite context windows and cannot guarantee a correct or explainable verdict. The paper sets out requirements for reliable LLM-based hardware security verification and outlines a neurosymbolic framework in which the LLM proposes and symbolic components decide. Case studies from a prototype for finite state machine security goals, compared with an LLM-only baseline, show more consistent, cheaper and traceable steps from design files to security policies. The paper also discusses the challenges of adopting the symbolic layer.
