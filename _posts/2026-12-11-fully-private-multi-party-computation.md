---
title: "Fully-Private Multi-Party Computation"
date: 2026-12-11 08:25:00 +0200
categories: [Cryptography]
tags: [secure-multiparty-computation, function-privacy, private-set-intersection]
link: https://arxiv.org/abs/2612.12626
byline: "Yvo Desmedt and Arash Shaghaghi (arXiv:2612.12626, Dec 8 2026)"
description: "The paper argues that standard MPC's silence on how parties agree which function to compute is itself a security gap in adversarial settings, and proposes Fully-Private MPC to hide the function family, its ranking, and the selection process."
---

Secure multiparty computation (MPC) lets parties who do not trust each other compute a function of their private inputs so that each learns the output and nothing else, but MPC is silent on how the parties agreed on which function to compute, an agreement that is cheap in the cooperative deployments where MPC runs today. The authors argue that in adversarial settings, where the choice of function is itself sensitive, this step belongs inside the security model, because in real interactions each party carries a family of functions it would be willing to compute, ranked by preferences relative to who the counterparty is, and this family and ranking must be hidden from that same counterparty. They contend that Private Set Intersection is the wrong shape of primitive for this task and propose Fully-Private MPC (FPMPC), in which the function families, their rankings, and the selection of the function are part of the security model, such that the protocol transcript adds no information about the selected function beyond what the delivered output already implies, and an unwilling party can refuse without deviating from the protocol. The paper explains how FPMPC can be obtained from current MPC techniques, motivates it with a calendar-scheduling example and sketches of applications such as coordinated vulnerability disclosure and threat-intelligence sharing, and lists open problems, presenting the cryptographic mechanics as secondary to the reframing itself.
