---
title: "TEA: Trusted Evaluation through Attestation for Verifiable Distributed Speech Model Benchmarking"
date: 2026-12-25 08:05:00 +0200
categories: [Hardware Security]
tags: [trusted-execution-environment, remote-attestation, verifiable-computation]
link: https://arxiv.org/abs/2612.37299
byline: "Jing Peng et al. (arXiv:2612.37299, Dec 22 2026)"
description: "TEA uses trusted execution environments to bind benchmark configuration, raw outputs and score to an attested run, at 17.68% runtime overhead on a Whisper tiny.en prototype."
---

Distributed speech model benchmarking scales more easily than centralised runs but gives no verifiable evidence that the prescribed procedure was followed. TEA, Trusted Evaluation through Attestation, uses trusted execution environments instead of full-pipeline cryptographic proving. It binds the benchmark configuration, raw outputs and score to an attested run that covers both model inference and result evaluation. A Whisper tiny.en prototype detects unauthorised changes with a 17.68% runtime overhead and unchanged word error rate. Further experiments on Whisper small and Qwen3-ASR-0.6B examine cross-model sensitivity.
