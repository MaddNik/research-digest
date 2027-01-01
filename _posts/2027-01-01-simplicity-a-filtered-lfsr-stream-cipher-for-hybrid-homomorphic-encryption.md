---
title: "Simplicity: A Filtered LFSR Stream Cipher for Hybrid Homomorphic Encryption"
date: 2027-01-01 08:17:00 +0200
categories: [FHE]
tags: [transciphering, stream-cipher, algebraic-cryptanalysis, fhe]
link: https://arxiv.org/abs/2612.49159
byline: "Antonio Guimarães, Chunlei Li, and Pierrick Méaux (arXiv:2612.49159, Dec 30 2026)"
description: "Simplicity, a filtered LFSR stream cipher for hybrid homomorphic encryption, reaches 4.8 ms per bit single-threaded transciphering latency, 7.3 times better than Nostalgia."
---

Hybrid homomorphic encryption pairs FHE with a symmetric primitive to cut client cost, and the homomorphic evaluation of that primitive sets transciphering latency and throughput. Dedicated designs remain much faster than standard ciphers such as AES. Simplicity follows the filtered LFSR paradigm and is built on a new class of weightwise quadratic Boolean functions that guarantee algebraic immunity of at least d plus 1, so immunity can scale linearly with the number of variables. The authors prove balancedness, bound nonlinearity, and give lower and upper bounds on algebraic immunity, which yields explicit resistance against algebraic and fast algebraic attacks. A coding-theoretic technique using linear codes with small covering radius reconstructs LFSR states with bounded noise growth, and with an optimised filter evaluation it reduces ciphertext multiplications. At 128-bit security, single-threaded transciphering latency is 4.8 ms per bit, 7.3 times better than Nostalgia and up to 38.4 times better than Transistor, and 2 threads give 2.6 ms.
