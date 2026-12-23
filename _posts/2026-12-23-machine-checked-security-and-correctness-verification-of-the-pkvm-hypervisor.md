---
title: "Machine-Checked Security and Correctness Verification of the pKVM Hypervisor"
date: 2026-12-23 08:11:00 +0200
categories: [Hardware Security]
tags: [formal-verification, confidential-computing, trusted-execution-environment, llm-agents]
link: https://arxiv.org/abs/2612.35739
byline: "Xuheng Li, Elaine Li, and Jason Nieh (arXiv:2612.35739, Dec 21 2026)"
description: "The first machine-checked verification of the pKVM hypervisor proves confidentiality and integrity of protected VM state against a malicious host and finds over forty bugs."
---

pKVM protects security-critical workloads from a compromised host in Android, and its lowvisor on millions of devices has so far been assured only by code review and testing. The authors prove confidentiality and integrity of protected VM CPU and memory state, and conditional virtualization equivalence, a reformulation of Popek-Goldberg that establishes lowvisor correctness without verifying the rest of KVM. New techniques include ownership-conditional rely-guarantee reasoning, a concurrent ideal/real paradigm, a virtualization-aware Arm machine model including SMMU-mediated DMA, relaxed-memory verification conditions, lens projections and a multi-agent proof harness. The unmodified C code is translated into Rocq specifications, AI agents generate hundreds of thousands of lines of proofs, and Rocq checks them independently, so no trust in the AI is needed. The verification uncovers over forty bugs, including security vulnerabilities, some exploitable through Iago attacks.
