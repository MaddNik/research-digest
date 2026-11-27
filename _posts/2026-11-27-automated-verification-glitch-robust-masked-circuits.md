---
title: "Automated Verification of Glitch- and Transition-Robust Composable Masked Circuits via Logic Simulations"
date: 2026-11-27 08:31:00 +0200
categories: [Hardware Security]
tags: [masking, formal-verification, side-channel-analysis, secure-hardware-design]
link: https://eprint.iacr.org/2026/3022
byline: "Nicolai Muller and Amir Moradi (IACR ePrint 2026/3022, Nov 24 2026, DATE 2027)"
description: "A new automated procedure checks whether masked hardware gadgets satisfy the O-PINI security notion, which captures joint leakage from both glitches and signal transitions, filling a gap left by existing glitch-only verification tools."
---

Power analysis attacks can extract sensitive information from electronic circuits, and masking is the most common countermeasure, replacing each circuit gate with a masked gadget whose security can be checked automatically against the PINI notion for glitch-induced leakage, a key step in security-aware electronic design automation flows. However, no automated method previously existed to verify the absence of joint leakage arising from both glitches and signal transitions, a stronger notion called O-PINI. The authors introduce an automated procedure for checking whether a gadget satisfies O-PINI and provide an analysis report covering gadgets that already exist in the literature. Accepted at DATE 2027, this work fills a verification gap for the systematic development of provably composable gadget libraries used in secure hardware design.
