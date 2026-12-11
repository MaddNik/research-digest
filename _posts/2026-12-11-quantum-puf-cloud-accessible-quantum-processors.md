---
title: "Experimental evaluation of quantum physically unclonable functions on cloud-accessible quantum processors"
date: 2026-12-11 08:35:00 +0200
categories: [Hardware Security]
tags: [physically-unclonable-functions, quantum-authentication, trapped-ion]
link: https://arxiv.org/abs/2612.08831
byline: "Moon-Seok Kim, Yongjin Yeom, and Wonmin Son (arXiv:2612.08831, Dec 5 2026)"
description: "Running a phase-estimation quantum physically unclonable function on real cloud-accessible processors shows the authentication signal survives noise on a trapped-ion device but collapses to chance level on a tested superconducting processor."
---

Quantum physically unclonable functions (QPUFs) promise device authentication grounded in quantum mechanics rather than computational assumptions, but their security analyses typically assume noiseless devices. The authors implement a previously proposed phase-estimation QPUF as a two-stage quantum phase estimation protocol and run it on cloud-accessible trapped-ion and superconducting processors to test whether hardware noise leaves the authentication signal intact. On the trapped-ion processor, which has all-to-all qubit connectivity, the two phase-estimation outcomes stay strongly correlated, clustering at the eigenphases of the secret unitary up to ten precision qubits, with the acceptance rate staying above the analytic lower bound and, for larger registers, far above the chance level of a uniform guess, meaning a genuine response remains distinguishable from guessing even though noise lowers acceptance below its noiseless value. On the tested superconducting processor, however, the acceptance rate equals the guessing level, so the protocol cannot currently be demonstrated there, and error mitigation recovers little of the lost signal. The authors conclude that present hardware can test the completeness of the protocol rather than its unforgeability, that all-to-all connectivity and low two-qubit error appear to be the decisive hardware features, and they separately report the token-memory error the protocol's acceptance can tolerate.
