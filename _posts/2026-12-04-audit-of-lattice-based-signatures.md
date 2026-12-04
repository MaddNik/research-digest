---
title: "It Works in Practice, But Does It Work in Theory? An Audit of Lattice-Based Signatures"
date: 2026-12-04 08:12:00 +0200
categories: [PQC]
tags: [falcon, ml-dsa, renyi-divergence, lattice-signatures]
link: https://eprint.iacr.org/2026/3113
byline: "Radhika Garg (IACR ePrint 2026/3113, Nov 29 2026)"
description: "A new Renyi divergence framework composes every approximation in Falcon and ML-DSA signers into a single security claim, exposing that FALCON-512's specified sampler needs far more precision than previously checked."
---

ML-DSA and FALCON (FN-DSA), the two lattice signature schemes NIST selected for standardization, are proven secure assuming an exact signer whose output follows exactly the distribution the security proof analyzes, but FALCON and some ML-DSA nonce variants are not exact, and the gap is not just finite precision since the specified algorithm already approximates the analyzed one even under exact arithmetic. The author composes every approximation in a signer into a single Renyi divergence claim, introducing Renyi analysis tools and a one-dimensional Gaussian oracle that she argues are of independent interest. For FALCON-512 at 2^64 signing queries, the ffSampling routine needs 93 fractional bits on its stored twiddle factors to keep the approximation loss under one bit and 4.19 bits of total security loss, yet at the 53 fractional bits actually used the worst-case center error is 2^-4.9 against the 2^-42.5 the analysis requires. The paper further shows that FALCON's specified one-dimensional Gaussian sampler uses an acceptance bit with no relative error bound and proposes a fix, and applies the same composition framework to the hybrid sampler and to Dilithium-G.
