---
title: "Benchmarking Hybrid Signatures: Resource Costs, Security Applicability, and Deployment Trade-offs"
date: 2026-12-18 08:13:00 +0200
categories: [PQC]
tags: [hybrid-signatures, benchmarking, deployment-tradeoffs, signature-composition]
link: https://arxiv.org/abs/2612.21855
byline: "Mengqi Feng, Runze Zhao, Fanqi Kong, Zhaoxuan Li, and Ziming Zhao (arXiv:2612.21855, Dec 14 2026)"
description: "A benchmark of 19 hybrid-signature configurations across concatenation, nesting, and fusion finds that strong nesting always costs more CPU time than concatenation while fusion can shorten signatures by 32 bytes."
---

A sufficiently powerful quantum computer would undermine the assumptions behind widely deployed RSA and elliptic-curve signatures, motivating a transition to post-quantum authentication, and hybrid signatures support this transition by combining traditional and post-quantum components in ways that affect both security guarantees and signing and verification cost. This paper benchmarks 19 configurations of concatenation, nesting, and fusion across six component pairings and five message lengths, measuring CPU time and encoded lengths and comparing five deployment cases against the guarantees of the tested constructions. Averaged over the five message lengths, strong nesting had a higher combined CPU cost than concatenation in all six pairings while producing the same encoded key and signature lengths, and fusion shortened signatures by 32 bytes in four pairings with timing that depended on how the components were bound and what input each processed. The case analysis further shows how security requirements change when a deployment authorizes a distinct signed object, shares a component key, or retains a legacy verification path.
