---
title: "Compressing SNOVA Public Keys"
date: 2026-12-11 08:12:00 +0200
categories: [PQC]
tags: [multivariate-cryptography, snova, public-key-compression, oil-and-vinegar]
link: https://eprint.iacr.org/2026/3234
byline: "Mustafa Solmaz and Talha Arıkan (IACR ePrint 2026/3234, Dec 6 2026)"
description: "Extending a public-key compression technique from UOV and MAYO to SNOVA shrinks public keys for the nine recommended parameter sets by 18.4 to 30.9 percent, for example from 376 to 260 bytes for SNOVA_I_K."
---

The authors show that a substantial part of the stored block P22 of a SNOVA public key can be expanded from the public seed instead of stored directly, extending a technique Beullens previously gave for UOV and MAYO. In their key generator, the first column of the secret matrix T12 is chosen at random and all remaining columns are obtained from a single linear system, chosen so that prescribed entries of P22 equal pseudorandom values expanded from the public seed, using only the relation already defining P22 in the specification with no new algebraic structure introduced. Although the linear system is square over the base field, a suitable choice of prescribed coordinates makes it a uniformly random system over the extension field, so a key generation attempt restarts with probability only about 2 to the negative 16 or negative 20 for the recommended parameter sets, far lower than the 6.6 percent restart rate known for MAYO. The public keys of the nine recommended SNOVA parameter sets shrink by 18.4 to 30.9 percent, for example from 376 to 260 bytes for SNOVA_I_K, while signing and verification are otherwise unchanged and the modified scheme's forgery probability is reduced by at most a small, well-characterized factor relative to standard SNOVA.
