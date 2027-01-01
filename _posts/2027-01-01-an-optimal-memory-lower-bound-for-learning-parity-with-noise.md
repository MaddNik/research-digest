---
title: "An Optimal Memory Lower Bound for Learning Parity with Noise"
date: 2027-01-01 08:16:00 +0200
categories: [Cryptography]
tags: [lower-bounds, lwe, foundations]
link: https://arxiv.org/abs/2612.49123
byline: "Alexander A. Sherstov and Andrey A. Storozhenko (arXiv:2612.49123, Dec 30 2026)"
description: "Any learner recovering a parity with noise rate epsilon needs Omega(n squared over epsilon squared) bits of memory or 2 to the Omega(n) equations, proving a conjecture of Garg, Kothari, Liu and Raz."
---

In parity learning an unknown vector in F2 to the n is recovered from a stream of random linear equations. Raz (FOCS 2016) showed that every learner needs Omega(n squared) bits of memory or 2 to the Omega(n) equations. For learning parity with noise, where each equation is correct with probability (1 plus epsilon) over 2, Garg, Kothari, Liu and Raz proved a bound of Omega(n squared over epsilon) and conjectured Omega(n squared over epsilon squared). This paper proves the conjecture for every epsilon up to 1, for learners that succeed with probability at least 2 to the minus n over 200. The memory bound is tight up to a constant factor for epsilon at least 2 to the minus n over 201. The method applies to any concept class given by a plus or minus 1 matrix with bounded-bias submatrices, improving the previous memory bound of Omega(kd over epsilon), and both bounds are optimal for matrices in general. It also gives a memory lower bound for learning sparse parities with noise that is tight up to a logarithmic factor. The results apply to the streaming model of learning.
