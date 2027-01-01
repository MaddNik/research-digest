---
title: "Eliminating Self-Target Assumptions with Linear Loss: Direct QROM Reductions to MLWE for Lattice Signatures"
date: 2027-01-01 08:29:00 +0200
categories: [PQC]
tags: [lattice-signatures, quantum-random-oracle-model, ml-dsa, module-lwe]
link: https://eprint.iacr.org/2026/3637
byline: "Zihan Liu, Long Chen, and Zhenfeng Zhang (IACR ePrint 2026/3637, Dec 25 2026)"
description: "Direct linear-loss QROM reductions to decisional MLWE remove self-target assumptions for HAETAE, Gaertner's schemes, Shuttle and Dilithium-2 at their original parameters."
---

Security analyses of lattice Fiat-Shamir signatures such as ML-DSA, HAETAE, Gaertner's schemes and Shuttle treat self-target assumptions as asymptotically equivalent to MSIS and Module-LWE. Existing QROM reductions lose a quadratic factor in success probability and need modulus-to-radius ratios that compact deployed parameters do not meet. The paper gives direct reductions to decisional MLWE with linear loss under milder conditions. It unifies SelfTargetMSIS and BimodalSelfTargetMSIS as Generalized-SelfTargetMSIS and reduces its Euclidean variant to MLWE, which covers HAETAE, Gaertner's schemes and Shuttle. It also reduces EUF-NMA security of Dilithium-2 directly to MLWE by using the structure of its verification algorithm. The technique is a two-sided random rotation needing at most three coherent response calls in expectation, followed by a Fourier compensation step that needs only q over B of O(1). The Dilithium result covers Dilithium-2 and unforgeability under no-message attacks only.
