---
title: "CycloSPDZ: Efficient MPC over 2-Power Cyclotomic Rings mod 2^k for Dishonest Majority"
date: 2026-11-27 08:27:00 +0200
categories: [Cryptography]
tags: [multi-party-computation, dishonest-majority, secret-sharing, polynomial-arithmetic]
link: https://eprint.iacr.org/2026/2972
byline: "Jianguo Xie et al. (IACR ePrint 2026/2972, Nov 21 2026)"
description: "CycloSPDZ is the first actively secure MPC protocol natively supporting dishonest-majority computation over 2-power cyclotomic rings, reaching up to 48 times speedup over a prior matrix-ring convolution protocol."
---

Most multi-party computation protocols support arithmetic over finite fields or integer rings, but polynomial arithmetic used in applications such as convolution evaluation and distributed key generation motivates extending these protocols to 2-power cyclotomic rings, and no native protocol previously existed for actively secure computation over these rings with a dishonest majority. The authors present an information-theoretic MAC that is homomorphic over these rings and needs only a small increase in coefficient bit length, and they use it to construct CycloSPDZ, an actively secure dishonest-majority MPC protocol in the preprocessing model with efficiency comparable to the state-of-the-art field-based convolution protocols from Convolutions in Overdrive. They also build an efficient preprocessing protocol from authenticated integer-ring triples by adapting Toom-4 multiplication to power-of-two moduli through scaled interpolation and batched exact division, combined with Karatsuba multiplication in a hybrid scheme. Benchmarking the online phase of CycloSPDZ for convolution workloads against a hybrid variant of SPDZ2k and a function-dependent variant of Matrix Rings, the authors report speedups of up to 5 times and 48 times respectively.
