---
title: "Quantum Cryptography without Entanglement"
date: 2026-12-11 08:24:00 +0200
categories: [Cryptography]
tags: [quantum-cryptography, pseudorandom-unitaries, one-way-functions, mac]
link: https://arxiv.org/abs/2612.14154
byline: "Minki Hhan, Tomoyuki Morimae, and Keita Xagawa (arXiv:2612.14154, Dec 9 2026)"
description: "New entanglement-free cryptographic primitives called product pseudorandom unitaries and unitary functions are shown to support encryption and MAC applications using only tensor products of single-qubit states."
---

One-way functions are the minimal assumption in classical cryptography, but quantum pseudorandom unitaries (PRUs) and pseudorandom function-like state generators can exist even without one-way functions, enabling applications like IND-CPA secret-key encryption and MACs; the catch is that Haar random states are highly entangled, making these constructions experimentally hard to manipulate. The authors ask whether quantum cryptography is possible without one-way functions and without entanglement, and answer affirmatively by introducing product pseudorandom unitary functions and product pseudorandom unitaries, a tensor-product version of PRUs built from families of tensor products of single-qubit unitaries that are computationally indistinguishable from Haar-random single-qubit unitaries. They show that quantum-computable pseudorandom generators imply their new primitives, exhibit a unitary oracle separating the two notions, and show that their primitives imply quantum-accessible pseudorandom function-like state generators. From these product pseudorandom unitaries or unitary functions, they construct several applications including IND-CPA secret-key encryption, one-time secret-key encryption, and EUF-CMA MACs, where quantum ciphertexts and tags are products of single-qubit states and therefore entanglement-free, and they present candidate constructions and cryptanalysis for the new primitives.
