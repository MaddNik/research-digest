---
title: "Skip Where You Cannot Aim: Key Recovery on Bitsliced AES under Unknown Instruction-Skip Faults"
date: 2026-12-23 08:17:00 +0200
categories: [Hardware Security]
tags: [fault-injection, aes, key-recovery, embedded-systems]
link: https://eprint.iacr.org/2026/3422
byline: "Dongwoo Kang, DongHyeon Kim, and HeeSeok Kim (IACR ePrint 2026/3422, Dec 17 2026)"
description: "Key recovery on bitsliced AES works when the skipped instruction is unknown, recovering the master key from eight ciphertext pairs in 98% of attempts on a Cortex-M4 with clock glitches."
---

Instruction-skip faults threaten block cipher software on microcontrollers, but earlier attacks on bitsliced implementations need a chosen instruction, so cycle-accurate timing and profiling. The authors study the case where the glitch only targets a time window such as one round and the adversary neither chooses nor observes which instruction is skipped. Building on the Skip-induced Difference Distribution Table, they derive the S-box output difference distribution for an unknown skipped instruction shared by all S-boxes and follow it through MixColumns. The attack uses pairs of correct and faulty ciphertexts, without plaintexts, from faults aimed at the ninth-round S-box layer. On the Schwabe and Stoffelen bitsliced AES for Cortex-M, six pairs recover the master key in 91% of simulated trials. On a Cortex-M4 with ChipWhisperer clock glitches, with the ninth round located from power traces, eight pairs succeed in 98% of attempts. Under random delays most faults are not single skips, and 30 pairs give 80% to 100% success.
