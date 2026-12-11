---
title: "Ring-Bound Linkable Ring Signatures with Constant Online Cost"
date: 2026-12-11 08:27:00 +0200
categories: [Cryptography]
tags: [ring-signatures, linkability, equivalence-class-signatures]
link: https://eprint.iacr.org/2026/3236
byline: "Yuanshao Liang (IACR ePrint 2026/3236, Dec 7 2026)"
description: "RB-EQ-LRS is a linkable ring signature scheme whose signing and verification costs are independent of ring size, producing 320-byte signatures with median signing times of about 1.4 to 1.5 milliseconds for rings of up to 1,024 members."
---

Linkable ring signatures hide the signer's identity while letting a verifier detect when two signatures were made with the same private key, but reprocessing the full ring for every signature raises online cost when many signatures share one set of members. The author presents RB-EQ-LRS, a linkable ring signature scheme in which the verifier uses structure-preserving signatures on equivalence classes to certify each member key together with the ring identifier; a signer randomizes their member certificate and uses a zero-knowledge proof to bind the certified signing key to a link tag. After policy validation and indexing, signature size and the online signing and verification costs become independent of ring size, and the paper gives security reductions for unforgeability, ring-binding soundness, linkability, and anonymity in a model where the target policy is issued by an honest verifier. A BN254 prototype produces 320-byte signatures for rings of 8 to 1,024 members, with median signing and verification times of 1.43 to 1.46 milliseconds and 4.53 to 4.55 milliseconds across these sizes, and although initial processing of a 1,024-member ring takes a median of 1.63 seconds, the measured medians yield a lower amortized cost than a comparison scheme called KZG-LRS from the fourth use of the same ring onward.
