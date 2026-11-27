---
title: "Adams Bridge is Falling Down: A New Chosen Ciphertext Side-Channel Attack on the PQC Accelerator"
date: 2026-11-27 08:29:00 +0200
categories: [Hardware Security]
tags: [side-channel-attack, ml-kem, hardware-accelerator, chosen-ciphertext-attack]
link: https://eprint.iacr.org/2026/3027
byline: "Ruize Wang et al. (IACR ePrint 2026/3027, Nov 24 2026)"
description: "A new non-profiled chosen ciphertext side-channel attack recovers the full ML-KEM-1024 secret key from the Adams Bridge PQC hardware accelerator used in the Caliptra 2.1 silicon root of trust, despite all countermeasures being enabled."
---

Adams Bridge is an industry-oriented hardware accelerator implementing both ML-KEM and ML-DSA in a unified architecture, used as the post-quantum engine of Caliptra 2.1, a silicon root of trust meant for integration into data center chips from multiple vendors, which makes its security important given this broad reach. The authors reveal new vulnerabilities in Adams Bridge's centered binomial sampling and in its ciphertext compression and comparison operations, and they demonstrate what they describe as the first practical key recovery attack on the released Adams Bridge v2.0.3 hardware implementation of ML-KEM with all countermeasures enabled. Their new non-profiled chosen ciphertext attack method achieves full secret key recovery for ML-KEM-1024 using 18,580 traces in 49.5 minutes, reducing the number of traces needed by at least 29.2 percent compared with their own profiled attack variant. The authors argue their findings highlight a gap between the countermeasures recommended by the research community and those actually adopted in industrial PQC hardware designs, which becomes more urgent to close as PQC deployment accelerates.
