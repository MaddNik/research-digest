---
title: "Message-Private Homomorphic Lattice Encoding: Restricted Multiplication and Beyond"
date: 2026-12-25 08:29:00 +0200
categories: [FHE]
tags: [lwe, lattice-cryptography, foundations]
link: https://eprint.iacr.org/2026/3578
byline: "Liqiang Liu and Tianren Liu (IACR ePrint 2026/3578, Dec 23 2026)"
description: "Message-private homomorphic lattice encodings hide the input while keeping the BGGHNSVV structure, adding one label bit and one matrix per input bit."
---

The BGGHNSVV homomorphic lattice encoding lets one derive a function's public key before the input is chosen, but evaluating labels needs the input in the clear. Encrypting the input with FHE first requires a label for every ciphertext bit and runs the whole FHE circuit on labels. The authors define message-private encodings, where a label for F of x is derived without learning x, and the output public key depends only on F and the input public key. Under LWE they build an efficient encoding for restricted multiplication straight-line programs, where each multiplication involves an original input bit. Under an added circular security assumption it extends to all polynomial-size Boolean circuits. The overhead per input bit over BGGHNSVV is one label bit and one extra public-key matrix.
