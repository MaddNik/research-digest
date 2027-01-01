---
title: "Quantum Indifferentiability of the Sponge and Duplex Constructions"
date: 2027-01-01 08:05:00 +0200
categories: [Cryptography]
tags: [keccak, hash-functions, provable-security, quantum-random-oracle-model]
link: https://arxiv.org/abs/2612.43068
byline: "Ritam Bhaumik (arXiv:2612.43068, Dec 26 2026)"
description: "A corrected proof shows quantum indifferentiability of the sponge up to about 2 to the b over 12 queries, and extends it to Duplex, after finding a gap in a FOCS 2025 proof."
---

The sponge underlies SHA-3, and its classical indifferentiability from a random oracle is known, but a quantum distinguisher can query the permutation and its inverse in superposition. Alagic et al. (FOCS 2025) proved security up to about 2 to the b over 18 queries. The paper shows that their comparison of real and ideal states fails for a distinguisher making a constant number of queries, and that any comparison mapping database basis states to basis states fails the same way. The distinguisher has only a small advantage, so the gap lies in the proof. The author gives a different proof that keeps their decomposition of the permutation but uses a comparison that coherently erases the records along an absorption path. For equal rate and capacity and inputs of polynomial length, the bound gives security up to about 2 to the b over 12 queries. For Duplex, a quantum query for outputs at all prefixes of a block sequence is reduced to the sponge with a bound of the same form, and the classical online interface of Degabriele et al. gets a bound cubic in the number of queries.
