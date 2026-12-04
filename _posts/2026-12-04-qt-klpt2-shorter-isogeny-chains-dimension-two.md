---
title: "qt-KLPT^2: Shorter Isogeny Chains in Dimension Two from Qlapoti-type Norm Equations"
date: 2026-12-04 08:11:00 +0200
categories: [PQC]
tags: [isogeny-based-cryptography, klpt, abelian-surfaces, norm-equations]
link: https://eprint.iacr.org/2026/3108
byline: "Jonathan Komada Eriksen, Riccardo Invernizzi, and Frederik Vercauteren (IACR ePrint 2026/3108, Nov 29 2026)"
description: "A new algorithm reduces every step of the two-dimensional KLPT^2 isogeny construction to Qlapoti-style norm equations, shortening resulting isogeny chains by more than a factor of three and a half."
---

KLPT^2 constructs polarised isogenies of ell-power degree between principally polarised superspecial abelian surfaces, and in its module formulation it proceeds in three steps: splitting each surface into a product of elliptic curves, connecting the two products with a one-dimensional KLPT isogeny in the middle step, and reassembling the result. The authors show that all three steps reduce to norm equations of the kind that the Qlapoti algorithm solves in dimension one, namely a single congruence and a sum of two squares. For the splitting step they decompose the Hermitian module along a short vector and its orthogonal complement, giving primitive solutions of size O(p^1.25) instead of the previous O(p^5), and for the middle step they replace the diagonal isogeny with a two-dimensional one of degree O(p^1.5) tilde using a Kani diagram with commuting Gaussian sides. The resulting qt-KLPT^2 algorithm outputs isogenies of reduced degree O(p^4) tilde, or O(p^3) tilde in a special case, matching the best one-dimensional KLPT exponent and shortening isogeny chains by more than a factor of three and a half compared to earlier two-dimensional variants. The complete algorithm is implemented in SageMath.
