---
title: "Efficient and Compact Full-Domain Functional Bootstrapping via Subring Folding"
date: 2027-01-01 08:31:00 +0200
categories: [FHE]
tags: [tfhe, bootstrapping, blind-rotation, programmable-bootstrapping]
link: https://eprint.iacr.org/2026/3672
byline: "Han Xia and Mingsheng Wang (IACR ePrint 2026/3672, Dec 30 2026)"
description: "A new full-domain functional bootstrapping using subring folding gives 1.4 to 1.6 times speedup and 1.5 to 2.1 times smaller blind rotation keys than the state of the art at 4 to 6 bits of precision."
pick: "It gives faster and more compact TFHE-style functional bootstrapping with independent blind rotations that the authors say suit FPGA and ASIC acceleration."
---

FHEW and TFHE functional bootstrapping evaluates arbitrary non-linear functions, but over power-of-two cyclotomics early constructions handled either a negacyclic function under full-domain encoding or an arbitrary function under half-domain encoding. Xia et al. (TCC 2024) removed this limit by evaluating an equality test function, but their framework carries substantial noise overhead. This paper refines that framework with a new homomorphic equality test and changes to Blind Rotation that use the algebra of power-of-two cyclotomics and their subrings. The result has one of the most compact blind rotation key sizes because noise grows less. It parallelises well, since all blind rotations involved are independent, and it can evaluate an unbounded number of functions on the same input ciphertext at little extra cost. A multi-threaded CPU proof of concept with IND-CPA-D-secure parameters reaches a 1.4 to 1.6 times speedup and a 1.5 to 2.1 times smaller blind rotation key for 4 to 6 bits of plaintext precision. The authors point to GPUs, FPGAs and ASICs as further targets, but only CPU results are reported.
