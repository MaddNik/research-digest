---
title: "Any CLUE Wheres WALDO?: Golden Circuit-Free Standard Cell Localization and Classification from Noisy IC SEM Images"
date: 2026-12-18 08:35:00 +0200
categories: [Hardware Security]
tags: [hardware-reverse-engineering, sem-imaging, ic-supply-chain, standard-cells]
link: https://arxiv.org/abs/2612.26352
byline: "Tishya Sarma Sarkar et al. (arXiv:2612.26352, Dec 16 2026)"
description: "CLUE for WALDO infers a fabricated integrated circuit's standard-cell map directly from noisy SEM images without a golden GDSII reference, localizing power rails with a 0.97 micro F1-score."
---

Fabless companies outsource IC fabrication to external foundries, exposing designs to malicious logic alterations, hardware Trojans, IP piracy, overproduction, and counterfeiting, and existing hardware reverse engineering tools for detecting such modifications demand substantial domain expertise, costly manual image annotation, and a golden GDSII file of the original design for SEM-based inspection. CLUE for WALDO is an end-to-end pipeline that infers a fabricated IC's standard-cell map from SEM images alone, without GDSII or high-level functional details, first localizing repetitive power rails to reduce each image to bounded row strips, then localizing cells within each strip by combining zero-shot segmentation with a heuristic mask-quality assessment, and finally classifying them to produce a standard-cell map and a GDSII-equivalent tile for each image. Demonstrated on SEM images of three ICs designed with the open-source IHP 130 nanometer and SkyWater 130 nanometer process design kits, the pipeline generalizes power-rail and cell localization to four further nodes at 28, 40, 65, and 90 nanometers, localizing power rails with a 0.97 micro F1-score and reaching 0.839 AP50, 0.813 mean IoU, and a 0.798 F1-score for cell localization against IHP-130nm ground truth. Without any manually labelled training data, a ConvNeXt-Base classifier achieves 80 percent top-1 accuracy on localized cells, making this, to the authors' knowledge, the first work to localize, classify, and infer an IC's logic-cell map directly from noisy SEM images without prior knowledge of the golden circuit.
