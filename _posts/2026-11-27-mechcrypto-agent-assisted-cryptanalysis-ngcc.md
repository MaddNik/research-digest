---
title: "MechCrypto: Agent-Assisted Cryptanalysis of the First-Round NGCC Candidates"
date: 2026-11-27 08:26:00 +0200
categories: [Cryptography]
tags: [llm-agents, cryptanalysis, cryptographic-competitions, automated-verification]
link: https://eprint.iacr.org/2026/3050
byline: "Zhengyang Wang et al. (IACR ePrint 2026/3050, Nov 25 2026)"
description: "A cryptanalytic research agent built on a graph-structured framework evaluates all 119 first-round candidates of the Next-generation Commercial Cryptographic Algorithms program, surfacing dozens of findings with no matching public report."
---

Evaluating large batches of cryptographic submissions requires sustained scrutiny across mathematical design, security proofs, concrete parameters, and implementation code, and while large language model agents have started finding genuine flaws in public competitions, general-purpose coding agents remain brittle at cryptanalysis because they miss implicit security notions, drift outside the intended scope, and lose consistency across coupled proofs and code. The authors present MechCrypto, a cryptanalytic research agent built on a persistent graph-structured framework that combines explicit task contracts, typed cross-artifact provenance, adaptively loaded cryptographic knowledge packs, and an independent verification gate checking both evidential soundness and contract coverage before releasing reproducible artifacts. They evaluate MechCrypto blind on all 119 first-round candidates of the Next-generation Commercial Cryptographic Algorithms program, covering 34 digital signatures, 41 key encapsulation mechanisms, 9 key exchange protocols, and 35 hash functions, without access to existing attack reports. The campaign, run with DeepSeek V4.1 Flash-1017, produces 115 comparable principal results including 23 critical findings, achieves higher candidate-level severity than the public tracker on five submissions, and identifies 57 principal findings whose underlying mechanisms have no matching public entry, including an explicit zero-search collision in the MEGASCON candidate's AVX-512 S-box that the authors say raises its public rating from High to Critical.
