---
title: "Internal Differential Collision Attacks against Round-Reduced SHA-3"
date: 2026-11-27 08:25:00 +0200
categories: [Cryptography]
tags: [sha-3, keccak, collision-attacks, cryptanalysis]
link: https://eprint.iacr.org/2026/3041
byline: "Zhongyi Zhang, Chengan Hou, and Meicheng Liu (IACR ePrint 2026/3041, Nov 25 2026)"
description: "Improved internal differential cryptanalysis techniques extend collision attacks on round-reduced SHA-3 and Keccak variants, including the first collision attacks on reduced SHAKE256 and an extra attacked round for SHA3-384."
---

This paper studies internal differential collision attacks on round-reduced SHA-3, the Keccak-based hash standard NIST adopted in 2015, building on earlier work by Dinur, Dunkelman, and Shamir. The authors introduce an improved variant of internal differential cryptanalysis along with a new target internal difference algorithm based on probabilistic linearization, including new concepts they call differential transition conditions and differential transition systems, plus conditional internal differentials that reduce the complexity of the first two rounds. They also propose full and probabilistic Sbox linearization techniques for internal differentials and new strategies for optimizing the internal differential characteristic, together with a way to determine the expected size of collision subsets by analyzing digest collision probability rather than intermediate-state collision probability. These techniques yield the best theoretical collision attacks on nine Keccak instances, including six round-reduced SHA-3 instances and three Keccak contest instances: the number of attacked rounds for SHA3-384 extends from 4 to 5, the attacks on 4-, 5-, and 6-round SHAKE256 are the first collision attacks on reduced SHAKE256, and the authors also present the best known collision attacks for 4-round SHA3-512 and 6-round SHAKE128, plus a reduction of one previously unbroken Keccak contest instance's complexity to 2 to the 53rd power.
