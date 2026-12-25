---
title: "Omelette: Hash-Based Aggregate Signatures without Polynomial Commitments"
date: 2026-12-25 08:30:00 +0200
categories: [PQC]
tags: [hash-based-signatures, signature-compression, post-quantum-signatures]
link: https://eprint.iacr.org/2026/3581
byline: "Sunghyeon Jo (IACR ePrint 2026/3581, Dec 23 2026)"
description: "Omelette aggregates stateful hash-based signatures without polynomial commitments, shrinking 32,768 signatures from 185.63 MB to 7.57 MB."
---

Hash-based signatures are a conservative post-quantum choice but are large and lack algebraic structure, so aggregation means proving many hash checks with a succinct argument. Existing aggregators use general proof systems built on polynomial commitments and low-degree tests. Omelette uses a batch argument for relations with computationally unique witnesses: after one circuit check, the verifier folds a linear sketch of the witness table with a scalar claim and checks a random sample of rows. In the classical random-oracle model, the extractor recovers the exact witness table or finds two witnesses for one local input, which gives a property the authors call history binding. In a C++20 implementation for 32,768 messages, the payload falls from 185.63 MB to 7.57 MB. On 16 cores, verifying the aggregate takes 4.15 s against 0.56 s for the individual signatures.
