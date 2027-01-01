---
title: "Securing TEE-I/O Device Firmware through Lifecycle Conformance Checking"
date: 2027-01-01 08:10:00 +0200
categories: [Hardware Security]
tags: [trusted-execution-environment, confidential-computing, formal-verification, remote-attestation]
link: https://arxiv.org/abs/2612.45368
byline: "Abishek Thirunavukkarasu, Quinn Burke, and Aruna Jayasena (arXiv:2612.45368, Dec 28 2026)"
description: "Lifecycle conformance checking of TDISP firmware finds 8 false accepts in three open-source TEE-I/O implementations among 1.1 million request sequences, none caught by existing tests."
---

TEE-I/O admits PCIe devices such as GPUs into the trust boundary of a confidential virtual machine, and admission depends on device firmware correctly enforcing the TDISP lifecycle. The specification defines the lifecycle but not where in the firmware its state and decisions should live. Public implementations split them between a shared protocol core and a device-specific, often proprietary layer. The authors build a formal model of the lifecycle and a tool that drives request sequences through both the model and unmodified firmware. On three open-source implementations, the split lets a device accept requests the lifecycle forbids, so a VM admits a device on false evidence. They find 8 false accepts among 1.1 million request sequences, none detected by the existing tests. Their conclusion is that splitting is insecure and unnecessary, since the lifecycle depends on nothing hardware-specific and can stay entirely in the shared core. Attestation shows which firmware a device runs but not whether it enforces the lifecycle, and the tool lets vendors, certifiers and operators check that.
