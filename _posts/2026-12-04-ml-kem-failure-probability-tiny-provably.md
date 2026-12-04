---
title: "ML-KEM's Failure Probability is Tiny, Provably"
date: 2026-12-04 08:08:00 +0200
categories: [PQC]
tags: [ml-kem, kyber, decryption-failure, correctness-proof]
link: https://eprint.iacr.org/2026/3104
byline: "Damien Stehle (IACR ePrint 2026/3104, Nov 28 2026)"
description: "A rigorous proof, with no heuristic independence assumption, bounds ML-KEM's decryption failure probability within one bit of the values FIPS 203 states heuristically."
---

The decryption failure probabilities stated for ML-KEM in FIPS 203 are heuristic, treating ciphertext compression errors as independent rounding errors of uniform values. This paper proves, in the quantum random oracle model and with no computational assumption, that every message chosen independently of the key pair fails with probability at most 2^-138.93, 2^-164.86, and 2^-174.96 for ML-KEM-512, -768, and -1024 respectively, and that the underlying encryption scheme is delta-correct with matching bounds. The approach extends work by Qayyum and Bezzateev and by Duriez and Tommasini, with the main novelty being a simple treatment of the rare encryption randomness for which those approaches degrade. This gives the first bounds for ML-KEM-512 and -1024 within one bit of the heuristic values, through a short proof that is identical across parameter sets, and the bounds were formally verified in the Lean 4 proof assistant with every numerical fact checked by the Lean kernel.
