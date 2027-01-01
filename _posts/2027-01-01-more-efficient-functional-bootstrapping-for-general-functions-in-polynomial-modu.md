---
title: "More Efficient Functional Bootstrapping for General Functions in Polynomial Modulus"
date: 2027-01-01 08:30:00 +0200
categories: [FHE]
tags: [tfhe, bootstrapping, lookup-tables, programmable-bootstrapping]
link: https://eprint.iacr.org/2026/3670
byline: "Han Xia, Feng-Hao Liu, and Han Wang (IACR ePrint 2026/3670, Dec 30 2026)"
description: "Homomorphic equality tests and algebraic trace evaluation make functional bootstrapping for general functions essentially as efficient as regular FHEW and TFHE bootstrapping."
---

Functional bootstrapping joins lookup-table style homomorphic computation with the noise reduction of bootstrapping, and many privacy-preserving protocols use it. The goal here is functional bootstrapping for general functions in a polynomial modulus that is more efficient and less restricted. The authors introduce new techniques based on homomorphic equality tests and efficient algebraic trace evaluations. They prove that functional bootstrapping for general functions can be essentially as efficient as regular FHEW and TFHE bootstrapping. The algorithms work in cyclotomic rings with power-of-two and with odd indices. They place no further requirements on input noise or message space beyond correct decryption. The abstract states no concrete benchmarks, so practical speed is not shown.
