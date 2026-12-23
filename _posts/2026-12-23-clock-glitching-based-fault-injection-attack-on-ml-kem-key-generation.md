---
title: "Clock Glitching based Fault Injection Attack on ML-KEM Key Generation"
date: 2026-12-23 08:30:00 +0200
categories: [Hardware Security]
tags: [fault-injection, ml-kem, key-recovery, embedded-systems]
link: https://eprint.iacr.org/2026/3527
byline: "Rohit L et al. (IACR ePrint 2026/3527, Dec 22 2026)"
description: "A single clock-glitch instruction skip in ML-KEM key generation on an STM32F303 leaks the secret vector through Gaussian elimination, succeeding in 4.07% of 2,041 trials."
---

ML-KEM is designed to resist classical and quantum cryptanalysis, but its implementations remain open to physical attacks. The authors mount a clock-glitch fault-injection attack on key generation on an STM32F303 microcontroller with a ChipWhisperer-Lite. Skipping the single instruction that adds the error vector turns the public-key relation into the error-free t = A s, so Gaussian elimination recovers the whole secret vector. Over 2,041 trials, full recovery succeeds in 4.07% of attempts, and the vulnerable timing region lies at about 82.3% of key generation execution. Each recovery needs only one successful fault, and the attack needs no spatial localisation on the silicon. The target is an unprotected microcontroller implementation, and the abstract does not evaluate countermeasures.
