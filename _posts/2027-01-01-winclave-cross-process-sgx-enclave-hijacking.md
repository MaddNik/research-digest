---
title: "Winclave: Cross-Process SGX Enclave Hijacking"
date: 2027-01-01 08:18:00 +0200
categories: [Hardware Security]
tags: [sgx, trusted-execution-environment, hardware-security]
link: https://arxiv.org/abs/2612.50219
byline: "Zev Levy-Stevenson and Mordechai Guri (arXiv:2612.50219, Dec 31 2026)"
description: "Winclave hijacks a legitimate SGX enclave entry on Windows by corrupting writable SDK metadata, and a proxy-enclave mitigation called SGXProxy confines malicious enclaves."
---

Windows lets a process create SGX enclaves in another process's address space, and the security implications had received little study. Winclave is a process hijacking technique that uses this cross-process enclave creation to redirect a legitimate enclave entry to an attacker-controlled enclave. It needs neither remote thread creation nor DLL injection and instead corrupts writable SGX SDK metadata. Once the victim enters its enclave, execution goes to the attacker's enclave, which can use earlier enclave primitives to manipulate host execution. The authors build proof-of-concept attacks against applications using both the Intel and Open Enclave SDKs. Compared with established injection techniques using Sysmon and ETW telemetry, Winclave produces substantially fewer commonly monitored events for the same goals. They also analyse existing defences against malicious enclaves and propose SGXProxy, which enters enclaves through a proxy enclave and reduces the attack surface at moderate run time overhead.
