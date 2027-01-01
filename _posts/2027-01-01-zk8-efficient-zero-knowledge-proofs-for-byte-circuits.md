---
title: "zk8: Efficient zero-knowledge proofs for byte circuits"
date: 2027-01-01 08:27:00 +0200
categories: [Cryptography]
tags: [zero-knowledge, verifiable-computation, implementation]
link: https://eprint.iacr.org/2026/3620
byline: "Zile Huang, Zachary DeStefano, and Michael Walfish (IACR ePrint 2026/3620, Dec 24 2026)"
description: "zk8 is a sum-check-based zero-knowledge protocol for byte circuits that reports orders of magnitude higher throughput than natural baselines."
---

Succinct proofs can in principle show that any agreed computation was executed faithfully, but the computations practical to prove are limited, so protocols are often designed for one class. The authors target byte circuits, a new abstraction that generalises Boolean circuits by letting gates be arbitrary functions of bytes. It naturally covers bitwise operations, 8-bit floating point, machine integer arithmetic, AES and regular expression matching. They describe the design, implementation and evaluation of zk8, a zero-knowledge proof protocol for byte circuits that builds on earlier sum-check-based protocols and adds several new techniques. Experiments indicate orders of magnitude higher throughput than natural baselines. The abstract gives no concrete figures or baseline names.
