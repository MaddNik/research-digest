---
title: "Practical code-based cryptosystems with a search-to-decision reduction"
date: 2027-01-01 08:36:00 +0200
categories: [PQC]
tags: [code-based-cryptography, hqc, provable-security, key-encapsulation]
link: https://eprint.iacr.org/2026/3698
byline: "Felix Frelot, Philippe Gaborit, and Gilles Zémor (IACR ePrint 2026/3698, Dec 30 2026)"
description: "Square-Noise is an Alekhnovich-like scheme with a search-to-decision reduction and a provable failure rate at 578 kB for public key plus ciphertext at NIST level 1, and new HQC parameters regain the reduction at a few percent cost."
---

A search-to-decision reduction shows that the decisional problem behind IND-CPA security is as hard as the search problem that attacks target. Alekhnovich's cryptosystem has this reduction, but its known variants need over 15 MB for public key plus ciphertext, and structured schemes such as HQC are compact but lose the reduction at their current parameters. The authors introduce Square-Noise, an Alekhnovich-like scheme with the reduction and a provable decryption failure rate, built on a concatenated Reed-Muller and Reed-Solomon code whose structure drives the analysis. At NIST level 1 its public key plus ciphertext is 578 kB, about twice that of Classic McEliece. Building on recent work of Bombar, Couvreur and Debris-Alazard, they also propose HQC parameters with a search-to-decision reduction at a cost of a few percent at NIST level 5.
