---
title: "Fast Quantum Algorithms for Collision Finding Require Exponential Memory"
date: 2026-12-23 08:16:00 +0200
categories: [Cryptography]
tags: [quantum-algorithms, lower-bounds, collision-attack, hash-functions]
link: https://arxiv.org/abs/2612.37740
byline: "Matthew Ding et al. (arXiv:2612.37740, Dec 22 2026)"
description: "Any quantum algorithm making T queries with S qubits of workspace finds a collision in a random function with probability at most O(T to the 5/2 times S over N)."
---

The question is how much memory a fast quantum collision finder needs. The authors prove that any quantum algorithm making T queries to a uniformly random function from N to N elements and using S qubits of workspace finds a collision with probability at most O(T to the 5/2 times S divided by N). A standard reduction gives a time-space lower bound of T to the 5/2 times S being Omega(M squared) for element distinctness on functions from M to M squared elements. This is the first improvement in the space-bounded setting over the query-only lower bounds of T = Omega(N to the 1/3) and T = Omega(M to the 2/3). It is also the first time-space lower bound against general quantum attacks for a natural short-output problem. The bound is a lower bound only, and it is not claimed to be tight.
