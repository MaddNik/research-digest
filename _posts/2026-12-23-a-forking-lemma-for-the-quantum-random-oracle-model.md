---
title: "A Forking Lemma for the Quantum Random Oracle Model"
date: 2026-12-23 08:37:00 +0200
categories: [Cryptography]
tags: [quantum-random-oracle-model, fiat-shamir, provable-security, signature-scheme]
link: https://eprint.iacr.org/2026/3549
byline: "Thomas Attema, Serge Fehr, and Yu-Hsuan Huang (IACR ePrint 2026/3549, Dec 22 2026)"
description: "A quantum forking lemma for the quantum random oracle model resolves an open problem and avoids the detour that caused suboptimal security loss."
---

The forking lemma of Pointcheval and Stern is a standard tool for proving security of Fiat-Shamir signatures and other random-oracle constructions. It does not apply to quantum adversaries that query the random oracle in superposition. Until now the only way to prove security against such attacks was a detour that gave a suboptimal security loss. A quantum variant of the forking lemma that avoids this detour had remained open. The authors solve this open problem. The abstract gives no concrete bounds or parameters, so the size of the improvement in security loss is not stated.
