---
title: "A QROM security proof of (a variant of) SQIsign"
date: 2027-01-01 08:25:00 +0200
categories: [PQC]
tags: [sqisign, isogeny-signatures, quantum-random-oracle-model, provable-security]
link: https://eprint.iacr.org/2026/3614
byline: "Marius A. Aardal et al. (IACR ePrint 2026/3614, Dec 24 2026)"
description: "A modified SQIsign that samples challenges uniformly and accepts only odd-degree responses is proved secure in the quantum random oracle model under a fine-grained OneEnd assumption."
---

SQIsign's classical proof uses rewinding based on 2-soundness of the underlying sigma protocol, which does not work against quantum adversaries in general and needs a collapsing property that SQIsign was not known to have. The authors prove QROM security for a modified protocol that samples the challenge uniformly from the specified cyclic challenge kernels and accepts only odd-degree responses, which cannot backtrack the challenge. They show this variant satisfies a weaker but sufficient notion of collapsing under a fine-grained OneEnd assumption. The proof adapts results of Zhandry and of Cao and Xue, which give collapsing from same-challenge 2-soundness when the number of valid responses is polynomial. The number of valid responses here need not be polynomial, but it stays below any chosen superpolynomial cutoff except with negligible probability. They also adapt theorems of Zhandry and Liu-Zhandry to need a bound only on a canonical reduced response, which matters for the fast-verification version whose auxiliary response isogeny makes the number of full representations exponential. The result covers a variant, not the original scheme.
