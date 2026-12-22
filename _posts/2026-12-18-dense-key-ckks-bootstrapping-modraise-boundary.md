---
title: "Dense-Key CKKS Bootstrapping at the ModRaise Boundary"
date: 2026-12-18 08:19:00 +0200
categories: [FHE]
tags: [ckks, bootstrapping, modraise, subring-encapsulation]
link: https://eprint.iacr.org/2026/3333
byline: "Minsik Kang, Jiseung Kim, and Hyung Tae Lee (IACR ePrint 2026/3333, Dec 12 2026)"
description: "A new CKKS bootstrapping technique dissolves the boundary between CtS and ModRaise for a rotation-fixing prefix, running 1.21 to 1.40 times faster than the prior best method with smaller evaluation keys."
---

CKKS supports homomorphic computation over encrypted real and complex numbers, but its bootstrapping, which consists of ModRaise, CtS, EvalMod, and StC, remains the computational bottleneck because CtS homomorphically evaluates the inverse discrete Fourier transform and requires many key-switching operations at the largest ciphertext modulus. This paper shows that the boundary between CtS and ModRaise can be dissolved for a prefix whose rotations fix the secret key, so that the exact integer equation available right before ModRaise allows plaintext multiplication by real-coefficient polynomials carried out via floating-point FFTs without any level consumption. Combined with subring encapsulation from prior work and improved parameters that exploit a power-of-two modulus with digit-decomposition key-switching, the first partial CtS matrix reduces to floating-point FFTs on the ciphertext components without any key-switching operations, and a smaller subring extends the FFT prefix. At four matched nominal wrap-failure targets and output budgets, the bootstrap runs 1.21 to 1.40 times faster than the prior method with 12 to 25 percent smaller evaluation keys, and for high-precision bootstrapping at ring degree 2 to the 16th power, single-pass bootstraps reach 41.7 and 82.6 bits of precision in the worst observed slot.
