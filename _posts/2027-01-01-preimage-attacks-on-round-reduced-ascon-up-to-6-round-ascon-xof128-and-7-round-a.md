---
title: "Preimage Attacks on Round-Reduced Ascon: Up to 6-Round Ascon-XOF128 and 7-Round Ascon-Hash256"
date: 2027-01-01 08:39:00 +0200
categories: [Cryptography]
tags: [hash-functions, cryptanalysis, algebraic-cryptanalysis, lightweight-cryptography]
link: https://eprint.iacr.org/2026/3705
byline: "Yuexing Yue and Hailun Yan (IACR ePrint 2026/3705, Dec 30 2026)"
description: "New preimage attacks reach 6-round Ascon-XOF128 and 7-round Ascon-Hash256, beating the previous 4-round and 5-round results."
---

Earlier preimage attacks stopped at 4 rounds of padded Ascon-XOF128 and 5 rounds of Ascon-Hash256, the latter needing 2 to the 190 states of memory. For Ascon-Hash256, the authors invert the Round-0 S-box layer to partition valid states into disjoint subspaces where a full 64-bit word varies freely after Round 0, keeping Round 1 affine, so r plus 1 rounds of the hash sit in the same algebraic setting as r rounds of XOF128. With constant memory, full-state linearisation with expanded S-box approximations and SAT modelling improves 3 to 4 rounds of XOF128 and 3 to 5 rounds of Hash256 and removes the large memory at 5 rounds. Partial linearisation with differential filtering gives zero-memory attacks on 5-round XOF128 at 2 to the 127.63 and 6-round Hash256 at 2 to the 191.65. With memory, low-degree restriction and polynomial interpolation reach 6-round XOF128 (2 to the 127.03 time, 2 to the 61.7 bytes) and 7-round Hash256 (2 to the 187.33 time, 2 to the 115.4 bytes). Partial-target preimages are checked against the NIST reference code, and the full-round functions are not threatened.
