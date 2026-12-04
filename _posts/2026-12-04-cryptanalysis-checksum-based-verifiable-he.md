---
title: "Cryptanalysis of Checksum-Based Verifiable Homomorphic Encryption"
date: 2026-12-04 08:18:00 +0200
categories: [FHE]
tags: [verifiable-he, dataseal, forgery-attack, checksum]
link: https://eprint.iacr.org/2026/3092
byline: "Seunghu Kim, Seoyeon Kim, and Hyung Tae Lee (IACR ePrint 2026/3092, Nov 28 2026)"
description: "The checksum-based verification in DataSeal, a low-overhead verifiable homomorphic encryption scheme from IEEE S&P 2025, is broken by forgery attacks on matrix multiplication, addition, and pointwise squaring."
---

Verifiable homomorphic encryption lets a client check computations an untrusted server performs on encrypted data, and DataSeal, published at IEEE S&P 2025, proposed a low-overhead approach that embeds secret checksums into encrypted matrices and checks their consistency after decryption without a separate proof system, but its soundness was argued only heuristically. This paper presents forgery attacks on DataSeal for matrix multiplication, addition, and pointwise squaring. For multiplication and addition, the authors show that a malicious evaluator can construct incorrect outputs that pass verification without recovering the secret verification key, and for pointwise squaring they show the multiplicative checksum relation admits incorrect data matrices built without using the encrypted checksum at all. They then modify DataSeal by keeping linear checksums private to the client rather than sending them encrypted, and by replacing the multiplicative checksum for pointwise squaring with a private linear checksum, proving the modified scheme's soundness while preserving DataSeal's asymptotic verification costs for a fixed number of secret verification vectors. The attacks were implemented and confirmed to pass DataSeal's verification, and the modified construction's client and server costs were measured.
