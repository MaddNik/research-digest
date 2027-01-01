---
title: "Compact SQIsign Verification for Post-Quantum Firmware Updates on Arm Cortex-M33 and Cortex-M4 Microcontrollers"
date: 2027-01-01 08:22:00 +0200
categories: [PQC]
tags: [sqisign, embedded-systems, isogeny-signatures, implementation]
link: https://eprint.iacr.org/2026/3610
byline: "Nikita Kuropatkin and Milos Drutarovsky (IACR ePrint 2026/3610, Dec 24 2026)"
description: "SQIsign 3.0 verifiers for Cortex-M33 and Cortex-M4 use up to 88 percent less flash and 90 percent less stack than reference builds, with the smallest needing about 2.9 KiB of flash."
pick: "It fits an SQIsign verifier into about 2.9 KiB of flash on a Cortex-M33, a hard resource-constrained hardware target for post-quantum signatures."
---

IoT firmware updates are normally authenticated with RSA or ECC, which Shor's algorithm breaks, so low-cost microcontrollers need a post-quantum verifier. The authors implement SQIsign 3.0 verification at NIST level I (83-byte public key, 200-byte signature), compatible with the reference signer. They design three profiles, Compact, Mini and an assembly-only Micro, with different speed and memory trade-offs, using byte-coded formula interpreters, tailored field arithmetic, buffer reuse and compiler selection between GCC and Clang. On the Cortex-M33 the verifiers use up to 88 percent less flash and 90 percent less stack than compiler-tuned reference builds. The smallest profile needs about 2.9 KiB of flash, the most RAM-efficient build about 3.3 KiB of stack, and the fastest verifies in 89.1 million cycles, or 0.59 s at 150 MHz. On a Cortex-M4 at 100 MHz the fastest build takes 1.23 s.
