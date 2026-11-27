---
title: "Improving Lindell's Two-Party ECDSA: Faster Key Generation and UC Security Without Global Abort"
date: 2026-11-27 08:24:00 +0200
categories: [Cryptography]
tags: [threshold-ecdsa, multi-party-computation, universal-composability, bulletproofs]
link: https://eprint.iacr.org/2026/3028
byline: "Yehuda Lindell and Gil Segev (IACR ePrint 2026/3028, Nov 24 2026)"
description: "Drop-in improvements to the widely deployed Lindell two-party ECDSA protocol cut estimated key-generation time by about a factor of four and remove the need for a global abort mechanism, upgrading it to full UC security."
---

The two-party ECDSA signing protocol from Lindell's CRYPTO '17 paper is widely implemented across the blockchain industry, but it has two limitations: a computationally intensive key generation phase due to somewhat inefficient zero-knowledge proofs, and reliance on a global abort mechanism that halts all current and future protocol executions if certain errors are detected, which creates operational problems in high-throughput settings. This paper shows both limitations can be removed with drop-in improvements that preserve the protocol's overall structure. For faster key generation, the authors construct an improved zero-knowledge proof for the Paillier-EC discrete logarithm relation using aggregated inner-product arguments, building a commitment bridge that links a Paillier ciphertext to elliptic-curve Pedersen commitments to shift most of the computation onto faster elliptic-curve operations. For security, they add an efficient non-interactive zero-knowledge proof into the protocol's second message, proving that this addition removes the need for a global abort mechanism and upgrades the protocol from its original game-based security to full universal composability against malicious adversaries under the Paillier and Strong RSA assumptions in the random oracle model. Their production-grade implementation reduces estimated key-generation time by about a factor of four and achieves UC security without global abort at the cost of less than 22 milliseconds of additional per-party computation and only 3.5 kilobytes of extra communication during signing.
