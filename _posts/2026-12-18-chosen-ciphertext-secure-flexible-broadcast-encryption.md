---
title: "Chosen-Ciphertext Secure Flexible Broadcast Encryption"
date: 2026-12-18 08:25:00 +0200
categories: [Cryptography]
tags: [broadcast-encryption, cca-security, pairing-based-crypto, standard-model]
link: https://eprint.iacr.org/2026/3350
byline: "Kyosuke Yamashita (IACR ePrint 2026/3350, Dec 13 2026)"
description: "The first chosen-ciphertext secure flexible broadcast encryption scheme in the standard model is built by fixing a key-mixing attack on the existing generic compiler and binding the recipient set to the ciphertext as a label."
---

Flexible broadcast encryption (FBE) lets users generate their own key pairs and post them in a public-key directory, letting anyone encrypt to an arbitrary set of public keys with a short ciphertext, but existing constructions, including the generic compiler from distributed broadcast encryption (DBE) presented at CCS 2023, only achieve chosen-plaintext security. This paper studies chosen-ciphertext (CCA) security for FBE and first shows that applying the existing compiler to a CCA-secure DBE does not yield a CCA-secure FBE, because a simple key-mixing attack re-interprets the challenge ciphertext as valid for a different set of public keys. The author then defines a new CCA security notion for labeled DBE that, unlike existing notions, allows decryption queries involving adversarially generated keys, and shows this notion yields CCA-secure FBE when the recipient set is bound to the ciphertext as a label. Finally, by modifying a pairing-based CCA-secure DBE construction from prior work, the paper obtains the first CCA-secure FBE in the standard model under a q-type pairing assumption, with the caveat, inherited from the underlying model, that a user cannot be corrupted after a decryption query has been made for that user.
