---
title: "BRACE: Blue/Red Agentic Confidentiality-Enforcing EDA Flow"
date: 2026-12-23 08:07:00 +0200
categories: [Hardware Security]
tags: [hardware-verification, constant-time, llm-agents, risc-v]
link: https://arxiv.org/abs/2612.33582
byline: "Kathryn Adiletta, Berk Sunar, and Patrick Schaumont (arXiv:2612.33582, Dec 20 2026)"
description: "BRACE alternates Blue design agents with a Red attacker agent against leakage contracts, fixing a RISC-V branch predictor leak with under 1% CPI overhead."
---

Chip designers usually optimize performance first and add security later, limiting the performance cost. BRACE automates design and verification with Blue Agents and enforces confidentiality with a Red Agent, alternating design improvement with security evaluation. Leakage contracts give a formal specification that separates designer and attacker concerns, and can come from a repository or be generated with LLM tools. The Red Agent challenges each candidate with a contract-derived victim-and-probe differential fast test. A candidate is accepted when it passes that check, a self-composition bounded model check if one exists, and the performance metrics. On a RISC-V processor against a constant-time contract, the Red Agent flags a branch predictor that passes functional tests but leaks branch outcomes, and iteration reaches a passing predictor with under 1% CPI overhead. It finds no violation in a four-cycle multiplier but catches two deliberately leaky variants, and it finds and repairs an instruction cache timing change caused by a discarded fetch after a misprediction.
