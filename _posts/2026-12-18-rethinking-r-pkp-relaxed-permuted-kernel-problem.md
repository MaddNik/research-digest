---
title: "Rethinking r-PKP: a New Formulation for the Relaxed Permuted Kernel Problem"
date: 2026-12-18 08:10:00 +0200
categories: [PQC]
tags: [permuted-kernel-problem, perk-signature, algebraic-attack, signature-cryptanalysis]
link: https://arxiv.org/abs/2612.26769
byline: "Giuseppe D'Alconzo, Andrea Gangemi, Lorenzo Romano, and Giuliano Romeo (arXiv:2612.26769, Dec 16 2026)"
description: "A new, instance-independent reformulation of the relaxed Permuted Kernel Problem underlying the PERK signature scheme enables an algebraic attack inspired by MinRank and Rank Syndrome Decoding."
---

The Permuted Kernel Problem (PKP) asks for a permutation matrix P satisfying H P X equals Y for given matrices H, X, and Y, and it underlies several post-quantum signature schemes, most notably PERK, a former candidate in the second round of NIST's additional call for digital signatures. PERK's first version relied on a relaxed assumption where P only needs to satisfy (H P X) v equals Y v for some non-null vector v, a relaxation whose security has depended on the specific PKP instance and vector. This paper rephrases the relaxed problem so that it depends on neither, showing it suffices to find P such that H P X minus Y has a rank deficiency. This reformulation is easier to model and allows the authors to design an algebraic attack inspired by MinRank and Rank Syndrome Decoding attacks, writing a polynomial system in the entries of P that can also be treated as linear in the minors of P, yielding results on these minors that may be of independent interest.
