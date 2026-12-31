// Every number on the page comes from this file.
// Rows: [Math, Code, Chat, Knowledge, Mean, accept length]. null = not reported.
window.JS_RESULTS = {
  preview: true,
  // Headline target. JumpSpec, DSpine, DSpark and DFlash 2 exclude prompts that overlap with our training data,
  // the other rows use all prompts. For methods with both means, the two differ by at most 0.03x.
  // Sampling: add T1 and B1 back with the measured JumpSpec row. The page shows the switch once T1 exists.
  main: { target: "Qwen3.8-27B", arTokS: 102.4,
    T0: {
      "JumpSpec": [5.68, 4.44, 3.17, 4.06, 4.36, 7.58],
      "DSpine":   [4.66, 4.52, 2.69, 3.29, 3.83, 5.95],
      "EAGLE-4":  [null, null, null, null, 3.70, null],
      "DSpark":   [4.17, 3.97, 2.88, 3.22, 3.59, 4.78],
      "DFlash 2": [4.05, 3.71, 2.63, 3.17, 3.41, 5.17],
      "SoloSpec": [3.69, 2.90, 2.16, 2.78, 2.89, null],
      "MTP":      [null, null, null, null, 2.33, null]
    },
    benches: ["GSM8K", "MATH", "AIME", "HumanEval", "MBPP", "LCB", "MT-Bench", "Arena", "Alpaca", "GPQA", "MMLU-Pro"],
    B0: {
      "JumpSpec": [5.64, 5.86, 5.54, 5.53, 4.23, 3.56, 3.16, 3.54, 2.81, 4.10, 4.02],
      "DSpine":   [4.89, 4.74, 4.34, 5.76, 4.56, 3.24, 2.56, 3.17, 2.33, 3.37, 3.20],
      "DSpark":   [4.28, 4.20, 4.02, 4.63, 3.88, 3.40, 2.88, 3.17, 2.60, 3.25, 3.19],
      "DFlash 2": [4.14, 4.12, 3.90, 4.26, 3.91, 2.96, 2.57, 2.90, 2.43, 3.16, 3.17],
      "SoloSpec": [3.49, 3.85, 3.72, 3.53, 2.52, 2.65, 2.16, 2.44, 1.88, 2.83, 2.72]
    }
  },
  // First screen: greedy mean speedup and the fastest baseline. 27B is read from main, the others are on B200.
  hero: {
    "Qwen3.8-27B":  { name: "DSpine" },
    "Qwen3-8B":     { ours: 4.97, name: "DSpine", next: 4.40 },
    "Qwen3-4B":     { ours: 4.48, name: "DSpine", next: 4.29 }
  },
  targets: {
    "Qwen3-8B": {
      T0: {
        "JumpSpec":  [5.75, 4.83, 2.98, 4.44, 4.50, 6.98],
        "DSpine":    [5.29, 4.46, 2.61, 4.00, 4.10, 5.75],
        "DFlash 2":  [5.23, 4.41, 2.61, 3.97, 4.06, 5.74],
        "DFlash":    [4.74, 4.04, 2.48, 3.65, 3.74, 4.85],
        "Domino":    [4.66, 3.99, 2.36, 3.54, 3.65, 5.44],
        "DSpark":    [4.06, 3.67, 2.45, 3.39, 3.39, 4.55],
        "FlexDraft": [3.98, 3.30, 2.18, 3.07, 3.14, 4.33],
        "SoloSpec":  [3.34, 3.00, 2.22, 2.85, 2.85, 6.71],
        "EAGLE-3":   [3.25, 2.80, 1.94, 2.63, 2.66, 5.27]
      },
      T1: {
        "JumpSpec":  [3.65, 3.49, 2.19, 2.74, 3.04, 5.07],
        "DSpine":    [3.52, 3.31, 2.05, 2.62, 2.90, 4.37],
        "DFlash 2":  [3.49, 3.27, 2.05, 2.60, 2.88, 4.36],
        "DFlash":    [3.33, 3.13, 2.00, 2.52, 2.77, 3.84],
        "Domino":    [3.18, 3.00, 1.87, 2.38, 2.63, 4.17],
        "DSpark":    [3.04, 2.96, 1.99, 2.45, 2.63, 3.73],
        "SoloSpec":  [2.67, 2.52, 1.86, 2.17, 2.32, 5.74],
        "FlexDraft": [2.72, 2.57, 1.76, 2.09, 2.30, 3.31],
        "EAGLE-3":   [2.58, 2.37, 1.66, 2.07, 2.18, 4.62]
      }
    },
    "Qwen3-4B": {
      T0: {
        "JumpSpec": [5.26, 4.34, 2.72, 4.03, 4.09, 6.69],
        "DSpine": [4.96, 4.19, 2.51, 3.77, 3.86, 5.61],
        "DFlash 2": [4.85, 4.18, 2.48, 3.71, 3.81, 5.58],
        "DFlash": [4.56, 3.88, 2.40, 3.51, 3.59, 4.76],
        "Domino": [4.34, 3.70, 2.23, 3.31, 3.40, 5.33],
        "DSpark": [3.99, 3.59, 2.44, 3.33, 3.34, 4.49],
        "FlexDraft": [3.80, 3.21, 2.13, 2.92, 3.02, 4.20],
        "SoloSpec": [3.18, 2.82, 2.12, 2.70, 2.70, 6.65],
        "EAGLE-3": [2.89, 2.54, 1.74, 2.27, 2.37, 5.14]
      },
      T1: {
        "JumpSpec": [3.41, 3.16, 2.12, 2.73, 2.86, 5.22],
        "DFlash 2": [3.37, 3.18, 2.05, 2.64, 2.83, 4.49],
        "DSpine": [3.38, 3.13, 2.05, 2.67, 2.82, 4.51],
        "DFlash": [3.26, 2.97, 2.02, 2.57, 2.72, 3.94],
        "DSpark": [3.07, 3.00, 2.07, 2.55, 2.68, 3.84],
        "Domino": [3.06, 2.87, 1.85, 2.38, 2.55, 4.30],
        "FlexDraft": [2.64, 2.47, 1.78, 2.14, 2.27, 3.36],
        "SoloSpec": [2.53, 2.36, 1.82, 2.15, 2.22, 5.86],
        "EAGLE-3": [2.30, 2.10, 1.48, 1.87, 1.94, 4.64]
      }
    }
  },
  // Mean speedup of JumpSpec per target and GPU, with the fastest baseline.
  gpus: ["H100", "H200", "B200"],
  grid: {
    T0: { "Qwen3-8B": [[4.67, "DSpine", 4.17], [4.50, "DSpine", 4.10], [4.97, "DSpine", 4.40]],
          "Qwen3-4B": [[4.12, "DSpine", 3.98], [4.09, "DSpine", 3.86], [4.48, "DSpine", 4.29]] },
    T1: { "Qwen3-8B": [[3.13, "DSpine", 2.94], [3.04, "DSpine", 2.90], [3.46, "DSpine", 3.22]],
          "Qwen3-4B": [[2.88, "DSpine", 2.84], [2.86, "DFlash 2", 2.83], [3.25, "DSpine", 3.20]] }
  },
  // Qwen3-4B after three epochs, GB300: [greedy speedup, tokens per round, sampling speedup, tokens per round].
  epochs: { "JumpSpec": [4.74, 6.75, 3.40, 5.22], "DSpine": [4.65, 6.23, 3.38, 4.88], "DFlash 2": [4.52, 6.20, 3.30, 4.86] },
  // Qwen3-4B, H100, greedy: [name, zero-based layers used, tokens per round, speedup].
  placement: { layers: 36, rows: [
    ["First half",  function (i) { return i < 18; }, 3.77, 2.41],
    ["Middle half", function (i) { return i >= 9 && i < 27; }, 5.43, 3.43],
    ["Alternating", function (i) { return i % 2 === 1; }, 5.46, 3.46],
    ["Last half",   function (i) { return i >= 18; }, 6.29, 3.98]
  ] },
  // Paper figure data, greedy decoding on an H200.
  // 1 = no setting of the method beat autoregressive decoding.
  batch: { x: [1, 2, 8, 32, 64, 128], series: {
    "JumpSpec":  [4.0937, 3.4927, 2.9951, 2.1705, 1.6928, 1.46],
    "DSpark":    [3.3391, 3.1598, 2.7536, 2.1717, 1.6986, 1.38],
    "DSpine":    [3.8643, 3.4079, 2.7991, 1.8547, 1.3900, 1.0000],
    "DFlash 2":  [3.8147, 3.3576, 2.6182, 1.9038, 1.4537, 1.12],
    "SoloSpec":  [2.7050, 2.6537, 1.6997, 1.0000, 1.0000, 1.0000],
    "DFlash":    [3.5929, 3.0664, 2.7140, 2.0263, 1.4798, 1.20],
    "Domino":    [3.4004, 3.0400, 2.4609, 1.9232, 1.5040, 1.14],
    "EAGLE-3":   [2.3670, 2.2229, 1.7178, 1.5179, 1.2481, 1.0000],
    "FlexDraft": [3.0218, 2.5019, 2.2214, 1.3569, 1.0000, 1.0000] } },
  context: { x: [1, 2, 4, 8, 16, 32], series: {
    "JumpSpec":  [2.78, 2.63, 2.49, 2.41, 2.32, 2.25],
    "DSpark":    [2.31, 2.19, 2.10, 2.04, 1.94, 1.93],
    "DSpine":    [2.43, 2.27, 2.11, 2.03, 1.91, 1.93],
    "DFlash 2":  [2.38, 2.22, 2.08, 2.00, 1.89, 1.92],
    "SoloSpec":  [2.13, 2.05, 1.85, 1.77, 1.64, 1.45],
    "DFlash":    [2.28, 2.14, 2.02, 1.94, 1.83, 1.80],
    "Domino":    [2.15, 2.01, 1.88, 1.81, 1.71, 1.69],
    "EAGLE-3":   [1.91, 1.64, 1.54, 1.42, 1.32, 1.16],
    "FlexDraft": [2.07, 1.88, 1.86, 1.03, 0.83, 0.75] } }
};
