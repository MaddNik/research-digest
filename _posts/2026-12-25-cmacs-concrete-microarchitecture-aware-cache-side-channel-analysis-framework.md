---
title: "CMACS: Concrete Microarchitecture-Aware Cache Side-Channel Analysis Framework"
date: 2026-12-25 08:07:00 +0200
categories: [Hardware Security]
tags: [cache-side-channel, microarchitectural-side-channel, formal-verification]
link: https://arxiv.org/abs/2612.38109
byline: "Dao Xian Ding et al. (arXiv:2612.38109, Dec 23 2026)"
description: "CMACS is an open-source binary analysis framework that couples path exploration with a parameterizable microarchitectural cache model to detect leakage."
pick: "An open-source tool that models cache configuration and replacement policy in binary leakage analysis of OpenSSL code."
---

Static cache side-channel tools use abstract cache models that miss subtle microarchitectural effects, while hardware-in-the-loop techniques are accurate but hard to scale or reconfigure. CMACS explores program execution paths while interfacing with a detailed, parameterizable microarchitectural model of the cache. The authors contribute a method for analysing how cache configuration and replacement policy affect leakage, and present what they describe as the first framework to integrate detailed microarchitectural modelling into binary analysis. They evaluate it on seven OpenSSL cryptographic implementations across 12 microarchitectural configurations. It uncovers leakage patterns that prior methods missed. The tool is released as open source.
