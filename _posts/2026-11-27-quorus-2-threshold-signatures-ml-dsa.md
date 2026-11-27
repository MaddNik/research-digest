---
title: "Quorus 2.0: Practical and Scalable Threshold Signature Scheme for NIST-Standardized ML-DSA"
date: 2026-11-27 08:12:00 +0200
categories: [PQC]
tags: [ml-dsa, threshold-signatures, multi-party-computation, fips-204]
link: https://eprint.iacr.org/2026/3044
byline: "Alexander Bienstock et al. (IACR ePrint 2026/3044, Nov 25 2026)"
description: "A new threshold protocol for the NIST-standardized ML-DSA signature algorithm scales to any number of parties, needs only 4 online signing rounds, and cuts preprocessing communication by over an order of magnitude compared with the prior Quorus protocol."
---

ML-DSA is NIST's standardized post-quantum signature algorithm under FIPS 204, and a threshold signature scheme for it lets a group of signers who individually hold no full key produce signatures that verify under the unmodified standard. Existing approaches are limited to at most six parties, require threshold fully homomorphic encryption, or scale to many parties only at the cost of tens of online rounds and heavy mixed arithmetic-Boolean preprocessing, and to avoid evaluating a hash function inside multi-party computation they typically reveal rejected signing transcripts in a way that requires modifying ML-DSA or adding extra assumptions. The authors first prove that rejected ML-DSA transcripts can be simulated statistically with no added noise and no extra assumption. Building on this, they construct a threshold protocol using only arithmetic modulo ML-DSA's native modulus that scales to any number of parties with fewer than half malicious, needs only 4 online signing rounds with 3.3 times less online communication than the fastest prior Quorus variant's 16 rounds, has a much lighter preprocessing phase, and avoids any primitive beyond those underlying ML-DSA. In a wide-area deployment spanning multiple continents with tens of parties, the online phase completes in under a second.
