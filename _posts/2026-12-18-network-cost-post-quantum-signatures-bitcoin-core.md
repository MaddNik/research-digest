---
title: "Measuring the Network Cost of Post-Quantum Signatures in Bitcoin Core"
date: 2026-12-18 08:09:00 +0200
categories: [PQC]
tags: [lattice-signatures, hawk, bitcoin, network-measurement]
link: https://arxiv.org/abs/2612.28210
byline: "Vincent Cautaerts, Kevin Bogner, Varesh Mishra, Tom Van Cutsem, and Bart Preneel (arXiv:2612.28210, Dec 17 2026)"
description: "Integrating the lattice-based HAWK-512 signature into Bitcoin Core and testing it on a 1000-node network shows block capacity falls from 11.9 to 3.3 transactions per second compared to ECDSA."
---

Post-quantum public keys and signatures are many times larger than ECDSA's, but their effect on Bitcoin's network had not previously been measured with Bitcoin Core on a geographically distributed testbed. The authors integrate HAWK-512, a lattice-based signature scheme, into Bitcoin Core as a new witness output type and compare it with ECDSA on a private 1,000-node network deployed across 26 AWS regions over a 30-block test run per scheme. Full HAWK-512 blocks hold 0.275 times as many transactions as full ECDSA blocks and are 2.10 times as large, which the paper finds lowers capacity at the ten-minute block target from 11.9 to 3.3 transactions per second, while per-transaction connection time was similar between the two schemes. Block capacity was the largest cost measured in this testbed, and the authors note that HAWK was withdrawn from NIST's standardization process in July 2026 after a key-recovery attack, so they report the result as a measured case study rather than a deployment recommendation.
