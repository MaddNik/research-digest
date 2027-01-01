---
title: "LEAK^{3}: On Structural Leakages in Private Circuit-III Trojan-Resilient Reverse Firewall"
date: 2027-01-01 08:21:00 +0200
categories: [Hardware Security]
tags: [hardware-trojan, covert-channel, supply-chain, power-analysis]
link: https://eprint.iacr.org/2026/3609
byline: "Chandan Kumar et al. (IACR ePrint 2026/3609, Dec 24 2026)"
description: "Adversarial mini-circuits in Private Circuits III can open a covert physical channel that leaks secrets while outputs stay correct, and two countermeasures restore security when at most two roles of a sub-circuit are corrupted."
---

Private Circuits III turns arbitrary circuits into Trojan-resilient ones by spreading computation across untrusted mini-circuits coordinated by a trusted master that applies majority voting, and TERRA builds a Trojan-resilient reverse firewall on it that considers only transcript leakage. The paper shows PC-III leaks structurally under a stronger adversary. Adversarially fabricated mini-circuits can bias intermediate computations into a covert channel, jointly reconstruct secret internal state, keep outputs correct and evade the master. No coordination during fabrication is needed, because a lightweight runtime handshake lets them identify each other and activate the channel. They then encode the secret into power and electromagnetic emissions through redundant computation over TrustZone's shared physical rails, so an external observer recovers it without the protocol transcript. This exposes a gap in TERRA's guarantee, and the authors show a concrete attack on TERRA that applies to circuits compiled with PC-III. Master-side aggregation and master-verified authenticated shares together restore security when at most two roles of a sub-circuit are corrupted and detect a fully corrupted sub-circuit, at moderate master overhead.
