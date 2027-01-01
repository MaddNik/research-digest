---
title: "CAM-Shield: a Selective Weight Protection Scheme for Large Language Models Against Stealthy Bit-Flip Attacks Using a Content Addressable Memory (CAM)"
date: 2027-01-01 08:15:00 +0200
categories: [Hardware Security]
tags: [rowhammer, fpga-security, llm-inference, hardware-security]
link: https://arxiv.org/abs/2612.47206
byline: "Zhen Gao et al. (arXiv:2612.47206, Dec 29 2026)"
description: "CAM-Shield restores critical LLM weights from a small content addressable memory, stopping three bit-flip attacks with a CAM of up to 8,192 entries that uses at most 2,262 LUTs on an Alveo U280."
---

Bit-flip attacks such as RowHammer can change a few to a few tens of weights to degrade an LLM or control its answers, and protecting all memory with error correction is expensive while the usable attack bits are few. CAM-Shield is a hardware primitive that keeps the addresses and correct values of critical weights in a small content addressable memory and restores them in parallel with the memory read, so flipped weights are neutralised before reaching the compute units. Evaluated on Llama-3.1-8B, Llama-3.2-3B and Llama-3.2-1B against AttentionBreaker, SilentStriker and TFL, each attack saturates once protection is added iteratively. Protecting 66 and 136 weights stops AttentionBreaker on the 8B and 3B models, 5,589 and 5,295 stop SilentStriker, and 2,238 and 4,226 stop TFL on the 1B and 3B models. Each set fits an 8,192-entry CAM using at most 2,262 LUTs and 20 BRAM tiles on an Alveo U280, meeting timing at 250 MHz with an estimated 0.157 W dynamic power. The three profiled 3B sets together need 9,657 entries, more than one such CAM holds.
