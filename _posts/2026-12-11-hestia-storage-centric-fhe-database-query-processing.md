---
title: "HESTIA: Storage-Centric Algorithm-Hardware Co-Design for Efficient Query Processing on Homomorphically Encrypted Databases"
date: 2026-12-11 08:19:00 +0200
categories: [FHE]
tags: [encrypted-databases, in-storage-computing, query-processing]
link: https://arxiv.org/abs/2612.16627
byline: "Mayank Kabra et al. (arXiv:2612.16627, Dec 10 2026)"
description: "HESTIA lays out encrypted database columns as small fixed-width digits and fits its accelerator inside an SSD's power budget, outperforming the best prior ASIC by 1.5 times on average while cutting energy by 23.6 times."
---

Homomorphic encryption (HE) lets relational queries run directly on an encrypted database without decryption, but query processing on HE databases faces two limitations: fixing operand width at encryption time forces a tradeoff between cheap equality checks and cheap range comparisons, and HE increases database size by 100 to 1000 times so storage input-output dominates execution time for large encrypted scans. The authors propose HESTIA, a storage-centric algorithm-hardware co-designed system for relational analytics on encrypted databases that lays out each wide column as small fixed-width digits before encryption, replacing one deep homomorphic comparison with several shallow ones and merging equality tests at runtime when a cost model predicts a gain. Because shallow predicates keep ciphertexts and evaluation keys small, HESTIA fits its accelerator inside the power and thermal budget of a NAND-flash-based solid-state drive, streaming ciphertexts directly from flash and holding active evaluation keys in on-chip SRAM. On nine TPC-H and TPC-DS filter-aggregate queries, the software-only implementation outperforms state-of-the-art exact software by 5.9 times on a CPU and 5.8 times on a GPU, and the modeled in-SSD accelerator outperforms the GPU by 152 times and the best-performing prior ASIC by 1.5 times on average while reducing energy consumption by 23.6 times.
