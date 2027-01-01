---
title: "Counterexamples to All-Product LWE Underlying Diamond iO"
date: 2027-01-01 08:32:00 +0200
categories: [Cryptography]
tags: [indistinguishability-obfuscation, lwe, cryptanalysis]
link: https://eprint.iacr.org/2026/3682
byline: "Alan Joel et al. (IACR ePrint 2026/3682, Dec 30 2026)"
description: "Two counterexamples break all-product LWE below a dimension threshold, and avoiding them needs a lattice dimension eight times larger than Diamond iO uses."
---

Diamond iO is a lattice-based indistinguishability obfuscation scheme that replaces recursive encryption in the functional-encryption-to-iO step with products of matrices chosen by the input bits. Its security rests on all-product LWE, a new assumption that LWE samples whose secrets are such matrix products are jointly pseudorandom over all inputs. The paper gives two counterexamples, each applying when the lattice dimension is below a threshold set by the security parameter, the modulus and the input length. The first is a zeroizing attack adapted from an attack on adaptive LWE, and the second applies superpolynomial-time attacks on LWE with a uniform ternary secret to a sample inside all-product LWE. For the parameters in Diamond iO's concrete estimates, avoiding them needs a dimension eight times larger. The first counterexample extends to a search-variant attack that would recover an obfuscated circuit, though it does not apply to parameters that ensure correctness. Avoiding the attacks makes evaluation cost superlinear in input length, so the matrix-product approach to this transformation does not scale to long inputs without losing security or efficiency.
