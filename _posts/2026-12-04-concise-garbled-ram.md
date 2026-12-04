---
title: "Concise Garbled RAM"
date: 2026-12-04 08:22:00 +0200
categories: [Cryptography]
tags: [garbled-ram, secure-computation, one-way-functions, garbled-circuits]
link: https://eprint.iacr.org/2026/3133
byline: "Vipul Goyal, Sagnik Saha, and Yibin Yang (IACR ePrint 2026/3133, Nov 30 2026)"
description: "A new garbled RAM construction from one-way functions removes the multiplicative security-parameter overhead on private memory that every prior construction incurred, even for computations that touch only a small fraction of memory."
---

Garbled circuits enable constant-round secure computation for fixed circuits, but private computations that read and update large state at data-dependent locations need Garbled RAM (GRAM), and despite a long line of work, existing GRAM constructions incur a multiplicative security-parameter overhead on the private memory even when a computation accesses only a small fraction of it, such as in binary search. The authors remove this overhead, constructing, from one-way functions alone, a new GRAM with communication 2M plus O(T times lambda) tilde, where M is the size of the private memory, T is the number of program timesteps, and lambda is the security parameter, so the large memory incurs only constant-factor communication overhead while the security-parameter-dependent overhead is confined to the computation. The construction transmits the initial memory once in masked form rather than encrypting each bit individually, and to access this masked memory the authors introduce garbled interactive tables, a technique they believe is of independent interest, supporting Q queries to the same masked table of N words of w bits each with total communication Nw plus lambda times poly(Q, log N, w). These tables are built from a bounded-query garbled pseudorandom function, a garbled gadget that can evaluate the same secret pseudorandom function repeatedly at adaptively chosen points without leaking information to the evaluator, using only black-box access to the underlying cryptographic primitives.
