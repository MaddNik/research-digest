---
title: "CET Shadow Stacks Demystified"
date: 2026-12-11 08:33:00 +0200
categories: [Hardware Security]
tags: [control-flow-integrity, shadow-stacks, microarchitecture, rop-mitigation]
link: https://arxiv.org/abs/2612.15916
byline: "Anand Balaji et al. (arXiv:2612.15916, Dec 9 2026)"
description: "Six years after Intel and AMD added hardware shadow stacks, the authors show enabling them in userspace needs significant software support and still slows SPECspeed integer workloads by up to 6 percent depending on microarchitecture, while successfully upstreaming support into Firefox."
---

Hardware shadow stacks were meant to provide robust protection against return-oriented programming at lower overhead than software-only mitigations, and Intel and AMD CPUs have supported them since 2020 as part of Control-Flow Enforcement Technology, yet six years later no mainstream Linux distribution enables shadow stacks by default in userspace. The authors show that, far from trivial to enable in software, shadow stacks require significant software support with design tradeoffs affecting usability and backwards compatibility, and that responsibility for enabling them spans many system components whose developers each have effective veto power. They also find that despite being implemented in hardware, shadow stacks do not always have minimal performance impact, slowing the SPECspeed integer suite by 1 to 2 percent on average on Intel and 4 to 6 percent on AMD across multiple CPU generations, with some benchmarks slowed by more than 10 percent, differences the authors attribute to microarchitectural implementation choices, including an apparent erratum they identify in AMD Zen 4 cores. On the positive side, they show shadow stacks can scale to the most complex software systems by implementing support in the Firefox browser, including its JavaScript just-in-time compiler, producing the first browser to pass its full test suite with CET shadow stacks enabled, with the patches successfully upstreamed to Firefox.
