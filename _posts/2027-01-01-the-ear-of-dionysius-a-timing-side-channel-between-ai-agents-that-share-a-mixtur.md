---
title: "The Ear of Dionysius: A Timing Side Channel Between AI Agents That Share a Mixture-of-Experts Model"
date: 2027-01-01 08:03:00 +0200
categories: [Hardware Security]
tags: [timing-side-channel, llm-inference, llm-agents]
link: https://arxiv.org/abs/2612.41835
byline: "Fatih Bulut (arXiv:2612.41835, Dec 25 2026)"
description: "Timing leaks in LLaMA C++ servers running mixture-of-experts models let one agent infer another's reply topic in 90 percent of 48 trials, with a chance level of 12.5 percent."
---

AI agents with different permissions can share one local model server, and a LLaMA C++ server serving requests in parallel computes one token for every active request in each step. With a mixture-of-experts model a step is shorter when two requests use the same expert sub-networks, so one agent can learn about another's request by timing its own. Two leaks were found in December 2026 LLaMA C++ builds, including the official release. The first needs no special option: an observer knowing only a list of eight candidate topics named the topic of a long reply in 90 percent of 48 trials on Qwen3-30B and 88 percent on a second machine, and named the reply language in up to 81 percent of trials. A second, finer leak appears with an optional large cache for expert weights, where an observer picked one unknown typed word from eight candidates in 83 percent of 48 runs. Models without experts stayed at chance, and serving one request at a time stopped the topic leak on both machines. The tests were local, on two machines.
