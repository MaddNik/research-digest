---
title: "Preservation of Speculative Constant-Time across Library Boundaries"
date: 2026-12-11 08:32:00 +0200
categories: [Hardware Security]
tags: [speculative-execution, constant-time, jasmin, side-channel]
link: https://eprint.iacr.org/2026/3240
byline: "H.M. Yousuf and Rifat Ahmed (IACR ePrint 2026/3240, Dec 7 2026)"
description: "Four Jasmin-verified cryptographic libraries are found to leak secret-dependent values in caller-saved registers at their export boundary, and a new exit protocol with formal proofs closes this gap for about 4 to 15 nanoseconds per call."
---

Cryptographic libraries written in Jasmin are checked to be speculatively constant-time (SCT) and compiled by a verified compiler, but they run inside unverified calling programs that share registers, stack, and branch predictors, and Jasmin's guarantees stop at that boundary. The authors find that compiled exports of four Jasmin libraries return with secret-dependent values left in caller-saved registers. They define a library as contained when no calling context can distinguish it from an ideal box leaking only its own output, and its exit as clean when the box's exit state holds no secret except in a declared result, then prove that in a model with branch misprediction and a bounded return stack buffer, an SCT export is contained if it ends with a fence and keeps call depth within the buffer, and that containment preserves SCT across the boundary for any calling context. They add a corresponding exit protocol, fencing, a call-depth bound, and register and stack clearing, to the Jasmin compiler for x86-64 and scalar ARMv8-A, with proofs inside the compiler's correctness proof and a checker extracted from Rocq, showing each measure is independently necessary via mechanized leaking counterexamples. The protocol costs about 4 to 9 nanoseconds per call on an AMD Zen 4 and 14 to 15 nanoseconds on an Apple M4, and the authors additionally find that 21 of 24 x86-64 exports of the libjade library leave the x87 unit in MMX mode against the ABI, which their compiler repairs when clearing is enabled.
