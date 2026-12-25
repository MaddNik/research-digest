---
title: "When to Sieve and What to Guess: Automated Differential Key Recovery on SPN Ciphers"
date: 2026-12-25 08:18:00 +0200
categories: [Cryptography]
tags: [cryptanalysis, block-cipher, key-recovery]
link: https://eprint.iacr.org/2026/3535
byline: "Sachi Gupta et al. (IACR ePrint 2026/3535, Dec 22 2026)"
description: "A mixed-integer program automates key-guessing order in differential attacks on SPN ciphers, lowering estimated GIFT-64 21-round cost from 2 to the 121.66 to 2 to the 117.67."
---

The cost of differential key recovery depends on the order of key-bit guesses and pair filtering. The authors model this choice for bit-oriented substitution-permutation networks as a mixed-integer nonlinear program. The model tracks round-key bits across rounds so shared bits are guessed once, deduces key bits from XOR and S-box relations in the key schedule, and encodes weak-key conditions as linear relations. For 21-round GIFT-64 it lowers the estimated cost from 2 to the 121.66 to 2 to the 117.67 encryptions, and for 27-round GIFT-128 from 2 to the 118.78 to 2 to the 114.09. It gives a new 19-round PRESENT-128 attack at about 2 to the 111.94. Against the tool of Boura et al., cost falls by 2 to the 7.97 for 18-round RECTANGLE-80 and 2 to the 20.04 for 19-round RECTANGLE-128.
