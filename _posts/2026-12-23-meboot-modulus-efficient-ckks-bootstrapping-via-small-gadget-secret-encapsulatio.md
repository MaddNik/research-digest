---
title: "MEBOOT: Modulus-Efficient CKKS Bootstrapping via Small-Gadget Secret Encapsulation"
date: 2026-12-23 08:21:00 +0200
categories: [FHE]
tags: [ckks, bootstrapping, encrypted-inference, key-switching]
link: https://eprint.iacr.org/2026/3448
byline: "Chao Niu et al. (IACR ePrint 2026/3448, Dec 18 2026)"
description: "Small-gadget secret encapsulation shrinks the CKKS bootstrapping entry modulus, and encrypted ResNet20 inference on CIFAR-10 completes single-threaded in 83.97 s within 26.1 GB."
---

CKKS bootstrapping needs a large modulus budget and dominates latency. Recent schemes switch at level zero to a subring or sparse secret, but hybrid key switching adds a large auxiliary prime there, so the wide entry modulus forces higher Hamming weights and raises EvalMod cost. MEBOOT uses small-gadget secret encapsulation: four-bit coefficient decomposition needs only a small auxiliary prime and shrinks the entry modulus. This lowers the minimum secure Hamming weight, allowing a smaller subring without extra EvalMod cost, or a sparser full-ring secret that saves a level. With level-conserving rescaling, four subring or three full-ring C2S factors fit into two main-chain primes. On a tight functional-bootstrapping chain at log2 N = 15, the subring schedule cuts C2S complexity, latency, memory and refresh noise, and single-threaded ResNet20 online inference takes 83.97 s in 26.1 GB. It scales through ResNet56 with depth-invariant evaluation-key storage. At log2 N = 16 the full-ring schedule minimises latency and the subring schedule minimises matrix and memory footprint.
