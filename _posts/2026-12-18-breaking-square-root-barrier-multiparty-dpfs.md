---
title: "Breaking the Square-Root Barrier for Full-Threshold Multiparty DPFs from One-Way Functions"
date: 2026-12-18 08:24:00 +0200
categories: [Cryptography]
tags: [distributed-point-functions, function-secret-sharing, multiparty-computation, one-way-functions]
link: https://eprint.iacr.org/2026/3351
byline: "Guy Zyskind (IACR ePrint 2026/3351, Dec 13 2026)"
description: "A new construction gives the first full-threshold multiparty distributed point functions with O(lambda log N)-bit keys from one-way functions alone, breaking a previous square-root barrier on key size."
---

The paper obtains O(lambda log N)-bit keys for full-threshold multiparty distributed point functions (DPFs) built only from one-way functions, holding for any fixed number of parties P greater than or equal to 3 and any fixed polynomial bound N on the domain size, for one-bit values. This is presented as the first construction to break the square-root barrier for key size in this setting; for any constant epsilon greater than 0, the keys have O(lambda log N plus ell times N to the epsilon) bits, where domain size N and output length ell are polynomially bounded in the security parameter, the parties reconstruct by XOR without error, and any P minus 1 keys hide both the point and its value. The same bounds extend to exact addition over the integers and to finite abelian groups with efficient operations, and for values of width ell at most lambda to the 1 minus gamma, only O(lambda log N) bits per key are required. The construction writes the equality test as a weighted sum of table lookups whose addresses jointly hide the target point across any P minus 1 parties, distributing the weights via two-party DPFs per address, with a logarithmic-key variant that treats a server's entire query as one address masked by an error-correcting code.
