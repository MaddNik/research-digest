---
title: "Low-Data-Complexity Linked Fault Analysis of BAKSHEESH with RARS-Based RISC-V Instruction-Set Validation"
date: 2026-12-04 08:29:00 +0200
categories: [Hardware Security]
tags: [baksheesh, fault-analysis, risc-v, lightweight-cryptography]
link: https://eprint.iacr.org/2026/3102
byline: "Milkuri Raja Reddy, Dharavath Vikas, and Bodhisatwa Mazumdar (IACR ePrint 2026/3102, Nov 28 2026)"
description: "Linked fault analysis recovers the full BAKSHEESH master key with 100 percent success from 31 single-fault ciphertexts under an instruction-skip model validated on a RISC-V simulator, and lightweight countermeasures cut success to 0 percent."
---

BAKSHEESH is a 2024 lightweight block cipher that replaces GIFT-128's degree-3 S-box with a degree-2, 3-AND-gate S-box to cut side-channel masking cost by about 2.43 times, but it makes no claim of resilience against differential fault analysis. The authors mount Linked Differential Fault Analysis and Linked Ineffective Fault Analysis against the final round of BAKSHEESH using an instruction-skip fault model in which a faulty intermediate value is linked to a second, fault-free intermediate value. They show BAKSHEESH's linear bit-permutation diffusion layer and full-round key XOR enable an equivalent-subkey peeling argument that, with 31 single-fault ciphertexts, reduces the key search space to 2^4 candidates with 100 percent success over 25 independent random-key trials in simulation, while the ineffective-fault variant achieves the same collapse at an empirical mean cost of 508.9 plaintext queries against a theoretical prediction of 496. They validate the analysis by implementing BAKSHEESH's round function in the RV32I instruction set and executing the instruction-skip threat model on the RARS RISC-V simulator, and they design and evaluate four lightweight countermeasures, including register zeroing, loop shuffling, and infective diffusion, that reduce attacker success from 100 percent to 0.0 percent with under 1.2 percent cycle overhead.
