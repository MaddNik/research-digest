---
title: "CipherScope: Runtime Semantic Observability and Diagnosis for OpenFHE Programs"
date: 2026-12-18 08:18:00 +0200
categories: [FHE]
tags: [openfhe, profiling, ckks, developer-tools]
link: https://arxiv.org/abs/2612.18194
byline: "Kimon Antonios Provatas, Ilias Georgakopoulos-Soares, and Samuel-Karim Elyes Benhamou (arXiv:2612.18194, Dec 11 2026)"
description: "CipherScope reconstructs OpenFHE program execution as a graph of ciphertext versions and provenance to diagnose correctness and efficiency issues, producing speedups of up to 4 times when its suggestions are applied."
---

Applications built using fully homomorphic encryption present challenges for developers trying to understand their execution, since traditional profiling tools identify where execution time is spent but generally miss semantic properties relevant to correctness and efficiency, such as whether rotations operate on the same ciphertext or whether evaluation keys are actually used. CipherScope is a diagnosis and observability system for OpenFHE programs that reconstructs execution as a validated graph of ciphertext versions, state transitions, and provenance information, applying conservative diagnostic rules to this graph to flag potential optimizations and configuration problems, each with recorded supporting evidence. The system also measures its own observation boundary, classifying runs by coverage and including only fully observed runs in evaluation. Across CKKS, BFV, and BGV, the authors verify that instrumentation preserves program output, and on a known-answer benchmark the system detects all seeded positive cases without false triggers on hard negatives; on an independently authored workload corpus, six of eight adjudicated findings were judged actionable, and applying the corresponding changes produced speedups of up to 4 times.
