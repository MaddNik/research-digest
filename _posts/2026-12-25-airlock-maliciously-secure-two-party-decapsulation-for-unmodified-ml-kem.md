---
title: "Airlock: Maliciously Secure Two-Party Decapsulation for Unmodified ML-KEM"
date: 2026-12-25 08:23:00 +0200
categories: [PQC]
tags: [ml-kem, garbled-circuits, key-encapsulation, avx-512]
link: https://eprint.iacr.org/2026/3563
byline: "Jipeng Zhang and Jiaheng Zhang (IACR ePrint 2026/3563, Dec 23 2026)"
description: "Airlock is a three-message, maliciously secure two-server decapsulation protocol for unmodified ML-KEM that answers a query in 60 ms at 35 ms round-trip time."
---

Long-lived ML-KEM keys call for dual control, yet the only published protocol for unmodified ML-KEM tolerates passive corruption, needs a trusted dealer and runs hundreds of rounds. Airlock garbles decryption and re-encryption at one server and the comparison and rejection hash at the other, with linear algebra on authenticated shares in between. Each batch runs a fresh instance bound to the public key by a single-bit check, so an abort ends one instance and never endangers the key. The requester gets exactly the FIPS 203 output, including implicit rejection. Simpler designs fall to attacks that recover an ML-KEM-768 key with 3 to 5,890 queries. For ML-KEM-768 it needs 40 MB of preprocessing and 0.75 MB online per query, 64 times faster than the passive protocol, with AVX2, AVX-512 and NEON kernels.
