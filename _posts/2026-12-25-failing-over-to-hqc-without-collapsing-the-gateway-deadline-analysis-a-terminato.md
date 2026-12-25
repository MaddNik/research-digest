---
title: "Failing Over to HQC Without Collapsing the Gateway: Deadline Analysis, a Terminator Check and Prepared Secrets"
date: 2026-12-25 08:03:00 +0200
categories: [PQC]
tags: [hqc, migration, implementation]
link: https://arxiv.org/abs/2612.37141
byline: "Mua'ad Alfarajat et al. (arXiv:2612.37141, Dec 22 2026)"
description: "Failing a TLS gateway fleet over from ML-KEM to HQC can cause metastable collapse, and skipping departed-client handshakes or preparing secrets in advance avoids it."
---

Moving a fleet from ML-KEM to the code-based backup HQC can push TLS gateways into metastable failure, because devices abandon attempts that the gateway keeps computing and retries sustain the backlog. The authors measure this on nginx, Apache and bare-metal ARM gateways, model it, and test remedies against predictions that were hashed and recorded beforehand. Inside nginx, 75.7% of a collapsing core's handshake time went to departed clients. Checks that skip those handshakes recovered 2.1 to 5.0 times faster than stock nginx on five hosts. A secret prepared from one earlier HQC handshake cut gateway cost to 0.125 to 0.29 ms per handshake. On a Raspberry Pi gateway, 2,000 prepared devices returned in 5.55 s. The authors note that every prediction depends steeply on measured capacity.
