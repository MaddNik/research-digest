---
title: "Provable Security of FIDO2 in the UC Framework"
date: 2026-12-18 08:28:00 +0200
categories: [Cryptography]
tags: [fido2, webauthn, universal-composability, authentication]
link: https://eprint.iacr.org/2026/3337
byline: "Yuxuan Wang, You Lyu, and Shengli Liu (IACR ePrint 2026/3337, Dec 12 2026)"
description: "The widely deployed FIDO2 authentication protocol and its CTAP 2.1 and WebAuthn 2 sub-protocols are given universally composable security proofs for the first time, with an upgraded CTAP 2.1* removing a prior restriction on the adversary."
---

FIDO2 is a widely deployed authentication protocol that has become a de facto standard for modern authentication, composed of two sub-protocols, CTAP 2.1 and WebAuthn 2, for which only game-based security notions had previously been considered. This paper sets up universally composable (UC) frameworks for CTAP 2.1, WebAuthn 2, and FIDO2 by defining their ideal functionalities, and proves that UC security implies the corresponding game-based security, making it the stronger notion. The authors prove UC security for WebAuthn 2 directly, but show that CTAP 2.1's UC security only holds against restricted adversaries who cannot mount active attacks during the binding phase, meaning FIDO2 as a whole also only achieves UC security against such restricted adversaries. To remove this restriction, the paper upgrades CTAP 2.1 to CTAP 2.1* by replacing the binding phase with a UC-secure password-authenticated key exchange protocol, proves that CTAP 2.1* achieves full UC security, and shows that substituting it into FIDO2 yields a new FIDO2* protocol with UC security via the UC composition theorem.
