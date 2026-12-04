---
title: "HElix: Low-Overhead Homomorphic Genome Search with MinHash and Bloom Filters"
date: 2026-12-04 08:17:00 +0200
categories: [FHE]
tags: [genomic-privacy, minhash, bloom-filters, tfhe]
link: https://eprint.iacr.org/2026/3114
byline: "Rostin Shokri, Charles Gouert, and Nektarios Georgios Tsoutsos (IACR ePrint 2026/3114, Nov 29 2026)"
description: "HElix answers private genomic similarity queries up to 1,400 times faster and with thousands of times smaller uploads than prior systems by combining 1-bit MinHash signatures under additive homomorphic encryption with TFHE-based blocked Bloom filters."
---

HElix is a framework for private genomic queries under homomorphic encryption, letting a client compare its DNA sample against a remote repository without either party revealing its data. For sequence similarity, the client sends a 1-bit MinHash signature under additively homomorphic encryption and each similarity score is a single polynomial product against a database signature, while k-mer membership is evaluated with polynomial-aligned blocked Bloom filters under TFHE. The authors show longer 1-bit signatures are more accurate than wider fingerprints at equal encrypted size, and both protocols protect their responses against semi-honest parties. On 400 held-out iDASH 2021 genomes, HElix matches the 100 percent classification accuracy of the prior SIG-DB system while achieving up to 1,400 times faster server evaluation and 4,091 times smaller uploads, answering one query in 3.06 milliseconds and uploading 8.6 to 27.3 times less data per genome than a batched CKKS protocol. For membership queries over large stored sets, HElix uploads about 510 times less data than a prior released unbalanced private set intersection implementation while answering 1.5 to 1.6 times faster.
