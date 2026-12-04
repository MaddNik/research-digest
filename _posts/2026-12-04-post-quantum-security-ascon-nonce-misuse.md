---
title: "Exact Post-Quantum Security Analysis of Ascon Authenticated Encryption under Nonce Misuse"
date: 2026-12-04 08:27:00 +0200
categories: [Cryptography]
tags: [ascon, post-quantum-security, nonce-misuse, authenticated-encryption]
link: https://eprint.iacr.org/2026/3076
byline: "Rentaro Shiba and Tetsu Iwata (IACR ePrint 2026/3076, Nov 27 2026)"
description: "A new proof improves the post-quantum security bound for Ascon AEAD under nonce reuse from 2^(kappa/3) to 2^(kappa/2) in the key length, and matching quantum attacks show the bound is tight in the exponent."
---

Ascon AEAD is a lightweight authenticated encryption algorithm recently standardized by NIST as SP 800-232 and expected to be deployed widely in resource-constrained applications. This paper studies its post-quantum security under nonce reuse in the quantum random permutation model, where the adversary makes classical queries to the keyed construction and quantum queries to the public permutation and its inverse, proving security up to min(2^(kappa/2), 2^(c/3)) quantum and classical query complexities for nonce-misuse resilience, confidentiality, and authenticity under release of unverified plaintext, where kappa is the key length and c is the capacity size. This improves the dependence on key length in a previous bound from 2^(kappa/3) to 2^(kappa/2), obtained by decomposing Ascon AEAD into an initialization function and a tweakable block cipher and establishing their joint post-quantum security, which exploits c bits of randomness rather than the kappa bits the prior representation allowed. The authors also construct quantum attacks based on prior classical nonce-misuse attacks, using quantum search with quantum random access memory following the Brassard-Hoyer-Tapp approach, recovering an internal state and then building forgery and key-recovery attacks that use O(2^(c/3)) primitive queries, showing the proven bounds are tight in the exponent together with Grover's exhaustive key search.
