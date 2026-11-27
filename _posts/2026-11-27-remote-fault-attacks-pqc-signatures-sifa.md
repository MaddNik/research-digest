---
title: "Remote Fault Attacks on PIOP-based Post-Quantum Digital Signatures using Statistical Ineffective Fault Analysis"
date: 2026-11-27 08:30:00 +0200
categories: [Hardware Security]
tags: [fault-injection, rowhammer, post-quantum-signatures, sifa]
link: https://eprint.iacr.org/2026/3019
byline: "Sonke Jendral, Mona Sobhani, and Elena Dubrova (IACR ePrint 2026/3019, Nov 24 2026)"
description: "A Rowhammer-based remote fault attack recovers secret keys from PIOP-based post-quantum signature candidates MQOM, FAEST, and SDitH by applying Statistical Ineffective Fault Analysis to their underlying polynomials, bypassing fault detection countermeasures."
---

NIST's third round of its additional post-quantum digital signature competition includes candidates MQOM, FAEST, and SDitH, which are based on Polynomial Interactive Oracle Proof protocols and are favored for standardization due to their conservative security assumptions. The authors present a remote fault attack that recovers the secret key of these schemes by targeting the polynomials underlying the PIOP protocol, using Statistical Ineffective Fault Analysis, a method first introduced in 2018 against AES. They demonstrate the attack end-to-end using Rowhammer, which the authors describe as the first remote attack on a post-quantum signature scheme capable of bypassing fault detection countermeasures, noting that previous attacks relied on fault models impractical for remote exploitation. The paper also introduces a new approach to bypass Address Space Layout Randomization by reliably determining the ASLR-induced intra-page offset from a single set of stack accesses during libc initialization, refines existing methods for acquiring physically contiguous memory, and proposes countermeasures against the presented attack.
