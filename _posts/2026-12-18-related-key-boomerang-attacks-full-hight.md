---
title: "Related-Key Boomerang Attacks on Full HIGHT"
date: 2026-12-18 08:26:00 +0200
categories: [Cryptography]
tags: [hight, boomerang-attack, related-key-attack, block-cipher-cryptanalysis]
link: https://eprint.iacr.org/2026/3341
byline: "Raullen Chai and Xinxin Fan (IACR ePrint 2026/3341, Dec 13 2026)"
description: "A new 29-round related-key boomerang distinguisher built from periodicity in HIGHT's key schedule recovers all 128 bits of full 32-round HIGHT on a class of 2 to the 103rd power keys at a modeled cost of 2 to the 65th power encryptions."
---

HIGHT is a lightweight block cipher standardized in ISO/IEC 18033-3 and deployed in KCMVP-validated modules, with a 64-bit block and a 128-bit key; the best previous full-round attack, a four-related-key rectangle from ICISC 2010, required 2 to the 123rd power encryptions on a class of 2 to the 126th power keys. This paper constructs 29-round related-key boomerang distinguishers from a periodicity in HIGHT's additive key schedule, in which three master-key bytes sustain a short pulse of state difference that disappears every four rounds, with the two attack legs constraining disjoint triples of key bytes so their key-schedule carry conditions are independent. The resulting adaptive attack recovers all 128 bits of full 32-round HIGHT, including both whitening layers, on a class of 2 to the 103rd power keys at a modeled cost of 2 to the 65th power encryptions, improving on the ICISC 2010 attack by a factor of roughly 2 to the 58th power. A second family of keys reaches 2 to the 110th power keys at a higher arithmetic cost using large offline tables, and the authors tested the recovery mechanism on reduced-round instances, with full-key recovery on 25 rounds taking about 13 minutes on average on two GPUs.
