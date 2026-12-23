---
title: "Cryptanalysis of Rotom"
date: 2026-12-23 08:29:00 +0200
categories: [Cryptography]
tags: [cryptanalysis, block-cipher, key-recovery, lightweight-cryptography]
link: https://eprint.iacr.org/2026/3517
byline: "Hosein Hadipour (IACR ePrint 2026/3517, Dec 21 2026)"
description: "The first third-party cryptanalysis of the Rotom tweakable block cipher gives 3-round distinguishers and key recovery on 4 rounds with complexities below the designers' claims."
---

Rotom is a family of tweakable block ciphers for 32-bit microcontrollers whose tweakey schedule reuses the nonlinear and linear layers of the data path, with modular key whitening at both ends. The designers bound characteristics by counting active S-boxes and estimate 3 attacked rounds for Rotom-128. The authors exploit a cancellation: a tweak difference enters an S-box in both the data path and the tweakey schedule, and the output differences can cancel, which the designers' bound treats as independent. Their truncated-differential distinguisher covers 3 rounds of Rotom-128 with input whitening using 2 to the 17.58 chosen tweaks, against at least 2 to the 86.47 pairs implied by the designers' bound. A mixed-difference boomerang distinguishes 3 rounds with complete whitening, and all three distinguishers are verified experimentally. Key recovery on 4-round Rotom-128 needs about 2 to the 102 queries and 2 to the 110 encryptions, and on 4-round Rotom-256 about 2 to the 17.58 plaintexts and 2 to the 152 encryptions, below the designers' claims. Full-round variants keep a margin of at least 2 rounds.
