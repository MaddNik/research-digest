---
title: "Flipping CRYSTALS: Generic Key Recovery via Rowhammer in Kyber and Dilithium"
date: 2026-12-18 08:31:00 +0200
categories: [Hardware Security]
tags: [rowhammer, kyber, dilithium, fault-attack]
link: https://eprint.iacr.org/2026/3328
byline: "Qian Du, Jinnuo Li, Haodong Jiang, Chi Cheng, and Jian Weng (IACR ePrint 2026/3328, Dec 12 2026)"
description: "A unified Rowhammer fault injection attack against the shared polynomial sampling logic of NIST-standardized Kyber and Dilithium recovers full secret keys from reference implementations with a single bit flip."
pick: "One bit flip in the sampling code that Kyber and Dilithium share is enough to recover full keys from the reference implementations."
---

The CRYSTALS suite, standardized by NIST as FIPS 203 and FIPS 204, comprises the Kyber key encapsulation mechanism and the Dilithium digital signature algorithm, and both schemes share closely related polynomial sampling procedures. This paper presents the first unified Rowhammer fault injection attack targeting this shared sampling logic in standard implementations, demonstrating that a single-bit flip enables full secret key recovery for both schemes. For Kyber, a single fault injected during key generation reduces key extraction to a system of linear equations that can be solved in seconds, while for Dilithium the authors uncover two distinct fault attack vectors against the signing phase. The attack's practical feasibility is validated through end-to-end Rowhammer experiments on reference implementations that successfully extract complete secret keys, and the authors propose targeted mitigations and discuss implementation requirements for fault-resistant post-quantum cryptography.
