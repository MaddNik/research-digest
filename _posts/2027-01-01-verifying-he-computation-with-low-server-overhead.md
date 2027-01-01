---
title: "Verifying HE Computation with Low Server Overhead"
date: 2027-01-01 08:28:00 +0200
categories: [FHE]
tags: [ckks, verifiable-computation, bootstrapping]
link: https://eprint.iacr.org/2026/3628
byline: "Jung Hee Cheon and Kyungah Cho (IACR ePrint 2026/3628, Dec 25 2026)"
description: "A proof-free check of CKKS evaluation adds at most 48 percent to server time at N of 2 to the 16, with client verification in at most 369 ms."
---

A client that outsources computation on CKKS-encrypted data cannot tell whether the server computed it correctly, and existing schemes have the server prove the evaluation, which takes several times longer than the evaluation itself. This protocol checks each evaluation step against the operation it should perform on the messages, without a proof system. The client tracks additions, multiplications and automorphisms exactly at a few hundred random NTT coordinates. For rescaling, bootstrapping and some key switches, the server commits to the outputs, and the client decrypts random combinations of their errors with the secret key and checks that they are small. The protocol depends only on a bound on these errors, not on the algorithm the library uses, and an accepted step added at most about 2 to the 9.5 to 2 to the 14.7 times its honest error. Implemented with Lattigo at N of 2 to the 16, the server spends at most 48 percent more time than unverified evaluation, and the client receives 40 to 289 MB and verifies in at most 369 ms. Tests cover polynomial evaluation, a matrix-vector product and synthetic rotation-heavy layers.
