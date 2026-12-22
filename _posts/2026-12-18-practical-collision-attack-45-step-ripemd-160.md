---
title: "Practical Collision Attack on 45-step RIPEMD-160"
date: 2026-12-18 08:27:00 +0200
categories: [Cryptography]
tags: [ripemd-160, collision-attack, hash-function-cryptanalysis, merkle-damgard]
link: https://eprint.iacr.org/2026/3312
byline: "Zhengrong Lu, Hongbo Yu, and Sitong Yuan (IACR ePrint 2026/3312, Dec 11 2026)"
description: "A new ten-block cancellation strategy produces the first practical collision for 45-step RIPEMD-160, extending the previous best practical result by three steps."
---

RIPEMD-160 is an ISO/IEC hash function standard built on the Merkle-Damgard structure with a double-branch compression function. The authors target a reduced-step version of this compression function rather than the full hash, using a newly introduced ten-block cancellation strategy to construct colliding message pairs. With this strategy, they obtain the first practical collision for 45-step RIPEMD-160, extending the previous best practical collision result by three steps. The result is reported concisely, as a direct extension of the attack's step count rather than a broader cryptanalytic study, but it marks incremental progress in chipping away at the practical collision margins of this widely deployed legacy hash function.
