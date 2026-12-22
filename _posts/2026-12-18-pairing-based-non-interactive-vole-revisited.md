---
title: "Pairing-Based Non-Interactive VOLE, Revisited"
date: 2026-12-18 08:23:00 +0200
categories: [Cryptography]
tags: [vole, pairing-based-crypto, sxdh, oblivious-linear-evaluation]
link: https://eprint.iacr.org/2026/3353
byline: "Liqiang Liu and Tianren Liu (IACR ePrint 2026/3353, Dec 13 2026)"
description: "Three new pairing-based constructions of non-interactive vector oblivious linear evaluation achieve as few as three or four exchanged group elements, inspired by techniques from attribute-based encryption."
---

The paper studies non-interactive vector oblivious linear evaluation (VOLE) with chosen inputs and sublinear communication in the common reference string (CRS) model, where a sender chooses a vector of n elements and a receiver chooses a scalar, and the parties exchange one message each to locally obtain additive shares of the product while keeping their inputs private. Prior work achieved O(n to the 2 thirds times lambda)-bit communication, later improved to polylogarithmic communication under LWE, and more recently to O(square root of n log n) group elements under a new pairing-based assumption with constant communication in a designated-receiver model. Drawing on attribute-based encryption techniques, this paper gives three new pairing-based constructions in the public CRS model: one under SXDH with both communication and CRS size at O(square root of n) group elements, a second under SXDH where the parties exchange just four group elements with a quadratic-size CRS, and a third under an n-DBDHE assumption where the parties exchange three group elements with a linear-size CRS. All three constructions support polynomially many executions with adaptively chosen inputs under a single CRS.
