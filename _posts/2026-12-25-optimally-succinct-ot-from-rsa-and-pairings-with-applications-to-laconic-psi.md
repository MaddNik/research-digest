---
title: "Optimally Succinct OT from RSA and Pairings, with Applications to Laconic PSI"
date: 2026-12-25 08:20:00 +0200
categories: [Cryptography]
tags: [oblivious-transfer, private-set-intersection, pairing-based-cryptography]
link: https://eprint.iacr.org/2026/3545
byline: "Elette Boyle et al. (IACR ePrint 2026/3545, Dec 22 2026)"
description: "Batch oblivious transfer from RSA or pairings communicates only two group elements given a CRS, with a rate-1 variant and a laconic PSI."
---

The work presents group-based oblivious transfer protocols that minimise communication while staying competitive in computation. It gives the first protocol realising n random OTs with a constant number of RSA group elements, and one from bilinear maps, both one round with chosen-receiver inputs. For 128 base OTs, the RSA-3072 version uses 8 times less communication and 1.5 times less computation than P-384 protocols, at the cost of a CRS holding one RSA modulus. A rate-1 batch OT from RSA realises n bit-OTs with 2n plus o(n) bits and thousands of OTs per second on one core, extending to rate-1 OLE. The pairing protocol uses a succinct VOLE and gives a laconic PSI with two group elements of overhead over insecure hashing, with malicious security in the generic group model.
