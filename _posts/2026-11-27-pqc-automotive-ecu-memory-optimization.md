---
title: "Resource-Aware Deployment of NIST Additional PQC Signatures on Automotive ECUs"
date: 2026-11-27 08:14:00 +0200
categories: [PQC]
tags: [embedded-systems, automotive-security, mayo, memory-optimization]
link: https://eprint.iacr.org/2026/3049
byline: "Dominik Marchsreiter and Georg Carle (IACR ePrint 2026/3049, Nov 25 2026)"
description: "A memory-optimized deployment study of NIST's round 3 additional PQC signature candidates on an Infineon AURIX TC4 automotive controller finds MAYO-3 the most practical choice, while SLH-DSA and SDitH remain too slow for on-device signing despite fitting in memory."
---

Deploying NIST round 3 additional PQC signature candidates onto automotive electronic control units such as the Infineon AURIX TC4 is obstructed by strict hardware constraints, since standard reference implementations demand more stack and heap memory than the core's Data Scratchpad RAM can hold. The authors present a systematic software-level memory optimization approach that tailors memory layouts and buffer lifetimes to fit within a core RAM budget of at most 171.4 kilobytes, offloading non-sensitive data to global RAM while preserving real-time timing behavior. They evaluate optimized implementations of MQOM, SDitH, MAYO, and QR-UOV on real automotive hardware against baseline ML-DSA and SLH-DSA implementations, measuring execution cycles and memory footprints. MAYO-3 with their memory optimizations performs best overall, completing key generation, signing, and verification in 10.4, 24.9, and 11.5 milliseconds respectively, while SLH-DSA and SDitH remain unsuitable for on-device signing due to prohibitive latency even though they fit within the memory budget. The results indicate that not all round 3 additional signature candidates suit memory-constrained automotive controllers equally, but targeted optimization can make some of them practical without sacrificing real-time guarantees.
