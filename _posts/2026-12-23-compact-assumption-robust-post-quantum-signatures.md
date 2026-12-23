---
title: "Compact Assumption-Robust Post-Quantum Signatures"
date: 2026-12-23 08:05:00 +0200
categories: [PQC]
tags: [post-quantum-signatures, sqisign, lattice-signatures, signature-compression]
link: https://arxiv.org/abs/2612.32281
byline: "Anis Bkakria (arXiv:2612.32281, Dec 19 2026)"
description: "Quantized-target recovery embeds a 200-byte SQIsign signature inside a lattice signature, giving 557-byte hybrid signatures that are 34.9% smaller than compressed Falcon composed with SQIsign."
---

Combining signatures from different hardness assumptions reduces reliance on any one, but independent composition adds their lengths. Quantized-target recovery embeds auxiliary signature material in a lattice signing target, so the verifier recovers the embedded bytes and the first response polynomial without them being sent, adding no bytes to the lattice format under matching framing. The authors develop a Gaussian preimage sampler with a common public normalization, so signing can be simulated without the trapdoor. Under stated conditions, unforgeability holds if either the lattice problem is hard or the auxiliary scheme is unforgeable, even if the other secret key leaks. With SQIsign, the whole 200-byte signature is recovered, giving 535 and 557 byte signatures with 979-byte public-key pairs and sub-millisecond median lattice signing. The 557-byte profile is 34.9% smaller than compressed Falcon with SQIsign, with signing and verification overheads of 7.8% and 3.9%. The either-assumption guarantee holds in the classical random-oracle model only, and the quantum model gives the lattice guarantee.
