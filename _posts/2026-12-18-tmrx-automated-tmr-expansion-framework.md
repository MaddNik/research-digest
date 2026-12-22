---
title: "TMRX: An Automated Triple Modular Redundancy eXpansion Framework"
date: 2026-12-18 08:36:00 +0200
categories: [Hardware Security]
tags: [fault-tolerance, triple-modular-redundancy, soc-hardening, yosys]
link: https://arxiv.org/abs/2612.24570
byline: "Felix Niederer, Chen Wu, Michael Rogenmoser, Philippe Sauter, Angelo Garofalo, and Luca Benini (arXiv:2612.24570, Dec 15 2026)"
description: "TMRX is an open-source Yosys plugin for selective, netlist-level triple modular redundancy that masks 90 percent of faults causing failures on a RISC-V SoC while needing a smaller die and less frequency loss than the prior state-of-the-art flow."
---

Triple modular redundancy (TMR) is widely used to harden hardware against single-event effects in safety-critical domains, but applying it to a complete system on chip is difficult because different modules need TMR at different granularities and synthesis tends to merge functionally equivalent replicas unless constraints are added, while existing automation tools still require such constraints or protect registers only. TMRX is an open-source Yosys plugin for selective, netlist-level automated TMR insertion that inserts redundancy after logic optimization, preserving replicas without constraints while retaining unrestricted logic optimization of the unprotected design, and it combines logic-level TMR, module-level TMR, and unprotected modules in one hierarchical configuration without source modifications. The authors formally verify the transformed netlists against the unprotected designs and evaluate physical implementation cost with OpenROAD and fault tolerance with primitive-level fault injection on synthesized netlists. On four standalone modules, TMRX and the state-of-the-art RTL-level TMRG flow both mask 100 percent of injected faults at comparable area and frequency, while register-level TMR misses 8 to 23 percent of faults; on the Croc RISC-V SoC, TMRX masks 90 percent of faults that cause failures in the unprotected design, needs a 5.4 percent smaller die than TMRG, and loses only 3.8 percent of baseline frequency compared to TMRG's 9.8 percent.
