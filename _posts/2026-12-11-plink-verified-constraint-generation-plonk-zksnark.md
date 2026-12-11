---
title: "PLINK: Verified Constraint Generation for the PLONK zkSNARK"
date: 2026-12-11 08:23:00 +0200
categories: [Cryptography]
tags: [zksnark, plonk, formal-verification, refinement-types]
link: https://arxiv.org/abs/2612.16964
byline: "Pablo Castellanos-García et al. (arXiv:2612.16964, Dec 10 2026)"
description: "PLINK is a formally verified, strongly-typed domain-specific language for encoding PLONK constraint systems, used to implement and partially formally verify the Poseidon2 and SHA-256 hash functions."
---

A zkSNARK lets a prover convince a verifier that it knows private information satisfying a relation, but that relation must be encoded as an algebraic constraint system whose equations are as low-level and error-prone to write as machine code, a problem high-level domain-specific languages aim to address. The authors note that even with such languages, users can still write incorrect programs, or correct programs can compile to an incorrect constraint system, and in either case the resulting constraint system may be exploitable by malicious users. They present PLINK, a Programming Language for INtegrity and Knowledge, a novel formally verified and strongly-typed domain-specific language for encoding relations as constraint systems for PLONK, a widely used zkSNARK. PLINK relies on refinement types to both formally specify and statically verify high-level programs and to certify the equivalence between the user-written program and the produced constraint system. The authors use PLINK to implement the Poseidon2 and SHA-256 hash functions and formally verify some of their components, demonstrating that the language is expressive enough to encode commonly used cryptographic functions.
