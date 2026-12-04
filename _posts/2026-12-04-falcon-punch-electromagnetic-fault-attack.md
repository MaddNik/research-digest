---
title: "Falcon Punch: A Practical Electromagnetic Fault Attack on Falcon Signature Verification"
date: 2026-12-04 08:28:00 +0200
categories: [Hardware Security]
tags: [falcon, fault-injection, electromagnetic-fault-attack, post-quantum-signatures]
link: https://eprint.iacr.org/2026/3095
byline: "Gaspard Billaud, Alexis Viandon, and Gauthier Cler (IACR ePrint 2026/3095, Nov 28 2026)"
description: "A practical electromagnetic fault injection attack on an STM32F446 running the reference FN-DSA implementation makes the verifier accept forged Falcon signatures without any code instrumentation for triggering."
---

Falcon is one of the most compact post-quantum digital signature schemes, selected by NIST for standardization as FN-DSA, and its verification routine relies on simple integer-only arithmetic for fast performance. While prior work showed in simulation that a single instruction skip could make a verifier accept a forged signature, this paper describes a new, non-trivial attack path during the actual Falcon verification routine. The authors demonstrate a practical electromagnetic fault injection attack on an STM32F446 microcontroller running the FN-DSA reference implementation from the pqm4 library, showing that an adversary with an accessible electromagnetic fault injection bench setup can get invalid signatures accepted even without instrumenting the code for triggering. They further show the same vulnerable pattern appears in other FN-DSA implementations, and they propose a simple countermeasure for the targeted implementation to close this attack path.
