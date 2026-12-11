---
title: "Space-Efficient Quantum Algorithm for the CSIDH Group Action"
date: 2026-12-11 08:09:00 +0200
categories: [PQC]
tags: [isogeny, csidh, quantum-cryptanalysis, reversible-computation]
link: https://eprint.iacr.org/2026/3238
byline: "Xiuyu Qiu et al. (IACR ePrint 2026/3238, Dec 7 2026)"
description: "A refined reversible-computation schedule for Kuperberg's hidden-shift attack cuts the peak workspace needed for the CSIDH-512 class-group action oracle to at most 10,325 ancillary qubits and fewer than 2 to the 54.35 Toffoli gates per attempt."
---

The authors study the quantum circuit resources needed to implement the class-group action oracle used in Kuperberg's hidden-shift attack on CSIDH, building on prior work by Bonnetain and Schrottenloher that accounts for reversible uncomputation and checkpoint scheduling via Bennett pebbling. They extend that approach with more compact checkpoint representations and lower-workspace reversible schedules, reducing intermediate-state storage in both isogeny evaluation and cofactor multiplication. For isogeny evaluation, they formulate the affine coordinate update along the kernel-point chain as an involution that can be traversed and reversed in place with a constant number of field registers and no Bennett checkpoints. For cofactor multiplication, they pack known prime factors into short scalar multipliers and separate outer-factor checkpoints from inner Montgomery-ladder checkpoints to shrink peak workspace further. Using existing field arithmetic and an action-length bound of 517 derived from a published HKZ-reduced relation-lattice basis, the resulting CSIDH-512 oracle requires at most 10,325 ancillary qubits and fewer than 2 to the 54.35 Toffoli gates per complete attempt.
