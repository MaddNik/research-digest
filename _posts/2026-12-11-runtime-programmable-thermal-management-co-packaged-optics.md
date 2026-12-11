---
title: "Runtime Programmable Thermal Management for Co-Packaged Optics Using DVFS"
date: 2026-12-11 08:02:00 +0200
categories: [Photonics]
tags: [co-packaged-optics, optical-interconnects, thermal-management, silicon-photonics]
link: https://arxiv.org/abs/2612.13368
byline: "Dewan Saiham, Tasnuva Farheen, and Sazadur Rahman (arXiv:2612.13368, Dec 8 2026)"
description: "An electro-photonic co-simulation framework paired with dynamic voltage and frequency scaling adaptively manages runtime thermal drift in co-packaged optics, improving bit error rate by multiple orders of magnitude over static thermal design."
---

Co-packaged optics place photonic interconnects very close to high-performance electronic circuits to gain bandwidth, energy efficiency, and scalability, but the resulting proximity creates severe thermal challenges because electronic power dissipation shifts with workload and causes dynamic hotspots. These temperature fluctuations shift the resonance behavior of micro-ring resonators and other optical devices, degrading signal integrity and raising bit error rate (BER). The authors show that existing thermal management approaches, which assume static power dissipation, cannot capture or mitigate this runtime thermal drift. They present an operating condition-aware electro-photonic co-simulation framework that jointly models runtime activity, power dissipation, thermal behavior, and photonic performance, and pair it with a dynamic voltage and frequency scaling (DVFS) control mechanism that adapts to real-time switching activity. Evaluated on AES, Raven SoC, and NVDLA designs, increasing workload is shown to raise temperature and degrade BER, while the proposed DVFS control reduces temperature and improves BER by up to about 21 orders of magnitude.
