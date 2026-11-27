---
title: "Bounding the security of the FALCON signature scheme in the quantum random oracle model"
date: 2026-11-27 08:08:00 +0200
categories: [PQC]
tags: [falcon, lattice-signatures, quantum-random-oracle-model, nist-standardization]
link: https://eprint.iacr.org/2026/3034
byline: "Kelsey A. Jackson and Carl A. Miller (IACR ePrint 2026/3034, Nov 25 2026)"
description: "The first complete security proof for the NIST-standardized FALCON signature scheme in the quantum random oracle model reduces its security to the ring inhomogeneous short integer solution problem and the NTRU learning problem."
---

NIST selected CRYSTALS-Dilithium, FALCON, and SPHINCS+ for standardization in 2022, but in 2024 Fouque et al. identified an oversight in FALCON's published security argument that could only be fixed in the classical random oracle model. This paper gives the first complete security proof for FALCON in the quantum random oracle model, addressing that gap. The proof establishes a reduction to the security of FALCON from the ring inhomogeneous short integer solution problem and the NTRU learning problem, using known quantum reprogramming results. The authors then provide parameter sets that meet the security levels NIST requires under this reduction, closing the remaining theoretical gap for one of the three standardized post-quantum signature schemes.
