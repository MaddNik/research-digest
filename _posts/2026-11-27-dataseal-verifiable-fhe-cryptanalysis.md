---
title: "Forging Encrypted Linear Checksums in Verifiable FHE: A Cryptanalysis of DataSeal"
date: 2026-11-27 08:18:00 +0200
categories: [FHE]
tags: [verifiable-computation, cryptanalysis, integrity-checking, outsourced-computation]
link: https://eprint.iacr.org/2026/3047
byline: "Jiseok Bang and Seungkwang Lee (IACR ePrint 2026/3047, Nov 25 2026)"
description: "DataSeal's encrypted linear checksums for verifying FHE computation can be forged with high probability, and even a natural repair that adds extra checksum rows only reduces rather than eliminates the attack's success."
---

DataSeal, published at IEEE S&P 2025, gives an FHE evaluator encrypted secret linear checksums intended to catch incorrect outputs, and this paper studies whether an evaluator can still make an incorrect output pass that verification. The authors show that each of DataSeal's two published matrix checks separately admits substitution of a different public function without any ciphertext multiplication, and that even when both checks are enforced, two independent authenticated input columns yield a checksum-preserving error with probability close to one over a uniform key, as long as the forged circuit still decrypts correctly. They analyze a natural repair of adding independent checksum rows and bound the success probability of fixed-coefficient affine attacks against it, showing extra rows reduce but do not eliminate the attack class, while exposing encrypted tags costs roughly one row of protection relative to blind rank-one errors. Independent SEAL and BGV runs execute the forgeries and selected multi-row circuits, including a depth-two three-row cofactor attack, and a parameter study finds settings where honest workloads decrypt correctly but an added depth-one forgery fails while depth-zero public-basis forgeries still succeed. Independent MNIST model experiments show forgeries that pass verification while changing the model's predictions, though the authors note these experiments measure feasibility only for their own layouts and modulus chains, since DataSeal's own implementation remains untested.
