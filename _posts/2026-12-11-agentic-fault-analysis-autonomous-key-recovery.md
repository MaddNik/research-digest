---
title: "Agentic Fault Analysis: Autonomous Key Recovery on Cryptographic Devices"
date: 2026-12-11 08:31:00 +0200
categories: [Hardware Security]
tags: [fault-injection, llm-agents, key-recovery, cryptographic-devices]
link: https://arxiv.org/abs/2612.16737
byline: "Xhani Marvin Saß and Jean-Pierre Seifert (arXiv:2612.16737, Dec 10 2026)"
description: "An LLM agent given control over fault-injection hardware through a reusable abstraction layer recovers the master key from eight different cipher implementations end to end, for a few dollars in model usage per key and no human intervention."
---

Fault-injection attacks turn deliberate physical faults into a device's cryptographic key in the hands of an expert, requiring identification of injection parameters, modeling of the induced faults, and derivation of the key from faulty observations; the authors ask whether a large language model agent can take on that expert role. Given the attack objective and control over fault-injection hardware through agentlab, a reusable abstraction layer the authors built, an agent derives fault attacks from established techniques and executes them end to end. Across eight ciphers implemented in firmware and hardware, the agents recover the master key for every cipher tested, and temporally redundant execution, a common countermeasure, offers no remedy either: the Opus 5.5 model recovers the key in 12 of 20 attempts using multiple fault injections. Once set up, each recovered key costs only a few dollars in model usage with no human intervention, leading the authors to conclude that fault attacks now scale with the number of available hardware instances rather than with the number of available human experts, and that integrating hardware sensors to detect fault injection at scale is needed in response.
