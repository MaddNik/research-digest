---
title: "RESynth: Reverse Engineering Netlists for Logic Synthesis Tool Identification"
date: 2026-12-23 08:08:00 +0200
categories: [Hardware Security]
tags: [supply-chain, graph-neural-networks, machine-learning, hardware-security]
link: https://arxiv.org/abs/2612.34742
byline: "Kevin Xu et al. (arXiv:2612.34742, Dec 21 2026)"
description: "RESynth identifies which synthesis tool produced a gate-level netlist with up to 98.2% accuracy using hyperdimensional computing and 96.4% with a graph neural network."
---

Theft or unauthorized use of proprietary synthesis tools worries EDA vendors, and licensing does not help once software is compromised and used to fabricate chips. RESynth is a machine learning reverse engineering approach that identifies the synthesis tool behind a gate-level netlist and provides forensic evidence. It combines hyperdimensional computing, with path, ring, star and a novel bidirectional encoding, and a graph neural network. The authors curate 99 RTL designs synthesized with one open-source and two commercial tools. Accuracy reaches up to 96.4% for the GNN and 98.2% for the HDC model, and the open-source tool is distinguished from the commercial ones. The bidirectional encoding is the most accurate of the four HDC encodings. The design database and code are open source, but the evaluation covers three tools and 99 designs.
