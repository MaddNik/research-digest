---
title: "Shor Cuts: Factoring RSA-2048 with Fewer Logical Qubits and Fewer Shots"
date: 2026-12-23 08:20:00 +0200
categories: [Cryptography]
tags: [quantum-cryptanalysis, quantum-algorithms, cryptanalysis]
link: https://eprint.iacr.org/2026/3438
byline: "André Chailloux et al. (IACR ePrint 2026/3438, Dec 17 2026)"
description: "Three improvements to Shor's algorithm cut the Toffoli count for RSA-2048 by up to 20% at equal qubits, or save about 100 logical qubits at equal Toffoli count."
---

Resource estimates for factoring RSA-2048 have reduced logical qubits from about 6,000 to about 1,400, at the cost of a Toffoli count rising from about 3 billion to about 6.5 billion. The authors propose one improvement at each stage of Shor's algorithm. Analysis of how RSA-2048 moduli are generated in practice saves a handful of qubits. Switching some arithmetic from computation-basis encodings to phase encoding saves a couple of dozen qubits. Recasting classical post-processing as a multi-logarithm problem with small exponents recovers the answer from fewer quantum runs. At the same qubit count as the state of the art, the Toffoli count falls by up to 20%, and at the same Toffoli count the qubit count falls by about 100. Pushing the trade-off, logical qubits drop to about 1,200 at slightly under four times the Toffoli gates. These are logical-level estimates that assume a noise-free machine.
