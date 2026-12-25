---
title: "Waltz: Three-Round Maliciously Secure Two-Party ML-DSA with the Exact FIPS 204 Law"
date: 2026-12-25 08:28:00 +0200
categories: [PQC]
tags: [ml-dsa, threshold-signatures, universal-composability]
link: https://eprint.iacr.org/2026/3576
byline: "Jipeng Zhang and Jiaheng Zhang (IACR ePrint 2026/3576, Dec 23 2026)"
description: "Waltz is a three-round, helper-free, maliciously secure two-party ML-DSA protocol that cuts online traffic 25.1 to 29.0 times against the closest prior protocol."
---

Two-party ML-DSA signing for phone-server wallets and split HSMs must resist a malicious peer while keeping the standard verifier and the exact signature distribution, and rejection sampling makes this hard. The closest prior design needs four online rounds, about 300 KB per attempt and only 40-bit statistical security. Waltz proves that rejected commitment openings stay statistically simulatable, uses a coded table-triple gate to turn rejection checks into local lookups, and hashes MAC shares of fail bits into a release key that hides rejected responses. It sends 6,096 to 10,576 bytes per party per attempt and is UC secure with 2 to the minus 64 statistical error. Signing takes 88.1 to 101.4 ms on an emulated 50 ms WAN, with offline traffic of 9.63 to 17.13 MB per attempt. A malicious peer can only abort, or bias, filter and keep valid signatures on requested messages.
