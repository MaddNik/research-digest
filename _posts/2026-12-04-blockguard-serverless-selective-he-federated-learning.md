---
title: "BlockGuard: Serverless Selective Homomorphic Encryption for Federated Learning"
date: 2026-12-04 08:20:00 +0200
categories: [FHE]
tags: [federated-learning, selective-encryption, serverless, privacy]
link: https://arxiv.org/abs/2612.00377
byline: "Amine Barrak (arXiv:2612.00377, Nov 30 2026)"
description: "BlockGuard splits federated learning model updates into blocks and shards so selectively encrypted weights fit within serverless function memory, aggregating 1.9 to 2.1 times faster and at 7 times lower cost than full encryption."
---

Federated learning clients share model updates that can leak training data, and while homomorphic encryption lets a server sum updates while they stay encrypted, ciphertexts are many times larger than the underlying weights, so a fully encrypted model can exceed a serverless function's memory. Selective homomorphic encryption schemes such as MaskCrypt encrypt only the most sensitive weights, but these are scattered throughout the model and prior work aggregates them on one server. BlockGuard divides the model into blocks of layers, encrypting blocks with many sensitive weights whole while other blocks encrypt only their sensitive weights, and cuts every block into shards small enough for one serverless function, letting functions aggregate all shards in parallel. On AWS Lambda with 3 gigabyte functions, encrypted ResNet-18 and ResNet-34 updates do not fit in one function while BlockGuard's shards stay below 1.4 gigabytes, and BlockGuard aggregates 1.9 to 2.1 times faster than MaskCrypt in one function, costs 7 times less than full homomorphic encryption, and matches plaintext accuracy, though the author notes that an attacker using only the unencrypted weights can still reconstruct training images, a limitation of partial encryption in general.
