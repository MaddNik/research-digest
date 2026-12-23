---
title: "uDDS: Universal Distributed Data Sealing for TEE"
date: 2026-12-23 08:12:00 +0200
categories: [Hardware Security]
tags: [trusted-execution-environment, remote-attestation, confidential-computing, threshold-encryption]
link: https://arxiv.org/abs/2612.36196
byline: "Ivan Tsz Fung Wong, Sam Ng, and Jason Lau (arXiv:2612.36196, Dec 22 2026)"
description: "uDDS gives one sealing interface across heterogeneous TEEs, with blind decryption and a Raft-replicated in-enclave key store, unsealing in 315 ms on a 9-node Nitro deployment."
---

TEE sealing is platform-specific: SGX binds sealed data to individual CPUs, Nitro Enclaves require trusting AWS KMS, and developers write separate logic for each platform. uDDS offers a single sealing interface across heterogeneous TEEs while keeping data confidential even from the sealing service operator. Clients blind their ciphertext before submission, so the service decrypts under its private key without learning the plaintext. A Raft-based consensus layer keeps cryptographic secrets only in TEE memory, giving crash fault tolerance and rollback resistance without persistent storage. It also provides distributed monotonic counters for replay protection and cryptographic audit logs for operator accountability. A 9-node AWS Nitro Enclave deployment over 5 regions unseals in 315 ms with full attestation and audit logging, initializes the cluster in 7.9 s and tolerates complete failure of any 2 regions. The evaluation covers Nitro Enclaves only.
