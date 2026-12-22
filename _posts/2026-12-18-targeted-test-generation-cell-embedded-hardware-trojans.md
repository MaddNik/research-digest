---
title: "Targeted Test Generation for Uncovering Cell-Embedded Hardware Trojans"
date: 2026-12-18 08:34:00 +0200
categories: [Hardware Security]
tags: [hardware-trojans, standard-cells, atpg, supply-chain-security]
link: https://arxiv.org/abs/2612.23340
byline: "Raghul Saravanan, Sudipta Paria, Swarup Bhunia, and Sai Manoj P D (arXiv:2612.23340, Dec 14 2026)"
description: "A cell-aware test-generation framework using SAT-derived activation conditions and directed ATPG detects hardware Trojans hidden inside compromised standard cells with 97.6 percent average Trojan coverage."
---

Hardware Trojans pose a significant threat to the security and trustworthiness of integrated circuits, and traditional detection techniques primarily target malicious logic introduced at the register-transfer level or gate-level netlist. This paper addresses a newer threat in which Trojans are embedded within compromised standard-cell implementations, letting the gate-level netlist remain structurally legitimate while malicious behavior stays hidden inside the cells, a threat that conventional RTL- and gate-level detection techniques miss because they do not target intra-cell behavior. The authors propose a cell-aware test-generation framework that identifies rare intra-cell conditions and uses Boolean satisfiability (SAT) to derive feasible cell-input conditions for activation, followed by directed Automated Test Pattern Generation (ATPG) to generate design-level test patterns and compatibility-based pattern compaction. Evaluated across a diverse set of benchmark designs, the methodology achieves an average Trojan coverage of 97.6 percent, substantially outperforming random simulation, conventional test generation, and existing hardware Trojan detection techniques under the evaluated threat model for cell-embedded Trojans.
