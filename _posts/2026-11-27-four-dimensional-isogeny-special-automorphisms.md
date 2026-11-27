---
title: "Four Dimensions Strike Back: Fast Isogeny Computation via Special Automorphisms"
date: 2026-11-27 08:09:00 +0200
categories: [PQC]
tags: [isogeny-based-cryptography, sqisignhd, fastpoke, verification-speedup]
link: https://eprint.iacr.org/2026/2983
byline: "Jianming Lin, Chang-An Zhao, and Yuhao Zheng (IACR ePrint 2026/2983, Nov 22 2026)"
description: "Exploiting two automorphisms of the abelian fourfolds used in four-dimensional isogeny representations speeds up SQIsignHD verification and FastPOKE-4D decryption, giving a heuristic SQIsignHD variant that runs 1.66 to 1.92 times faster than SQIsign-v3.0."
---

Four-dimensional isogeny representations enable fast signing in SQIsignHD and efficient key generation and encryption in FastPOKE-4D, but evaluating these representations remains a bottleneck for verification and decryption. The authors present an algorithm that exploits two automorphisms of the structured abelian fourfolds underlying these representations. The first automorphism preserves half-chain kernels and, under compatible symplectic markings, becomes a permutation of theta coordinates, letting the authors propagate only two kernel representatives through the generic isogeny steps. The second automorphism exchanges the two half-chain kernels and is shown to act as a Hadamard transform followed by a coordinate permutation, allowing the complete representation to be evaluated from one constructed half-chain and its stored dual-evaluation data. Applying this to SQIsignHD verification and FastPOKE-4D decryption, and introducing a fast heuristic SQIsignHD variant with direct smooth-isogeny commitment generation, the authors report overall speedups of 1.66 to 1.92 times compared with SQIsign-v3.0 across NIST security levels I, III, and V, based on C implementations.
