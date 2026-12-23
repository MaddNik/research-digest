---
title: "From Detection to Fixing: A Root-Cause-Driven Agentic Repair Framework for RTL Power Side-Channel Leakage"
date: 2026-12-23 08:15:00 +0200
categories: [Hardware Security]
tags: [power-analysis, side-channel-countermeasure, llm-agents, hardware-verification]
link: https://arxiv.org/abs/2612.37414
byline: "Yingjie Xia et al. (arXiv:2612.37414, Dec 22 2026)"
description: "A root-cause-driven agentic framework repairs RTL power side-channel leakage, producing designs that pass whole-core TVLA with 4.4% to 38.9% less area than the smallest TVLA-passing baseline."
pick: "It automates repair of power side-channel leakage in RTL and checks the result on an FPGA AES, which fits FPGA hardware work."
---

RTL power side-channel assessment can detect leakage, but automated repair is limited: observations do not reveal root causes, LLMs lack the needed knowledge, and a repair can introduce new leakage. The framework first localizes root causes with leakage propagation graph analysis, tracing secret-related paths backward and aggregating observations to cut area overhead. It then uses a security rule library built from prior studies and repair cases, refined by local RTL validation, to guide planning, repair and review agents. A verification loop re-checks each repaired design with functional regression, synthesis and leakage reassessment until no leakage remains or the iteration budget runs out. On four evaluated cores, repaired designs pass whole-core TVLA and use 4.4% to 38.9% less mapped area than the smallest compared TVLA-passing baseline. On an FPGA, the first key byte of the repaired AES is not recovered by first-order CPA with 100,000 traces.
