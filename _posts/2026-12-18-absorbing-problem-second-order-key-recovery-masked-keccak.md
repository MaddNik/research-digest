---
title: "An Absorbing Problem: Second-Order Key Recovery from the Masked Keccak Absorption of a Unified ML-KEM/ML-DSA FPGA Implementation"
date: 2026-12-18 08:32:00 +0200
categories: [Hardware Security]
tags: [side-channel-analysis, masking, ml-kem, fpga]
link: https://arxiv.org/abs/2612.26575
byline: "Peio Urrutibeaskoa, Diego Munuera, Patrik Dobias, Lukas Malina, and Unai Rioja (arXiv:2612.26575, Dec 16 2026)"
description: "A second-order side-channel attack recovers the full ML-KEM-768 secret key from 9 million traces against a first-order masked FPGA implementation, by exploiting a same-cycle share update during masked Keccak absorption."
pick: "A first-order masked FPGA design of ML-KEM still gives up its full key, because two shares are updated in the same clock cycle."
---

Hardware accelerators for the NIST standards FIPS 203 (ML-KEM) and FIPS 204 (ML-DSA) increasingly adopt masking, which splits sensitive values into shares so no single share depends on the secret, but in hardware a first-order masked implementation may update both shares of a value in the same clock cycle, collapsing a second-order dependency into a single univariate sample. Studying a recently proposed unified first-order masked ML-DSA/ML-KEM FPGA architecture, the authors find no exploitable first-order leakage but identify a second-order leakage in the masked Keccak absorption during the Fujisaki-Okamoto re-encryption of ML-KEM decapsulation, where this same-cycle share update exposes the Hamming weight of the unmasked message in the variance of the leakage. Using chosen ciphertexts that reduce each message bit to a single secret coefficient, a univariate second-order correlation power analysis attack recovers the full ML-KEM-768 secret key from 9 million traces plus key enumeration. The authors propose a low-cost countermeasure that randomizes the pre-absorption state without modifying the masking scheme, validate it experimentally, and observe no exploitable second-order leakage, concluding that for masked post-quantum hardware, first-order masking is necessary but not sufficient.
