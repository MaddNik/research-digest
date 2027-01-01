---
title: "Multi-Depth Frobenius Meet-in-the-Middle Cryptanalysis: Single-Key Recovery on 11-Round AES-192 and Full-Round AES-256"
date: 2027-01-01 08:35:00 +0200
categories: [Cryptography]
tags: [aes, cryptanalysis, key-recovery, block-cipher]
link: https://eprint.iacr.org/2026/3697
byline: "Bohua Wei et al. (IACR ePrint 2026/3697, Dec 30 2026)"
description: "A multi-depth Frobenius meet-in-the-middle framework gives single-key attacks on 11-round AES-192 at about 2 to the 189.08 and full-round AES-256 at 2 to the 252.5 to 2 to the 253.5, below the biclique bound of 2 to the 254.40."
---

For single-key attacks without weak-key or related-key assumptions, the fastest known attacks on full AES-192 and AES-256 are the biclique attacks at 2 to the 189.74 and 2 to the 254.40, and recent meet-in-the-middle work reached 10 rounds of AES-192 and 13 rounds of AES-256. Single-layer leaf linearisation runs out of degrees of freedom at 11 and 14 rounds because it cannot get past an outer nonlinear S-box. The authors build a multi-depth Frobenius meet-in-the-middle framework on directed S-box trees, where conditioning an outer S-box on the 15 cosets of a subgroup turns it into an exact F2-linear map, guided by an F2-Jacobian rank criterion. The result is the first structural single-key attacks without weak-key assumptions on 11-round AES-192 (2 to the 189.08 at 63.2 percent success) and on full-round AES-256 (2 to the 252.5 to 2 to the 253.5 at 86.5 percent success, below 2 to the 254.40). The paper also gives 9-round preimage attacks on AES-256 and AES-192 in PGV hashing modes and improved reduced-round bounds. The gains over biclique on full AES-256 are small and the attacks stay far from practical.
