---
title: "High Throughput Meets Low Latency: CKKS Functional Bootstrapping on GPUs"
date: 2026-11-27 08:19:00 +0200
categories: [FHE]
tags: [ckks, functional-bootstrapping, gpu-acceleration, fideslib]
link: https://eprint.iacr.org/2026/2989
byline: "Carlos Agullo-Domingo et al. (IACR ePrint 2026/2989, Nov 22 2026)"
description: "An optimized GPU implementation of CKKS functional bootstrapping closes the latency gap with CGGI and DM schemes while keeping CKKS's throughput advantage, reaching the first reported CKKS bootstrapping latency below 5 milliseconds for 16,384 slots."
---

Functional, or programmable, bootstrapping extends FHE's bootstrapping operation to evaluate an arbitrary function while refreshing a ciphertext, a capability that was unique to scalar CGGI and DM cryptosystems until it was recently added to vectorized schemes such as CKKS. Prior work showed CKKS functional bootstrapping has a throughput advantage of two to three orders of magnitude over CGGI and DM but still loses by two to three orders of magnitude in latency on CPU. The authors present an optimized GPU implementation that closes this latency gap, supporting both discrete-CKKS bootstrapping over small integers and continuous-CKKS bootstrapping over real numbers. On a consumer-grade RTX 4090, their implementation evaluates discrete-CKKS functional bootstrapping over 64 encrypted Boolean values in 2.30 milliseconds and over 16,384 encrypted Boolean values in 5.24 milliseconds, comparable to the 2.16 milliseconds CGGI needs for just one bit. On an RTX PRO 6000, their continuous-CKKS functional bootstrapping is 3.5 to 7.4 times faster than the best prior GPU implementation while handling four to eight times as many values, and its bootstrapping of the identity function reaches 4.82 milliseconds for 16,384 slots, which the authors report as the first CKKS bootstrapping latency reported below 5 milliseconds at this slot count.
