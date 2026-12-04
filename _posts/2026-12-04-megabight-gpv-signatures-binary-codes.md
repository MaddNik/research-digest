---
title: "MegaBight: GPV Signatures from Binary Codes"
date: 2026-12-04 08:13:00 +0200
categories: [PQC]
tags: [code-based-cryptography, gpv-framework, signature-scheme, binary-codes]
link: https://eprint.iacr.org/2026/3101
byline: "Kevin Carrier, Sana Challi, and Thomas Debris-Alazard (IACR ePrint 2026/3101, Nov 28 2026)"
description: "MegaBight returns to binary code-based Full-Domain-Hash signatures by using three underlying codes instead of a larger alphabet, avoiding the hull attack that broke the earlier binary scheme SURF."
---

MegaBight is a new family of Full-Domain-Hash signatures based on binary codes, following the Gentry-Peikert-Vaikuntanathan (GPV) framework. The first code-based GPV-style scheme, SURF, relied on binary (U, U+V) codes but was broken by a hull attack that exploited the structure of the binary field, and the repair, Wave, moved to the ternary field instead. MegaBight's idea for returning to binary codes while avoiding the hull attack is to increase the number of underlying codes from two to three rather than increasing the alphabet size, introducing generalized (U, U+V, U+V+W) codes built from three binary codes. The authors give a decoding algorithm with associated rejection sampling to prove the average preimage sampling property the GPV framework requires, with security resting on the hardness of decoding a random binary code in the multiple-target setting and the indistinguishability of public codes from random codes. Parameters targeting 128 bits of security give signatures of about 676 bytes with public keys of 7.35 megabytes and very fast verification.
