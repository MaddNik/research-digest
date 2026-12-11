---
title: "Verifiable CryptoNets: Proving Neural-Network Inference on Encrypted Data"
date: 2026-12-11 08:20:00 +0200
categories: [FHE]
tags: [ckks, verifiable-computation, zero-knowledge, neural-network-inference]
link: https://arxiv.org/abs/2612.12546
byline: "Ignacio Cascudo et al. (arXiv:2612.12546, Dec 8 2026)"
description: "The first end-to-end verifiable FHE system to scale to the MNIST and CIFAR-10 neural network benchmarks proves a batch of 2048 MNIST predictions in 6.4 seconds and verifies them in 0.4 seconds."
---

Fully homomorphic encryption lets a provider evaluate a machine learning model on a client's encrypted inputs, but it does not by itself guarantee integrity of the output: a client who decrypts a maliciously crafted ciphertext and acts on the result becomes a reaction oracle that can leak information about its data or secret key. Publicly verifiable FHE addresses this by having the provider send a succinct proof that the encrypted prediction was computed correctly, so the client decrypts only ciphertexts that pass verification, but the authors note that existing systems in this class have not scaled to the neural-network benchmarks that FHE alone could already evaluate a decade ago. They present Verifiable CryptoNets, a system built on the CKKS scheme where the provider evaluates a network on the client's encrypted inputs and proves that the encrypted predictions are the correct output of a committed model. At 128-bit security, a batch of 2048 MNIST images is classified with 99 percent accuracy, proven in 6.4 seconds and verified in 0.4 seconds, while a batch of 2048 CIFAR-10 images is classified with 73 percent accuracy, proven in 38 seconds and verified in 1.1 seconds, making it the first end-to-end implemented system to scale to these benchmarks.
