---
title: "RUTY-ATOM: A Run-Time Splittable Keccak Core for Embedded Roots of Trust"
date: 2026-12-04 08:30:00 +0200
categories: [Hardware Security]
tags: [keccak, fpga, root-of-trust, hash-accelerator]
link: https://eprint.iacr.org/2026/3086
byline: "Mohamed El-Hadedy (IACR ePrint 2026/3086, Nov 27 2026)"
description: "A run-time splittable Keccak core divides its 1600-bit register into one 1600-bit state or two 800-bit states on demand, speeding up hash-chain throughput by 1.80 times for an 8.7 percent LUT cost per atom on an FPGA."
---

An embedded root of trust must serve three Keccak families: SHAKE for post-quantum standards, 12-round TurboSHAKE for speed, and the narrow MiniSHAKE for short messages, but a conventional Keccak register holds only one state at a time, leaving half of it idle for narrow states. RUTY-ATOM is a round-per-clock Keccak core, or atom, where one software write per job divides its 1600-bit register into either one 1600-bit state or two 800-bit states. On an AUP-ZU3 FPGA board, the narrower width configuration costs 645 LUTs, or 8.7 percent, per atom with no additional clock cost. Under a job-graph scheduler, four atoms sign SLH-DSA-SHAKE-128f in 3.68 milliseconds, byte-identical to FIPS 205, one atom authenticates 1 mebibyte of firmware in 1.90 milliseconds, and two atoms fill a 19.2 gigabit per second memory port with KangarooTwelve; the split raises hash-chain throughput by 1.80 times, though a full signature gains 1.26 times on one atom and nothing on four atoms, where the processor becomes the bottleneck. The author shows that Amdahl's law, using the measured share of time spent in Keccak rounds, predicts the gains from halving that time to within 8 percent across a hash chain, a signature, and a tree.
