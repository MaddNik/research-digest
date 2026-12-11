---
title: "Quasi-polynomial Quantum Attack on RLWE over Subfields of Smooth-Degree Cyclotomic Fields"
date: 2026-12-11 08:10:00 +0200
categories: [PQC]
tags: [ring-lwe, quantum-cryptanalysis, cyclotomic-fields, lattice]
link: https://eprint.iacr.org/2026/3208
byline: "Jaehyung Kim (IACR ePrint 2026/3208, Dec 4 2026)"
description: "A quasi-polynomial-time quantum algorithm for search Ring-LWE is extended from power-of-two cyclotomic rings to every subfield of a cyclotomic field whose degree is smooth."
---

This paper extends a previously known quasi-polynomial-time quantum algorithm for search Ring-LWE, originally limited to power-of-two cyclotomic rings, to the rings of integers of every subfield of a cyclotomic field Q(zeta_M) whenever the degree of that cyclotomic field is smooth, meaning every prime factor is bounded by a fixed power of log(2M). This covers both smooth cyclotomic indices M and prime indices M=p with smooth p-1. Given two scalar samples with bounded coefficient errors and a sufficiently large prime modulus, the algorithm computes one canonical filtration and recovers the secret with constant probability over the samples and its own randomness. The construction combines a prior Gaussian sampler technique with classical recursion along a tower of subfields, broadening the class of Ring-LWE instantiations for which such quantum attacks are known to apply.
