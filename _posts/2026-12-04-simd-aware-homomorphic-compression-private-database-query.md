---
title: "SIMD-Aware Homomorphic Compression and Application to Private Database Query"
date: 2026-12-04 08:16:00 +0200
categories: [FHE]
tags: [private-database-query, homomorphic-compression, simd, newtons-identity]
link: https://eprint.iacr.org/2026/3131
byline: "Jung Hee Cheon, Keewoo Lee, Jai Hyun Park, and Yongdong Yeo (IACR ePrint 2026/3131, Nov 30 2026, ACM ASIACCS 2027)"
description: "A new homomorphic compression scheme based on Newton's identity turns private database query compression into single-depth SIMD matrix-vector multiplications, cutting overhead compared to prior approaches."
---

In a private database query protocol, a server holds a database and users submit queries without revealing their interests, and while homomorphic encryption gives a generic solution, the naive approach leads to communication proportional to database size. A key step, homomorphic compression, turns encrypted sparse vectors with unknown non-zero indices into dense form, but prior compression schemes carry substantial computational overhead. The authors propose a new homomorphic compression scheme based on Newton's identity whose compression procedure can fully exploit the SIMD parallelism of modern homomorphic encryption schemes. Applied to private database query, the compression reduces to homomorphic matrix-vector multiplications with only a single multiplicative depth, and the authors experimentally demonstrate significantly improved performance over prior approaches.
