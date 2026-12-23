---
title: "Tiercel: Three-Party Threshold Falcon with Distributed Key Generation and Key Derivation"
date: 2026-12-23 08:22:00 +0200
categories: [PQC]
tags: [falcon, threshold-signatures, distributed-key-generation, mpc]
link: https://eprint.iacr.org/2026/3449
byline: "Baokun Li et al. (IACR ePrint 2026/3449, Dec 18 2026)"
description: "Tiercel gives three-party threshold Falcon with distributed key generation and key derivation, signing in 0.43 s and generating keys in 4.8 s on one machine over TLS."
---

Peregrine produces signatures accepted by the unmodified Falcon verifier and uses only integers and fixed-point numbers, which suits multiparty computation, but its dishonest-majority evaluation needs hundreds of megabytes of preprocessing per signature. Tiercel instantiates it for three signing nodes where one may deviate arbitrarily, with security with abort. It uses replicated secret sharing, checks every multiplication before opening and needs no preprocessing. A Falcon-512 signature takes 395 rounds and 4.2 MB per party, and distributed key generation takes about 33,000 rounds and 28 to 52 MB per party. A deterministic key generation variant gives hardened hierarchical key derivation for a threshold NTRU trapdoor. On one machine over TLS a signature takes 0.43 s and key generation 4.8 s, and an independent Falcon implementation accepts the outputs. The paper has no security proofs and no network measurements, and over 90% of key generation rounds are one extended gcd on 3,584-bit integers.
