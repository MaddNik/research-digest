---
title: "Sieve: Honest-Majority Threshold ML-DSA via Oblivious Compaction of Rejection Checks"
date: 2026-12-25 08:22:00 +0200
categories: [PQC]
tags: [ml-dsa, threshold-signatures, rejection-sampling]
link: https://eprint.iacr.org/2026/3562
byline: "Jipeng Zhang and Jiaheng Zhang (IACR ePrint 2026/3562, Dec 23 2026)"
description: "Sieve is an honest-majority threshold ML-DSA protocol that compacts rejection checks into at most 49 slots and signs in three online rounds."
---

Threshold ML-DSA must pass the unmodified FIPS 204 verifier while handling rejection sampling, where each attempt tests thousands of secret coordinates. Sieve observes that the uniform mask fixes in advance the few coordinates, about three per attempt, that can fail a norm check. It obliviously compacts these boundary offsets and key rows into at most 49 padded slots with overflow below 2 to the minus 128, and signers check them by opening masked scalars in one round. The protocol is UC secure with selective abort, with unforgeability reducible to ML-DSA, for up to 255 parties. It sends 3.9 to 6.6 KB per peer online per attempt, though preprocessing traffic is 31 to 107 MB per party per signature. Against Quorus 2.0's three-round variant it is 1.05 to 1.37 times faster at 31 or more parties, with 2.9 to 3.6 times fewer online bytes.
