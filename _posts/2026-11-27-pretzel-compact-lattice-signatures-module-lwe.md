---
title: "Pretzel: Compact Lattice Signatures from Module-LWE and Module-SIS"
date: 2026-11-27 08:11:00 +0200
categories: [PQC]
tags: [lattice-signatures, module-lwe, module-sis, quantum-random-oracle-model]
link: https://eprint.iacr.org/2026/2970
byline: "Alberto Centelles Hidalgo, Justin Thaler, and Markos Georghiades (IACR ePrint 2026/2970, Nov 21 2026)"
description: "A new lattice-based signature scheme in the style of ML-DSA produces signatures 52 to 59 percent smaller than ML-DSA at comparable NIST security levels while needing a weaker quantum security assumption."
---

The authors present Pretzel, a lattice-based signature scheme built in the style of ML-DSA. Across parameter sets targeting NIST security categories 2, 3, and 5, Pretzel's signatures are 52 to 59 percent smaller than ML-DSA's, it signs and verifies faster in all three categories, and its quantum security proof requires fewer assumptions. Pretzel also produces smaller signatures than SHUTTLE, a recent scheme using iterative rejection sampling from Module-LWE; at category 3, for example, Pretzel's 1361-byte signatures are 14 percent smaller than SHUTTLE's 1589 bytes. Unlike the quantum security analyses of ML-DSA and SHUTTLE, Pretzel's proof in the quantum random oracle model needs no self-target assumption, relying only on Module-LWE and Module-SIS, by adapting a narrower rejection sampler and an additional verifier bound that lets the proof use an existing LWE-phase technique extended to the module setting.
