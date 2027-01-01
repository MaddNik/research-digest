---
title: "Scalable photonic neural processing on networking chiplets"
date: 2027-01-01 08:11:00 +0200
categories: [Photonics]
tags: [photonic-computing, optical-interconnects, transformer-inference, integrated-photonics]
link: https://arxiv.org/abs/2612.45924
byline: "Mitsumasa Nakajima et al. (arXiv:2612.45924, Dec 29 2026)"
description: "Optical networking chiplets with laser arrays, a Mach-Zehnder mesh and silicon photonic receivers run GPT-2 and OPT-125M, including attention matrix products, on photonic hardware."
pick: "It runs GPT-2 and OPT-125M attention and projections on a photonic chiplet system, which is a concrete demonstration of photonic computing at transformer scale."
---

Optical networks in large AI systems move data but do not process it. The authors build a programmable system that combines semiconductor membrane laser arrays, a reconfigurable Mach-Zehnder interferometer mesh, silicon photonic receivers, field-programmable electronics and error-tolerant software. Both matrix operands are streamed across wavelength, space and time, so products between dynamically changing matrices are possible. The system executes pretrained transformer models with over 100 million parameters, including GPT-2 and OPT-125M, running the attention matrix products and the linear projections on photonic hardware. Adding wavelength and spatial dimensions together raises parallel multiplications quadratically while modulators grow linearly, and system modelling with projected device parameters predicts several tens of trillion operations per second per watt with several tens of chiplets. That efficiency is a modelled projection, not a measured result.
