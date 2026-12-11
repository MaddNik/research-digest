---
title: "AESOP: Post-Quantum Oblivious PRFs from NIST Assumptions"
date: 2026-12-11 08:15:00 +0200
categories: [PQC]
tags: [oblivious-prf, ml-kem, garbled-circuits, oblivious-transfer]
link: https://eprint.iacr.org/2026/3223
byline: "Hongrui Cui et al. (IACR ePrint 2026/3223, Dec 5 2026)"
description: "AESOP is an actively secure post-quantum oblivious PRF built only from AES, SHA-256, and ML-KEM hardness assumptions, running a single evaluation in about 14 milliseconds and at least 5 times faster than prior post-quantum OPRFs that rely on non-standardized assumptions."
---

An oblivious pseudo-random function (OPRF) is an important building block for applications such as Privacy Pass, but existing actively secure post-quantum OPRFs all require non-standardized hardness assumptions to be practically efficient. The authors present AESOP, an actively secure post-quantum OPRF protocol that relies only on the hardness assumptions and parameters underlying NIST-standardized primitives, namely AES, SHA-256, and ML-KEM. The protocol is built on authenticated garbling for AES evaluation, with new optimizations introduced at every level to improve efficiency while keeping to conservative assumptions. A single OPRF evaluation takes about 14 milliseconds end to end on a local area network with 775 kilobytes of total communication, at least 5 times faster than existing post-quantum OPRFs that depend on non-standardized assumptions, and for a batch of 256 evaluations the amortized cost drops to 3.3 milliseconds and 438 kilobytes per evaluation. The authors note that most of their optimizations are reusable beyond OPRFs, including an actively secure post-quantum oblivious transfer protocol from ML-KEM that communicates 223 kilobytes for a full set of base oblivious transfers.
