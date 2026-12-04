---
title: "Falcon's Efficient Cousin: Optimal Trapdoor Quality with Linear Signing Memory"
date: 2026-12-04 08:09:00 +0200
categories: [PQC]
tags: [falcon, lattice-signatures, trapdoor-sampling, side-channel-resistance]
link: https://eprint.iacr.org/2026/3088
byline: "Navid Abapour (IACR ePrint 2026/3088, Nov 27 2026)"
description: "A new family of lattice trapdoor samplers closes the trapdoor-quality gap left by simplified Falcon-style samplers while needing only linear, O(n), signing memory instead of Falcon's O(n log n) precomputed tree."
---

Falcon, standardized by NIST as FN-DSA, produces the smallest signatures of any standardized post-quantum scheme but needs a precomputed tree of O(n log n) real numbers and secret-dependent sampling widths, making it costly on constrained devices and hard to protect against side channels. Simpler ring-level samplers adopted in Mitaka and Antrag avoid this cost but lose trapdoor quality, a gap flagged as open by Mitaka and only partly closed by Antrag. This paper describes a family of samplers obtained by unrolling the ring tower to an adjustable depth, proving the resulting trapdoor quality and a matching lower bound, with the ring-level sampler and Klein-GPV sampler as the two endpoints of the family. The authors give a trapdoor generation method that attains near-optimal quality with O(n) memory, a single fixed sampling width, and a bounded number of sequential stages instead of the 2n stages Falcon needs. At equal ring degree and modulus, the resulting scheme gains 6 bits of security and shrinks signatures by 29 bytes compared to Falcon-512.
