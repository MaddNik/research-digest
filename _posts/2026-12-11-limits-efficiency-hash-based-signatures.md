---
title: "Limits on the Efficiency of Hash-Based Signatures"
date: 2026-12-11 08:11:00 +0200
categories: [PQC]
tags: [hash-based-signatures, lower-bounds, threshold-signatures, random-oracle]
link: https://eprint.iacr.org/2026/3224
byline: "Naman Kumar (IACR ePrint 2026/3224, Dec 5 2026)"
description: "A random oracle model lower bound shows hash-based one-time signatures cannot asymptotically shrink much below their current signature lengths, with a matching bound for one-time threshold schemes."
---

This paper proves random oracle model lower bounds showing that hash-based signature schemes are not especially amenable to further asymptotic efficiency improvements. The main result is an Omega(lambda squared divided by log lambda) lower bound on the signature length of a very wide class of one-time signatures, where lambda is the security parameter. Using the same techniques, the author establishes that the signature length of a one-time n-party threshold scheme in the all-but-one corruption setting is unconditionally lower-bounded by n times (lambda minus O(log lambda)). These bounds characterize how far hash-based constructions, which underlie standardized schemes like SPHINCS-plus, can be pushed toward shorter signatures without changing their fundamental hash-based structure.
