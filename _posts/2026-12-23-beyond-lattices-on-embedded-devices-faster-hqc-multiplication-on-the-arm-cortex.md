---
title: "Beyond Lattices on Embedded Devices: Faster HQC Multiplication on the ARM Cortex-M4"
date: 2026-12-23 08:19:00 +0200
categories: [PQC]
tags: [hqc, code-based-cryptography, embedded-systems, constant-time]
link: https://eprint.iacr.org/2026/3428
byline: "Jihoon Jang et al. (IACR ePrint 2026/3428, Dec 17 2026)"
description: "Faster binary polynomial multiplication for HQC on Cortex-M4 cuts KEM cycles by 35.2% to 45.5% against earlier FAFFT implementations while keeping timing independent of buffer placement."
pick: "It shows HQC can be made much faster on embedded hardware while keeping timing independent of buffer placement, and measures the real TLS handshake cost."
---

HQC, NIST's second selected KEM, needs more computation and larger keys and ciphertexts than ML-KEM, and binary polynomial multiplication dominates the cost. The authors extend the strided Frobenius additive FFT multiplication to several cosets, split the residue-ring product in the CRT reconstruction for HQC-1 and HQC-3 into two shorter products, and reduce the cost of basis conversion, Encode, Decode, butterflies and point-wise products. Multiplication needs 49.4% to 60.4% fewer cycles than earlier SFAFFT work, and KEM operations 35.2% to 45.5% fewer cycles and 7.1% to 30.3% less RAM than the best earlier FAFFT code. A re-implemented MUTUALISM is 1.11 to 1.64 times faster, but its multiplication cycle count varies with the secret when a buffer crosses two SRAM regions, while this one does not in any measured placement. In a TLS 1.3 handshake, time falls 21.7% to 31.9%, but with 3 s added round-trip time the network dominates and HQC takes 3.0 to 5.0 times as long as ML-KEM.
