---
title: "If Lattices Weaken: A Cryptographic-Engineering View of FHE and Advanced Cryptography"
date: 2026-12-11 08:18:00 +0200
categories: [FHE]
tags: [lattice-cryptography, ring-lwe, cryptographic-agility]
link: https://eprint.iacr.org/2026/3242
byline: "Sanjay Deshpande and Jakub Szefer (IACR ePrint 2026/3242, Dec 7 2026)"
description: "A cryptographic-engineering analysis argues that fully homomorphic encryption would be hit hardest among lattice-based primitives if structured lattice assumptions were weakened, since practical FHE performance depends on ring structure and its fallbacks are expensive."
---

Lattice-based cryptography underlies ML-KEM and ML-DSA but also fully homomorphic encryption (FHE), private information retrieval, zero-knowledge proofs, secure multiparty computation, and advanced encryption such as attribute-based and functional encryption. The authors stress that lattice-based cryptography is not broken, but recent quantum algorithms for certain structured lattice problems, while far too costly to threaten deployed schemes, raise the hypothetical question of what would happen if lattice assumptions were weakened. They classify possible failures by scope, either affecting only structured lattices such as Ring-LWE and Module-LWE or affecting unstructured lattices too, and by severity, from a weaker security proof to a practical break, then apply this classification to FHE, PIR, zero-knowledge proofs, multiparty computation, and identity-based, attribute-based, and functional encryption. They argue a failure limited to structured lattices would be costly but survivable for most applications since ordinary LWE and non-lattice alternatives would remain, but FHE would be affected most because practical FHE depends on ring structure for performance and its fallbacks are expensive, and because an FHE server stores user ciphertexts by design, a deeper failure would also expose stored data retroactively. The paper concludes that the impact of a lattice failure depends on which assumptions fail and how badly, and outlines how diversity of assumptions and cryptographic agility can help.
