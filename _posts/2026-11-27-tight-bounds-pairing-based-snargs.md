---
title: "(Almost) Tight Bounds for Pairing-Based SNARGs"
date: 2026-11-27 08:22:00 +0200
categories: [Cryptography]
tags: [snargs, pairing-based-cryptography, polynomial-commitments, lower-bounds]
link: https://eprint.iacr.org/2026/3031
byline: "Gal Arnon and Eylon Yogev (IACR ePrint 2026/3031, Nov 24 2026)"
description: "A new succinct non-interactive argument needs only one group element plus a near-minimal number of extra bits, and the authors prove that extra bit count is essentially optimal for schemes with exponentially small error."
---

The authors construct a publicly verifiable succinct non-interactive argument for NP in the asymmetric bilinear generic group and random oracle models, where a proof at lambda bits of security consists of one element of the group G1 plus only lambda plus a sublinear number of additional bits. Assuming exponentially secure pseudorandom generators, they show this additional bit string cannot be shortened under natural restrictions on setup and verification, and the lower bound applies to schemes with exponentially small completeness and soundness error that remain sound against subexponential adversaries. The construction relies on a variant of the KZG polynomial commitment scheme in which the commitment is the hash of a target group element, and an opening proof still consists of a single G1 element. Given the opening proof and a claimed evaluation, the verifier reconstructs the target group element with one pairing operation and checks its hash against the commitment, saving one pairing compared with standard KZG verification.
