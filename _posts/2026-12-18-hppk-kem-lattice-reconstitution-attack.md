---
title: "HPPK KEM and the Lattice Reconstitution Attack"
date: 2026-12-18 08:11:00 +0200
categories: [PQC]
tags: [hppk, kem-cryptanalysis, knapsack-cryptography, key-recovery]
link: https://arxiv.org/abs/2612.25659
byline: "Daniel Johnson, Randy Kuang, and Daniel Panario (arXiv:2612.25659, Dec 16 2026)"
description: "The HPPK key encapsulation mechanism, despite benchmarking against common NIST security requirements, is broken by a new Lattice Reconstitution Attack that runs in under one second against suggested parameters."
---

The HPPK KEM is a cryptographic primitive proposed for the post-quantum era, with benchmarked parameter sets that appear to satisfy common NIST security requirements. This paper shows that its underlying knapsack structure, while resistant to a number of well-known attacks, remains vulnerable to a strong key-recovery algorithm the authors call the Lattice Reconstitution Attack (LRA), which has low-degree polylogarithmic complexity in the input parameters and a theoretical success probability above 0.86. Experimentally, the LRA shows deterministic success against parameters set well above suggested implementation levels, completing in less than one second on an ordinary laptop. To recover HPPK KEM's security against such attacks, the authors suggest double-layered internal encryption as a necessary countermeasure.
