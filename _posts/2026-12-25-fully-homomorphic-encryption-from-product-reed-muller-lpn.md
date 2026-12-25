---
title: "Fully Homomorphic Encryption from Product Reed-Muller LPN"
date: 2026-12-25 08:21:00 +0200
categories: [FHE]
tags: [fhe, foundations, key-switching, bootstrapping]
link: https://eprint.iacr.org/2026/3557
byline: "Binwu Xiang et al. (IACR ePrint 2026/3557, Dec 23 2026)"
description: "A new Product Reed-Muller LPN assumption yields leveled and multi-hop FHE with a classical evaluator over F_2, with galactic concrete parameters."
---

The paper defines Product Reed-Muller LPN, a structured-noise binary learning assumption on public coefficient tables. In restricted views it is equivalent to standard binary LPN, but with fully public Reed-Muller coefficient matrices the authors cannot reduce it to standard LPN. They give polynomial-time algebraic attacks for odd factor degrees and bounded noise summands, and evidence of quasi-polynomial hardness for even degrees. Low-noise binary LPN handles fresh encryption and the new assumption handles key switching. This gives one-hop leveled homomorphic encryption without circular security, and multi-hop FHE for Boolean circuits, either directly or via Gentry's bootstrapping under circular security. The authors state that the constructions are of theoretical interest because the required parameters are galactic.
