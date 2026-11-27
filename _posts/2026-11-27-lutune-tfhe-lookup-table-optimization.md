---
title: "LUTune: Automated Lookup Table Optimization for Efficient TFHE-Based ML Inference"
date: 2026-11-27 08:15:00 +0200
categories: [FHE]
tags: [tfhe, programmable-bootstrapping, machine-learning-inference, lookup-tables]
link: https://eprint.iacr.org/2026/3037
byline: "Rostin Shokri and Nektarios Georgios Tsoutsos (IACR ePrint 2026/3037, Nov 25 2026)"
description: "Automatically rewriting the lookup tables used in TFHE programmable bootstrapping cuts both latency and evaluation-key size for encrypted machine learning inference."
---

TFHE evaluates quantized activation functions through programmable bootstrapping using lookup tables, and the input precision of a lookup table together with the noise tolerance of its consumers determines both bootstrapping latency and evaluation-key size. The authors introduce LUTune, which rewrites activation lookup tables using the outputs permitted by Concrete ML's approximate rounding rule. LUTune folds lookup tables to reduce their input precision and decomposes plaintext weights into signed digits to reduce the output-noise variance predicted for dense layers, while checking the circuit failure bound under Concrete's noise model at the chosen parameters. On a VGG6 model, LUTune achieves a 5.2 times speedup and a 17.2 times reduction in evaluation-key size relative to the lowest-latency Concrete ML configuration, using the same frozen weights and quantizers.
