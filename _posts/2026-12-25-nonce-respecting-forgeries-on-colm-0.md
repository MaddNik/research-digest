---
title: "Nonce-Respecting Forgeries on COLM_0"
date: 2026-12-25 08:17:00 +0200
categories: [Cryptography]
tags: [authenticated-encryption, forgery-attack, cryptanalysis]
link: https://eprint.iacr.org/2026/3525
byline: "Lili Tang et al. (IACR ePrint 2026/3525, Dec 22 2026)"
description: "Two-query forgeries on COLM_0 break its claimed 64-bit integrity with encryption queries only and a nonce-respecting adversary."
---

COLM is in the CAESAR final portfolio, and COLM_0 claims 64-bit integrity. Prior attacks needed 2 to the 64 birthday-bound queries or unverified decryption queries outside the security model. The authors observe that the input masking of COLM_0 is independent of the nonce and that its decryption checksum cancels intermediate plaintext changes. Encrypting two full-block messages with a shared prefix under distinct nonces and fixed associated data creates a linear chaining-state difference, which can be cancelled in decryption by splicing a few ciphertext blocks. This gives two deterministic two-query forgery families using only encryption queries, verified on the official implementations. The attack extends to chosen-ciphertext plaintext recovery in specific scenarios, while COLM_127 resists same-position two-query splicing.
