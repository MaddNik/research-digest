---
title: "Fast Batch Bootstrapping in CKKS"
date: 2026-12-11 08:16:00 +0200
categories: [FHE]
tags: [ckks, bootstrapping, fast-fourier-transform]
link: https://eprint.iacr.org/2026/3239
byline: "Jung Hee Cheon, Minsik Kang, and Junho Lee (IACR ePrint 2026/3239, Dec 7 2026)"
description: "Rewriting part of CKKS batch bootstrapping as integer Fast Fourier Transforms instead of large-modulus matrix multiplications yields up to 9.74 times faster coefficient-to-slot conversion and 2.65 times faster amortized bootstrapping."
---

The CKKS fully homomorphic encryption scheme supports approximate arithmetic on encrypted real or complex data, and prior work reduced the discrete Fourier transform steps of bootstrapping over bivariate cyclotomic rings to plaintext-plaintext matrix multiplications using batches of O(square root of n) ciphertexts. The authors push this further by observing that, just before the ModRaise step, the ciphertext equation can be rewritten from a congruence modulo a small modulus to an equation over small integers, so plaintext multiplication can still be applied before any key-switching operation, and a Fast Fourier Transform can then be applied directly over that integer equation. By delaying a ciphertext matrix transpose operation across the ModRaise boundary, the inverse discrete Fourier transform multiplication in the coefficient-to-slot step is evaluated as plain Cooley-Tukey FFTs rather than as a large-modulus matrix multiplication, cutting this part from cubic modular operations to quasi-quadratic floating-point FFT operations with no level consumption. This yields speedups of up to 2.40 times in coefficient-to-slot conversion and 1.45 times in overall bootstrapping time over the prior batched approach, and at full batch size the same mechanism gives 9.74 times and 2.65 times speedups over an earlier non-batched scheme, while a generalized version of the technique extends batch bootstrapping to general multivariate cyclotomic rings.
