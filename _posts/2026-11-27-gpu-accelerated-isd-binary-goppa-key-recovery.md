---
title: "Packing Stern into L2: GPU-Accelerated Primal-Shortened ISD for High-Codimension Binary Goppa Key Recovery"
date: 2026-11-27 08:10:00 +0200
categories: [PQC]
tags: [code-based-cryptography, mceliece, information-set-decoding, gpu-cryptanalysis]
link: https://eprint.iacr.org/2026/2993
byline: "Raullen Chai and Xinxin Fan (IACR ePrint 2026/2993, Nov 23 2026)"
description: "A GPU-optimized information-set decoding implementation recovers private keys for several TII McEliece Track-2 Goppa code challenges, including a previously undocumented mt equals 153 instance, using consumer and cloud GPUs."
---

Primal-Shortened Information-Set Decoding with quadratic polar lifting had previously pushed TII McEliece Track-2 key recovery to mt equals 126 using thousands of CPU core-hours, with most runtime spent harvesting specific weight codewords. The authors port this sampling approach to GPUs, packing syndrome bits compactly to fit cooperative tables inside GPU L2 cache and widening the shortening prefix to reduce modeled GPU-hours by 34 to 47 percent compared with a naive port. Across five Track-2 challenges ranging from mt equals 108 to 153, every recovered private key passes both the official checker and an independent verifier. Eight cloud GPUs solve the TII-228 challenge (mt equals 126) in under 19 minutes, about three times faster in wall-clock time than a prior CPU cluster result, and the authors additionally recover keys for three previously undocumented challenges up to mt equals 153. The authors note these results do not demonstrate practical key recovery against actual Classic McEliece parameters, which use much higher mt values.
