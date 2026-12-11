---
title: "Foundations of Anamorphic Functional Encryption: Framework and Constructions"
date: 2026-12-11 08:28:00 +0200
categories: [Cryptography]
tags: [functional-encryption, anamorphic-encryption, covert-messages]
link: https://eprint.iacr.org/2026/3221
byline: "Nabanita Chakraborty and Ratna Dutta (IACR ePrint 2026/3221, Dec 5 2026)"
description: "The paper initiates the study of anamorphic functional encryption, which lets users hide covert messages with fine-grained access even when a dictator obtains the master secret key of the underlying functional encryption scheme."
---

Anamorphic encryption has so far been built exclusively on top of public-key encryption to guarantee covert-message security even when a dictator has access to the receiver's secret key, but public-key encryption has an inherent all-or-nothing structure that limits it in settings needing fine-grained access to plaintext. Functional encryption addresses that limitation by letting a user holding a specific functional key compute only the corresponding function of the plaintext, which raises the question of what happens when a functional encryption scheme itself is subject to a dictatorial attack. The authors initiate the study of anamorphic functional encryption (aFE), which enables controlled, fine-grained access to covert messages even when a dictator obtains the master secret key of the underlying functional encryption scheme, defining two security notions: indistinguishability between normal and anamorphic encryption modes, and adaptive security with respect to covert messages. Building on existing adaptively secure functional encryption schemes based on the decisional Diffie-Hellman and decisional composite residuosity assumptions, they construct the first aFE schemes, proving IND-NA security under the matrix decisional Diffie-Hellman assumption and adaptive covert-message security under decisional Diffie-Hellman, with both assumptions taken over the group of 2N-th powers for the composite-residuosity-based construction, and they present a more compact variant of that construction saving one ciphertext and one exponentiation.
