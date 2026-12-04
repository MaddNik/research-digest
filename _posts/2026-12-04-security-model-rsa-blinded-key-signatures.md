---
title: "A Security Model for RSA Blinded-Key Signatures: Simulation, owner-key protection, and preservation of the underlying RSA problems"
date: 2026-12-04 08:25:00 +0200
categories: [Cryptography]
tags: [rsa, blinded-key-signatures, delegated-signing, formal-verification]
link: https://eprint.iacr.org/2026/3115
byline: "Lucas C. Ferreira (IACR ePrint 2026/3115, Nov 29 2026)"
description: "A new security model and Lean-checked proof for RSA blinded-key signatures shows owner-key protection under a factoring assumption, for a scheme that gives a mobile agent a delegated signing exponent while the owner keeps its private key."
---

Blinded-key signatures give a mobile agent a delegated signing exponent while the key owner retains its long-term private key, and this paper gives a security model for a published RSA construction that permits adaptive delegation and exposure of delegated keys. The model assumes an honest, non-colluding notary and confidential, authenticated registration of each blinding factor, and the author constructs a public simulator for the delegation interaction and bounds its statistical error despite the hidden RSA totient. The resulting reduction establishes owner-key protection against polynomial-time adversaries under a factoring assumption for a fixed RSA key generator, with explicit sampling losses and a conventional proof of polynomial computational overhead. A separate reduction compares owner-signature forgery with the corresponding problem for the unchanged underlying RSA scheme, though the author notes this comparison does not make raw RSA unforgeable, and the algebraic and probability arguments are supported by Lean-checked proofs.
