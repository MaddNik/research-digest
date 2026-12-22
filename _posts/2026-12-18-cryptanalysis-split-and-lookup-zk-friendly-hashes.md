---
title: "Practical Cryptanalytic Results on Split-and-Lookup ZK-Friendly Hash Functions: Tip5, Tip4, Tip4', and Monolith"
date: 2026-12-18 08:29:00 +0200
categories: [Cryptography]
tags: [zk-friendly-hash, tip5, monolith, collision-attack]
link: https://eprint.iacr.org/2026/3327
byline: "Muzhou Li et al. (IACR ePrint 2026/3327, Dec 12 2026)"
description: "104 practical cryptanalytic results against reduced-round Monolith, Tip4, Tip4', and Tip5 extend prior attacks by one additional round each, with full-digest collisions found in 4.9 to 16.1 seconds, though no full-round attack is found."
---

The paper reports 104 practical cryptanalytic results for four deployed Split-and-Lookup (S&L) zero-knowledge-friendly hash function families, Monolith, Tip4, Tip4', and Tip5, covering all seven official parameter sets over the primes p64 equals 2 to the 64th minus 2 to the 32nd plus 1 and p31 equals 2 to the 31st minus 1. Every result was computed exclusively on standard x86-64 CPU hardware and independently verified against zero-dependency reference implementations and official full-round known-answer tests, with each result requiring between milliseconds and at most 10.9 hours of wall-clock time. Full-digest collisions were found in 4.9 to 16.1 seconds, and even the hardest cases, full 256-bit fixed-IV collisions and variable-length collisions, completed within 7.1 to 10.9 hours. Across multiple flagship settings, these results extend practical cryptanalysis by one additional round beyond the best previously published attacks, though the authors report finding no practical attack on the full-round instances, which use 5 rounds for Tip5, Tip4, and Tip4', and 6 rounds for Monolith-64 and Monolith-31.
