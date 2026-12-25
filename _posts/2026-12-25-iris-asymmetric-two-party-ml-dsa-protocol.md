---
title: "Iris: Asymmetric Two-Party ML-DSA Protocol"
date: 2026-12-25 08:32:00 +0200
categories: [PQC]
tags: [ml-dsa, threshold-signatures, secure-two-party-computation]
link: https://eprint.iacr.org/2026/3589
byline: "Li Yao et al. (IACR ePrint 2026/3589, Dec 23 2026)"
description: "Iris is a maliciously secure asymmetric two-party ML-DSA protocol that signs ML-DSA-44 with 12.76 KB of communication and 85.92 ms on average."
---

Threshold ML-DSA protocols so far target symmetric settings, while real deployments often pair a resource-limited client with a powerful server. Iris shifts work to the server in three steps: asymmetric hyperspherical sampling raises the client's local rejection acceptance rate, a Merkle-committed server-side candidate pool compensates for the lower server acceptance rate, and a risk-aware selector picks the candidate with the lowest estimated failure risk. The protocol is provably secure against malicious adversaries. Against Mithril, it improves communication by 4.34 to 6.30 times and client computation by 6.02 to 8.31 times. Throughput rises by 3.93 to 5.19 times on LAN and 1.46 to 2.67 times on WAN, at the cost of extra server computation.
