---
title: "ZK-HMC: Certifying Sequential Circuit Safety in Zero Knowledge"
date: 2026-12-18 08:30:00 +0200
categories: [Cryptography]
tags: [zero-knowledge-proofs, hardware-verification, model-checking, vole]
link: https://arxiv.org/abs/2612.24596
byline: "Sirui Shen, Emily Yu, and Chenglu Jin (arXiv:2612.24596, Dec 15 2026)"
description: "ZK-HMC extends zero-knowledge hardware verification from combinational equivalence checking to unbounded sequential model checking, scaling to circuits with up to 43,270 AND gates without revealing proprietary transition logic."
---

Sequential model checking provides unbounded safety guarantees for stateful hardware, but existing privacy-preserving hardware verification frameworks had not supported such guarantees for gate-level designs. ZK-HMC is a privacy-preserving framework for certifying the unbounded safety of sequential circuits without revealing their proprietary transition logic, extending zero-knowledge hardware verification from combinational equivalence checking to sequential model checking by verifying public invariants against a committed private transition relation through three UNSAT obligations covering initialization, inductiveness, and safety. To build a complete framework the authors address binding witness circuits to the committed design, providing additional functional assurance, and reducing the cost of zero-knowledge refutation checking, introducing a hierarchical zero-knowledge read-only memory (ZK-ROM) that binds refutations over reduced witness circuits to the full committed design and a zero-knowledge satisfiability-checking protocol called ZK-Sim that supports simulation under multiple verifier-selected inputs. The authors also optimize the VOLE-based zero-knowledge refutation proof by reducing private ZK-ROM reads from three to two per resolution step, and they implement and evaluate ZK-HMC on selected HWMCC'25 benchmarks, demonstrating feasibility on sequential hardware designs with up to 43,270 AND gates.
