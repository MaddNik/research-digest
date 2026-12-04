---
title: "Post-Quantum Cryptography in Data Centres: Fat-tree and Jellyfish Case Studies"
date: 2026-12-04 08:14:00 +0200
categories: [PQC]
tags: [ml-kem, ml-dsa, network-simulation, data-center-networking]
link: https://arxiv.org/abs/2611.41023
byline: "Ignazio Pedone and Stefano Pirandola (arXiv:2611.41023, Nov 30 2026)"
description: "Network-scale benchmarks of post-quantum TLS 1.3 handshake traffic on fat-tree and Jellyfish data center topologies show that demanding PQC profiles reduce coverage and routing efficiency as connection load grows."
---

Migrating security protocols to post-quantum cryptography can raise the processing and network resources needed for secure connection establishment, but per-operation or per-endpoint benchmarks do not show how these costs behave when many connections share processing and link capacity. The authors benchmark post-quantum TLS 1.3 handshake traffic, using NIST-standardized ML-KEM and ML-DSA plus Classic McEliece as a modelled stress case for large public keys, on hierarchical fat-tree and random regular Jellyfish data center network topologies under independent shortest-path and coordinated fractional routing as connection count increases. They find that more demanding cryptographic profiles achieve lower demand coverage and routing efficiency as load rises, with substantial unserved demand even when average link utilization stays low. Coordinated routing produces larger and more sustained coverage gains on the Jellyfish topology than on the fat-tree, suggesting that Jellyfish combined with fractional routing can help mitigate the network impact of heavier post-quantum cryptographic profiles. The study argues for accounting for cryptographic processing and communication costs alongside capacity and placement when designing routing and bandwidth allocation for post-quantum deployments.
