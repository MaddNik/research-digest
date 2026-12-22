---
title: "Lanes-in-Angle: Two-Dimensional Angle-Division Multiplexing for Chip-to-Chip Links"
date: 2026-12-18 08:01:00 +0200
categories: [Photonics]
tags: [optical-interconnect, chip-to-chip-links, angle-division-multiplexing, vcsel]
link: https://arxiv.org/abs/2612.28855
byline: "Pei-Cheng Ku (arXiv:2612.28855, Dec 17 2026)"
description: "A proposed optical link called Lanes-in-Angle carries about 6,900 lanes through a single polished glass guide using two-dimensional angle-division multiplexing between VCSELs and a photodiode array."
---

Electrical die-to-die links carry roughly 21 terabits per second per millimeter of die edge but only reach about 2 millimeters, while optical links reach farther at the cost of energy, fiber count, or circuit complexity. The paper proposes Lanes-in-Angle (LiA), a link that routes about 6,900 lanes through one polished rectangular glass guide by mapping each emitter's position to a beam angle with a lens and then mapping that angle to a position on an oversampled photodiode array with a second lens. Using ray Monte Carlo, full-wave, and HSPICE models, the reference design with 850 nanometer VCSELs lights about 3,600 lanes at a time, a limit set by heat, and over 1 meter the worst lane needs about 108 microwatts of VCSEL output power for a bit-error ratio of 10 to the negative 15th power at 20 gigabits per second without forward error correction. At an assumed total bandwidth of 2,600 terabits per second per compute die, 37 glass guides carry the traffic at about 0.21 picojoules per bit for the link. At comparable energy, lane rate, and margins, an equivalent fiber bundle link would need about 130,000 fiber cores each individually aligned to its own VCSEL.
