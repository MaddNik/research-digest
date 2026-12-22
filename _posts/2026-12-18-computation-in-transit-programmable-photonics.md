---
title: "Computation-In-Transit with Programmable Integrated Photonics"
date: 2026-12-18 08:02:00 +0200
categories: [Photonics]
tags: [silicon-photonics, in-network-computing, optical-interconnect, mach-zehnder-interferometer]
link: https://arxiv.org/abs/2612.20444
byline: "Arjun Devraj, Bill Owens, Michal Lipson, and Rachee Singh (arXiv:2612.20444, Dec 13 2026)"
description: "A programmable silicon photonic mesh is shown to perform arithmetic while routing light, averaging optical signals in transit for negligible extra electrical energy."
pick: "Arithmetic done inside the optical link itself, on a programmable silicon photonic mesh and at almost no extra electrical energy."
---

Today's computing systems implement communication and computation on separate hardware, so computing on data in transit requires converting optical signals to electrical form and back, a conversion that costs 20 to 30 picojoules per bit at every network switch, far more than the arithmetic itself. This paper shows that a programmable silicon photonic mesh can perform arithmetic while routing light at negligible additional electrical energy, using the balanced Mach-Zehnder interferometer, which outputs the mean intensity of two incoherent inputs, to average N independent optical inputs in log base 2 of N stages. On a commercial photonic mesh the authors demonstrate four-input averaging with no symbol errors, and applying this computation-in-transit approach to gradient averaging during distributed training of a large language model achieves training loss within 0.65 percent of a digital baseline using fixed-point quantization. An analytical model quantifies the scaling limits of the approach, establishing programmable photonics as a substrate for in-network computation.
