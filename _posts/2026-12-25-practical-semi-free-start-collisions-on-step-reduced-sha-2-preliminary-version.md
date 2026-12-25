---
title: "Practical Semi-Free-Start Collisions on Step-Reduced SHA-2 (Preliminary Version)"
date: 2026-12-25 08:31:00 +0200
categories: [Cryptography]
tags: [collision-attack, hash-functions, cryptanalysis]
link: https://eprint.iacr.org/2026/3586
byline: "Sitong Yuan et al. (IACR ePrint 2026/3586, Dec 23 2026)"
description: "Practical semi-free-start collisions are found for SHA-256 up to 45 steps and SHA-512 up to 44 steps, each verified against FIPS 180-4."
---

SHA-256 and SHA-512 are built on 64-step and 80-step Davies-Meyer compression functions. This preliminary report gives semi-free-start collisions, each a common chaining value with two distinct message blocks giving the same compression output. For SHA-256 the collisions cover 41, 42, 44 and 45 steps, and for SHA-512 they cover 41, 42, 43 and 44 steps. All eight colliding message pairs are independently verified against FIPS 180-4. Algorithmic details and complexity analyses are deferred to a full version, so the method is not yet described.
