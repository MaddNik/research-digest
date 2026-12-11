---
title: "LDLWE: An LWE-Based PKE/KEM Using Low-Density Lattice Codes"
date: 2026-12-11 08:13:00 +0200
categories: [PQC]
tags: [lattice, learning-with-errors, key-encapsulation, lattice-codes]
link: https://eprint.iacr.org/2026/3232
byline: "Reza Hooshmand, Sajjad Alizadeh, and Mohammad Sadegh Ahmadi (IACR ePrint 2026/3232, Dec 6 2026)"
description: "LDLWE combines low-density lattice code message encoding with the standard Learning With Errors assumption, separating structured decoding from the security foundation and proving IND-CPA and IND-CCA security."
---

Low-Density Lattice Codes (LDLCs) provide sparse lattice representations and efficient iterative decoding that make them attractive for lattice-based cryptography, but prior LDLC-based cryptosystems generally relied on the worst-case Closest Vector Problem as their security foundation. The authors propose LDLWE, a public-key encryption scheme that combines LDLC-based message encoding and decoding with the standard Learning With Errors (LWE) problem as its computational security assumption, separating cryptographic security from message recovery so LDLCs provide structured decoding without serving as the hardness assumption itself. They present the construction, establish correctness conditions, and prove IND-CPA security through a reduction to LWE, then build an implicit-rejection Fujisaki-Okamoto key-encapsulation mechanism with IND-CCA security in the classical random-oracle model, explicitly noting that no quantum random-oracle model proof is claimed. The paper also evaluates candidate parameter profiles, storage, and runtime, and investigates an optional public Hermite Normal Form representation as a defense-in-depth measure without an independent security guarantee.
