---
title: "Extending Gate Level Optimizations in TFHE: Efficient Ciphertext Plaintext Arithmetic and Applications"
date: 2027-01-01 08:07:00 +0200
categories: [FHE]
tags: [tfhe, bootstrapping, fhe, implementation]
link: https://arxiv.org/abs/2612.44421
byline: "Faris Serdar Tasel and Ayse Nurdan Saran (arXiv:2612.44421, Dec 28 2026)"
description: "A Digit-Sum gate and related primitives cut TFHE bootstrapping counts by up to 2.45 times for ciphertext-plaintext arithmetic and 2.40 times for ciphertext-ciphertext primitives."
pick: "It cuts TFHE bootstrapping counts by more than 2 times for ciphertext-plaintext arithmetic, which is the work an accelerator spends most of its time on."
---

In TFHE almost every gate needs a costly bootstrapping, and gate-level optimisations have mostly targeted ciphertext-ciphertext arithmetic, leaving ciphertext-plaintext arithmetic, such as multiplying by model weights, less studied. The authors introduce a Digit-Sum gate that does carry-free ciphertext-plaintext addition and subtraction, and ciphertext-ciphertext negation, with a single bootstrapping. They add faster multiplication variants, optimised division for all operand combinations, and cheaper multiplexer and conditional-swap primitives. OpenFHE implementations at 128, 192 and 256-bit security show bootstrapping counts falling by up to 2.45 times for ciphertext-plaintext arithmetic and 2.40 times for ciphertext-ciphertext primitives, with arithmetic-heavy operations over 2.20 times faster. Against state-of-the-art frameworks, gate counts drop for every 64-bit arithmetic primitive, ciphertext-ciphertext evaluations fall by over 51 percent, and ciphertext-plaintext matrix multiplication by up to 81 percent on composite workloads. Plaintext inputs can change at runtime without circuit re-synthesis, and the noise analysis shows lower decryption failure probabilities than standard logic configurations.
