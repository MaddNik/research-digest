---
title: "QUISA: A Compact, Flexible and Unified Instruction-Set Coprocessor for QR-UOV Signature"
date: 2026-11-27 08:13:00 +0200
categories: [PQC]
tags: [qr-uov, multivariate-cryptography, fpga, hardware-implementation]
link: https://arxiv.org/abs/2611.28687
byline: "Malik Imran et al. (arXiv:2611.28687, Nov 21 2026)"
description: "The first hardware implementation of the QR-UOV multivariate signature scheme is a unified FPGA coprocessor that supports key generation, signing, and verification across all three NIST security levels."
---

QR-UOV is a Quotient Ring Unbalanced Oil and Vinegar multivariate quadratic signature scheme that has advanced to round 3 of NIST's post-quantum additional signatures call, but until now it had only been evaluated on software platforms and never on hardware such as FPGAs. The authors present QUISA, which they describe as the first complete QR-UOV hardware implementation, built as a flexible and unified coprocessor that supports instruction-driven execution for key generation, signing, and verification across NIST security levels I, III, and V. The architecture parallelizes key QR-UOV module operations such as the pseudorandom byte generator, hashing, and rejection sampling, and uses a modular arithmetic unit with finite-field reduction based on shift-add folding to minimize hardware resources, along with a linear system solver based on LU decomposition with partial pivoting over the prime field with q equals 127. Evaluated on an Artix-7 FPGA at 80 MHz, QUISA uses 11,144 slices and 35,248 lookup tables after place and route, and at the highest security level it completes key generation, signing, and verification in 30.4 million, 3.8 million, and 2.8 million clock cycles respectively.
