---
title: "Is Your Radio Fingerprint Just a DC Offset? Then You Can Move It"
date: 2026-12-25 08:14:00 +0200
categories: [Hardware Security]
tags: [authentication, hardware-security, forgery-attack]
link: https://arxiv.org/abs/2612.40416
byline: "Gabriele Oligeri, Ingrid Huso, and Savio Sciancalepore (arXiv:2612.40416, Dec 24 2026)"
description: "Radio fingerprint classifiers that rely on DC offset can be defeated by injecting a constant bias of about 1.1% of the DAC scale, which defeated sixteen of eighteen tested classifiers."
---

Radio frequency fingerprint identification assumes that hardware imperfections of a transmitter are hard to forge. The authors show this fails when the classifier depends on the DC offset of a direct-conversion transmitter, which the transmitter can shift at will. On twelve software-defined radios of one model, a single 2.8 ms frame identifies a transmitter with median accuracy of 0.9915. Injecting a constant bias of about 1.1% of full DAC scale moves a transmitter's DC offset onto that of another, at no cost to communication, over cable and over the air. Of eighteen re-implemented classifiers from the literature, sixteen, including eleven whose papers never mention DC offset, can no longer identify the transmitter. Removing DC offset from every frame stops the attack, but most classifiers then lose accuracy.
