---
title: "NACRE: Non-transferable Anonymous Credentials with optional anonymity Revocation from supersingular Elliptic-curve isogenies"
date: 2026-12-11 08:14:00 +0200
categories: [PQC]
tags: [isogeny, anonymous-credentials, sqisign, zero-knowledge]
link: https://eprint.iacr.org/2026/3203
byline: "Paulo L. Barreto et al. (IACR ePrint 2026/3203, Dec 4 2026)"
description: "NACRE is presented as the first anonymous credential system built on isogeny-based assumptions, offering non-transferability, optional anonymity revocation, and arbitrary predicate proofs with an eight-attribute presentation proving in under 3 seconds."
---

NACRE is an anonymous credential system in the style of Camenisch and Lysyanskaya whose security rests on isogeny-based assumptions, specifically those underlying SQIsign and the MIKE key exchange, together with the random oracle model, which the authors present as the first such system built on isogenies. An issuer signs a user's attributes with a SQIsign-like signature, and the user later shows the credential any number of times unlinkably, disclosing some attributes, proving predicates on others, and acting under per-scope pseudonyms. Credentials are non-transferable by binding the user's secret to her MIKE key, anonymity can optionally be revoked by encrypting an attribute to a manager using MIKE inside the presentation, and beyond prior models NACRE also supports credential revocation and predicates written as arbitrary circuits; the same machinery yields a round-optimal, concurrently secure blind signature. Presentations are zero-knowledge proofs over the whole of SQIsign verification, laid out as uniform tables and proved using a hash-based sumcheck over a finite field opened with the zero-knowledge WHIR protocol, compiled for simulation extractability. A prototype implementing every feature shows that, at NIST level I, a presentation with eight attributes takes 226 kilobytes and under 3 seconds of proving on one core, with or without credential revocation.
