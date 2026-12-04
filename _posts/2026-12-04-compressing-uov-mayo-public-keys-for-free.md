---
title: "Compressing UOV/MAYO Public Keys for Free"
date: 2026-12-04 08:10:00 +0200
categories: [PQC]
tags: [mayo, uov, multivariate-signatures, key-compression]
link: https://eprint.iacr.org/2026/3081
byline: "Ward Beullens (IACR ePrint 2026/3081, Nov 27 2026)"
description: "A simple key generation trick shrinks UOV, MAYO, and QR-UOV public keys by several percent without weakening security or changing signing and verification speed."
---

UOV, MAYO, and QR-UOV are multivariate signature schemes in the third round of NIST's call for additional post-quantum signatures, offering short signatures and fast signing and verification but relatively large public keys. A public key consists of a short seed that expands most of the public map, plus one block that is computed from the secret key and stored explicitly. The author observes that the key generator can choose the secret key so that part of that explicit block also equals pseudorandom values already expanded from the seed, so that part no longer needs to be stored, and proves this modification does not weaken security. The public keys shrink by 14 to 19 percent for MAYO, for example from 1456 to 1176 bytes for MAYO1, by 5.2 to 21.4 percent for QR-UOV, and by 3.4 to 6.9 percent for UOV, while signing and verification remain unchanged.
