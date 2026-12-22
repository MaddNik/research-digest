---
title: "A Key-Recovery Attack on HGIDH via the Public Adjoint Kernel"
date: 2026-12-18 08:14:00 +0200
categories: [PQC]
tags: [isogeny-cryptanalysis, hgidh, genus-2-curves, key-recovery]
link: https://eprint.iacr.org/2026/3354
byline: "Hiro Nakanishi (IACR ePrint 2026/3354, Dec 13 2026)"
description: "A classical Las Vegas algorithm recovers the secret gluing kernel of the isogeny-based key exchange scheme HGIDH in expected polynomial time by exploiting the public adjoint isogeny kernel."
---

Hyperelliptic Gluing Isogeny Diffie-Hellman (HGIDH) is a key-exchange scheme based on a polarized (N,N)-isogeny from a product of elliptic curves to the Jacobian of a genus-2 curve. The paper presents a classical Las Vegas algorithm that recovers a constant number of candidates for the secret gluing kernel from a valid HGIDH public key in expected polynomial time, based on the observation that the two published torsion-point images belong to the kernel of the adjoint isogeny of the secret isogeny and, together with public-key validation, generate the entire adjoint kernel. The attack handles the four types of local (2,2)-quotients arising between Jacobians and products of elliptic curves through an explicit-formula branch and a level-4 theta-coordinate fallback, achieving an expected bit complexity of O((a squared plus a t) poly(log p)) for exponent a and t evaluation points. In experiments on parameter-scale instances for the three proposed exponents N equals 2 to the 430th, 2 to the 600th, and 2 to the 740th power, the attack recovered 4 secret-matrix candidates per public key and uniquely identified the true secret by regenerating the public key for each candidate, and the authors note that an audit of the public artifact found it does not implement high-order HGIDH as claimed.
