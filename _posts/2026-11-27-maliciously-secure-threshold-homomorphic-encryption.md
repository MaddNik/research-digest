---
title: "End-to-End Framework for Maliciously Secure Threshold Homomorphic Encryption"
date: 2026-11-27 08:17:00 +0200
categories: [FHE]
tags: [threshold-encryption, zero-knowledge-proofs, universal-composability, multi-party-computation]
link: https://eprint.iacr.org/2026/3042
byline: "Intak Hwang and Jinyeong Seo (IACR ePrint 2026/3042, Nov 25 2026)"
description: "A complete threshold homomorphic encryption protocol covering key generation through decryption achieves malicious security in the universal composability framework, with zero-knowledge proof sizes of at most 10 mebibytes per phase."
---

Most threshold homomorphic encryption work addresses only individual phases, such as distributed key generation or distributed decryption, rather than providing an end-to-end protocol with comprehensive security analysis, and existing constructions that aim for malicious security either stay theoretical or rely on a trusted dealer or an external multi-party computation functionality. The authors construct a threshold homomorphic encryption scheme and its associated secure computation protocol covering every phase from distributed key generation to distributed decryption, and they give a comprehensive security analysis against malicious adversaries within the universal composability framework. They quantify the concrete overhead of malicious security by instantiating and benchmarking all the zero-knowledge arguments needed to verify the well-formedness of the protocol's cryptographic materials. Their benchmarks show proving times of around 5 seconds per phase for a small parameter setting with ring degree 2 to the 13th power and a 200-bit ciphertext modulus, rising to around one minute per phase for a large setting with ring degree 2 to the 15th power and an 800-bit modulus, with proof sizes reaching at most 10 mebibytes per phase and public key material up to 90 mebibytes.
