---
title: "Impossibility of PKE from Quantum Random Oracles via a Strong Aaronson-Ambainis Simulation Theorem"
date: 2026-12-04 08:21:00 +0200
categories: [Cryptography]
tags: [quantum-random-oracle-model, public-key-encryption, impossibility-result, query-complexity]
link: https://arxiv.org/abs/2612.06198
byline: "Alper Cakan, Dakshita Khurana, and Kabir Tomer (arXiv:2612.06198, Dec 3 2026)"
description: "A strengthened Aaronson-Ambainis simulation theorem proves that public-key encryption with classical keys cannot exist in the quantum-accessible random oracle model, even allowing imperfect correctness and fully quantum algorithms."
---

The paper proves that public-key encryption with classical keys cannot exist in the quantum-accessible random oracle model, even with imperfect correctness and even if all algorithms make quantum queries and ciphertexts are quantum. Prior barriers to public-key encryption in this model either applied only to restricted settings where certain honest parties make classical queries, or only to schemes with perfect correctness, leaving open whether schemes with small correctness errors could exist; this work rules that possibility out. To do so, the authors establish a stronger version of the Aaronson-Ambainis simulation conjecture, which Turturean proved in 2026 and which implies that a q-query quantum algorithm's acceptance probability can be estimated to within additive error epsilon on all but a delta fraction of inputs by a simulator making poly(q, 1/epsilon, 1/delta) classical queries. The authors improve the simulator's query bound to poly(q, 1/epsilon, log(1/delta)) while keeping the same approximation guarantee, by proving the strong query-weight conjecture of Blanc, Docter, Strassle, and Tan from FOCS 2026, which had already been shown to imply this bound.
