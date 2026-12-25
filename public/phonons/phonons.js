// SPDX-FileCopyrightText: Donovan Worrell
//
// SPDX-License-Identifier: Apache-2.0
//
// Donovan's computational model of the paper, in 16 views. The formulas are the
// ones in the Wolfram notebook that goes with it. Energies are in units of the
// bare phonon frequency, with S = 1/2. Nothing is fitted to a real material.
"use strict";

const VIEWS = [
  {"title": "Scope and effective model", "plain": "This is the crystal: one magnetic atom in the middle and six oxygen atoms around it. The model starts from the crystal’s own symmetry.", "note": "Paper section I-II, Eq. (1). QED is historical context. The crystal Hamiltonian requires local-doublet, exchange and symmetry information; it is not derived from gauge invariance here.", "math": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\"><msub><mi>ℒ</mi><mi>QED</mi></msub><mo>=</mo><mo>−</mo><mfrac><mrow><mn>1</mn></mrow><mrow><mn>4</mn></mrow></mfrac><msub><mi>F</mi><mi>μν</mi></msub><msup><mi>F</mi><mrow><mi>μ</mi><mi>ν</mi></mrow></msup><mo>+</mo><mover><mi>ψ</mi><mo>¯</mo></mover><mo>(</mo><mi>i</mi><msup><mi>γ</mi><mi>μ</mi></msup><msub><mi>D</mi><mi>μ</mi></msub><mo>−</mo><mi>m</mi><mo>)</mo><mi>ψ</mi></math>", "spoken": "Equation one: the Q E D Lagrangian is background context. It does not derive the crystal Hamiltonian."},
  {"title": "Thermal trace and periodic paths", "plain": "Heat makes many histories possible at once. Each loop here is one of them, and every loop ends where it began.", "note": "Paper section III, Eq. (2). The plotted periodic paths are illustrative bosonic configurations, not Monte Carlo samples. Imaginary time is not physical time. Periodic closure enforces a trace, not classical dynamics.", "math": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\"><msub><mi>Z</mi><mi>β</mi></msub><mo>=</mo><mi>Tr</mi><msup><mi>e</mi><mrow><mo>−</mo><mi>β</mi><mi>H</mi></mrow></msup><mo>=</mo><msub><mo>∫</mo><mtext>periodic</mtext></msub><mi>𝒟φ</mi><msup><mi>e</mi><mrow><mo>−</mo><mfrac><mrow><msub><mi>S</mi><mi>E</mi></msub></mrow><mrow><mi>ℏ</mi></mrow></mfrac></mrow></msup></math>", "spoken": "Z sub beta equals the trace of e to the minus beta H, represented by an integral over periodic bosonic field configurations weighted by e to the minus S E divided by h bar."},
  {"title": "Quadrupoles and octupoles", "plain": "An ordinary magnet is like an arrow. These shapes are what is left when there is no arrow. Choose the octupole to see the hidden one.", "note": "Paper section IV and VI. This surface is a polynomial in angular-momentum direction space: quadrupoles are quadratic, the octupole is cubic. It is not a charge-density or real-space orbital plot. J is axial under inversion. Time reversal changes J to -J.", "math": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\"><msub><mi>τ</mi><mi>x</mi></msub><mo>∼</mo><msup><msub><mi>J</mi><mi>x</mi></msub><mn>2</mn></msup><mo>−</mo><msup><msub><mi>J</mi><mi>y</mi></msub><mn>2</mn></msup><mspace width=\"1.2em\"/><msub><mi>τ</mi><mi>z</mi></msub><mo>∼</mo><mn>3</mn><msup><msub><mi>J</mi><mi>z</mi></msub><mn>2</mn></msup><mo>−</mo><msup><mi>J</mi><mn>2</mn></msup><mspace width=\"1.2em\"/><msub><mi>τ</mi><mi>y</mi></msub><mo>∼</mo><mtext>sym</mtext><mo>(</mo><msub><mi>J</mi><mi>x</mi></msub><msub><mi>J</mi><mi>y</mi></msub><msub><mi>J</mi><mi>z</mi></msub><mo>)</mo></math>", "spoken": "Tau x goes as J x squared minus J y squared. Tau z goes as three J z squared minus J squared. Tau y goes as the symmetrized product of J x, J y and J z."},
  {"title": "Two real Eg displacement patterns", "plain": "The cage can stretch in two different ways. Press Play and watch every atom slide in and out on its own straight line.", "note": "Paper section IV. Ideal six-ligand octahedron: normalized radial Eg basis X=(1,-1,0)/2, Z=(-1,-1,2)/√12. Opposite ligands move oppositely along their bonds. This is a symmetry construction, not a material-specific eigenvector calculation.", "math": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\"><msub><mi>e</mi><mi>x</mi></msub><mo>=</mo><mfrac><mrow><mo>(</mo><mn>1</mn><mo>,</mo><mo>−</mo><mn>1</mn><mo>,</mo><mn>0</mn><mo>)</mo></mrow><mn>2</mn></mfrac><mo>,</mo><msub><mi>e</mi><mi>z</mi></msub><mo>=</mo><mfrac><mrow><mo>(</mo><mo>−</mo><mn>1</mn><mo>,</mo><mo>−</mo><mn>1</mn><mo>,</mo><mn>2</mn><mo>)</mo></mrow><msqrt><mn>12</mn></msqrt></mfrac></math>", "spoken": "The first basis pattern is one, minus one, zero, divided by two. The second is minus one, minus one, two, divided by the square root of twelve."},
  {"title": "Hamiltonian and allowed vertex", "plain": "The hidden magnetism cannot push on the atoms directly. The rules of time reversal forbid it. Only the four-lobed quadrupoles can.", "note": "Paper equation (3)-(4). H=Hsp+Hph+Hsp-ph; Hsp-ph=-λ(Qx τₓ+Qz τ𝓏). Q and quadrupoles are time-even. τᵧ is time-odd, so a direct linear Q τᵧ vertex is excluded in this setting.", "math": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\"><msub><mi>H</mi><mi>sp−ph</mi></msub><mo>=</mo><mo>−</mo><mi>λ</mi><mo>(</mo><msub><mi>Q</mi><mi>x</mi></msub><msub><mi>τ</mi><mi>x</mi></msub><mo>+</mo><msub><mi>Q</mi><mi>z</mi></msub><msub><mi>τ</mi><mi>z</mi></msub><mo>)</mo></math>", "spoken": "The interaction equals minus lambda, times Q x tau x plus Q z tau z."},
  {"title": "Connected second-order response", "plain": "So the hidden order works through a go-between. It takes two pushes, one after the other, for the vibration to feel it.", "note": "Paper section V. -log ⟨exp(−Sint)⟩ = ⟨Sint⟩ - (⟨Sint²⟩-⟨Sint⟩²)/2 + ... . The connected two-vertex quadrupole correlator supplies the quadratic kernel. The first cumulant shifts equilibrium; the second produces self-energy.", "math": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\"><msub><mi>S</mi><mi>eff</mi></msub><mo>=</mo><msub><mi>S</mi><mi>ph</mi></msub><mo>+</mo><mo>⟨</mo><msub><mi>S</mi><mi>int</mi></msub><mo>⟩</mo><mo>−</mo><mfrac><mrow><mn>1</mn></mrow><mrow><mn>2</mn></mrow></mfrac><mo>(</mo><mo>⟨</mo><msubsup><mi>S</mi><mi>int</mi><mn>2</mn></msubsup><mo>⟩</mo><mo>−</mo><msup><mrow><mo>⟨</mo><msub><mi>S</mi><mi>int</mi></msub><mo>⟩</mo></mrow><mn>2</mn></msup><mo>)</mo><mo>+</mo><mi>O</mi><mo>(</mo><msup><mi>λ</mi><mn>3</mn></msup><mo>)</mo></math>", "spoken": "The effective action is the phonon action plus the mean interaction, minus one half times the connected second-order interaction correlator, plus terms of order lambda cubed."},
  {"title": "Self-energy and domain reversal", "plain": "Think of this as a correction to the springs between the atoms. Flip the domain and part of the correction changes sign.", "note": "Paper equation (5)-(6). Σ=2 λ²/(z²-4h²) {{2h,-2isz},{2isz,2h}}, with S=1/2. The real/imaginary entries use z=ω+i γ. Reversing s flips the off-diagonal entries. γ is phenomenological broadening.", "math": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\"><msub><mi>Σ</mi><mi>s</mi></msub><mo>=</mo><mfrac><mrow><mn>2</mn><msup><mi>λ</mi><mn>2</mn></msup></mrow><mrow><msup><mi>z</mi><mn>2</mn></msup><mo>−</mo><mn>4</mn><msup><mi>h</mi><mn>2</mn></msup></mrow></mfrac><mo>(</mo><mtable><mtr><mtd><mn>2</mn><mi>h</mi></mtd><mtd><mo>−</mo><mn>2</mn><mi>i</mi><mi>s</mi><mi>z</mi></mtd></mtr><mtr><mtd><mn>2</mn><mi>i</mi><mi>s</mi><mi>z</mi></mtd><mtd><mn>2</mn><mi>h</mi></mtd></mtr></mtable><mo>)</mo></math>", "spoken": "Sigma sub s equals two lambda squared, divided by z squared minus four h squared, times a two by two matrix. The diagonal entries are two h. The upper right is minus two i s z. The lower left is plus two i s z."},
  {"title": "Complex modes, straight atomic paths", "plain": "The two stretches now take turns, a quarter step apart. The pattern goes around, but no atom does.", "note": "Paper equation (7). q=(1,ip)/√2, p=±1. Real displacements are Re[(ex+ip ez) exp(-it)]/√2. Each ligand moves along one fixed bond: u × du/dt=0 individually. A circle in Q-coordinate space is not an atomic orbit.", "math": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\"><msub><mi>Q</mi><mi>p</mi></msub><mo>=</mo><mfrac><mrow><msub><mi>Q</mi><mi>x</mi></msub><mo>+</mo><mi>i</mi><mi>p</mi><msub><mi>Q</mi><mi>z</mi></msub></mrow><msqrt><mn>2</mn></msqrt></mfrac></math>", "spoken": "Q p equals Q x plus i p Q z, divided by the square root of two. The sign p is plus one or minus one."},
  {"title": "Threefold rotation and PAM", "plain": "Turn the crystal by a third of a turn. The pattern looks the same, only earlier or later. The gold outlines show the turned shape.", "note": "Paper section VI. Active +120 degree rotation about [111] sends x to y to z. In our Eg basis D={{-1/2,√3/2},{-√3/2,-1/2}}. D vₚ=exp(ip 2π/3)vₚ. The rotated instantaneous shape is a phase shift, not a movie of atoms rotating about [111].", "math": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\"><msubsup><mi>C</mi><mn>3</mn><mrow><mo>[</mo><mn>111</mn><mo>]</mo></mrow></msubsup><msup><mi>Q</mi><mo>±</mo></msup><mo>=</mo><msup><mi>e</mi><mrow><mo>±</mo><mi>i</mi><mn>2</mn><mi>π</mi><mo>/</mo><mn>3</mn></mrow></msup><msup><mi>Q</mi><mo>±</mo></msup></math>", "spoken": "A threefold rotation about the chosen cubic one-one-one axis multiplies Q plus and Q minus by opposite complex phase factors, e to plus or minus i two pi over three."},
  {"title": "Exact poles and weak-coupling estimate", "plain": "The two patterns now ring at slightly different notes. Move the sliders to pull the notes apart.", "note": "Paper appendix A. Find the phonon-like root near 1 of (1-w)(w²-4h²)-4 λ²(h+p s w)=0. Reject self-energy singularities. Compare with δₚ=-4 λ²(h+p s)/(1-4h²); splitting approximately 8 λ²/abs(1-4h²). Controls stay far from 2h=1.", "math": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\"><mi>ΔΩ</mi><mo>≈</mo><mfrac><mrow><mn>8</mn><msup><mi>λ</mi><mn>2</mn></msup></mrow><mrow><mo>|</mo><mn>1</mn><mo>−</mo><mn>4</mn><msup><mi>h</mi><mn>2</mn></msup><mo>|</mo></mrow></mfrac></math>", "spoken": "The splitting is about eight lambda squared, divided by the size of one minus four h squared."},
  {"title": "Raman tensors in the [111] frame", "plain": "Light comes in along the corner-to-corner line. This view sets up how the crystal answers to twisted light.", "note": "Paper section VII. U has rows (1,-1,0)/√2, (1,1,-2)/√6, (1,1,1)/√3. R'=U R U^T. Ra=diag(√3,-√3,0), Rb=diag(-1,-1,2); common amplitude a=1. Rₚ'=(Ra'+ip Rb')/√2.", "math": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\"><msup><mi>R</mi><mo>′</mo></msup><mo>=</mo><mi>U</mi><mi>R</mi><msup><mi>U</mi><mi>𝖳</mi></msup><mspace width=\"1em\"/><msup><mi>R</mi><mo>′</mo></msup><mo>(</mo><msup><mi>Q</mi><mo>±</mo></msup><mo>)</mo><mo>=</mo><mfrac><mrow><msup><mi>R</mi><mo>′</mo></msup><mo>(</mo><msubsup><mi>E</mi><mi>g</mi><mi>a</mi></msubsup><mo>)</mo><mo>±</mo><mi>i</mi><msup><mi>R</mi><mo>′</mo></msup><mo>(</mo><msubsup><mi>E</mi><mi>g</mi><mi>b</mi></msubsup><mo>)</mo></mrow><mrow><msqrt><mn>2</mn></msqrt></mrow></mfrac></math>", "spoken": "R prime equals U R U transpose. The rotated tensor for Q plus or minus is the rotated E g a tensor plus or minus i times the rotated E g b tensor, all divided by the square root of two."},
  {"title": "Polarization-resolved spectrum", "plain": "Send in light that twists one way and look for light that twists the other way. Each choice picks out one note. Same twist in and out shows nothing.", "note": "Paper section VII. Fixed-frame Jones vectors e_c=(1,ic,0)/√2; intensity factor |e_out dagger Rₚ' e_in|². In this convention Q+ selects in=-, out=+ and Q- selects in=+, out=-. Both co-circular factors vanish. These are fixed optical-frame labels; propagation-referenced helicity reverses for the outgoing beam. Absolute intensity and frequency-dependent a are not fitted.", "math": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\"><msub><mi>I</mi><mi>p</mi></msub><mo>∝</mo><msup><mrow><mo>|</mo><msubsup><mi>e</mi><mtext>out</mtext><mo>†</mo></msubsup><msub><mi>R</mi><mi>p</mi></msub><msub><mi>e</mi><mtext>in</mtext></msub><mo>|</mo></mrow><mn>2</mn></msup></math>", "spoken": "The intensity of mode p is proportional to the squared size of e out dagger, times R p, times e in."},
  {"title": "Quadrupolar comparison", "plain": "Careful: quadrupoles can split the note too. Here both peaks show up in both crossed settings, so two peaks alone prove nothing.", "note": "Paper table 1. Illustrative real-mode comparison: choose a static real diagonal kernel perturbation ±d. Both real Eg modes have equal weight in each cross-circular channel. A frequency doublet alone cannot identify octupolar order. This comparison is not the source's full quadrupolar self-energy.", "math": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\"><msub><mi>Ω</mi><mi>±</mi></msub><mo>=</mo><mn>1</mn><mo>±</mo><mi>d</mi></math>", "spoken": "The two real modes sit at one plus d and one minus d."},
  {"title": "Averaging response versus inverse kernel", "plain": "Real crystals are not perfectly even. Averaging the answers is different from answering the average. Raise the field and the spread to pull the two curves apart.", "note": "Paper section III and V. Two illustrative positive field magnitudes h(1±r) with equal weights. Local response: ⟨K⁻¹⟩. Coherent response: ⟨K⟩⁻¹. They generally differ. r is field spread, not temperature; this is not a thermodynamic phase diagram or a Monte Carlo reproduction.", "math": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\"><mo>⟨</mo><msup><mi>K</mi><mrow><mo>−</mo><mn>1</mn></mrow></msup><mo>⟩</mo><mo>≠</mo><msup><mrow><mo>⟨</mo><mi>K</mi><mo>⟩</mo></mrow><mrow><mo>−</mo><mn>1</mn></mrow></msup></math>", "spoken": "The average of the inverse of K is not the same as the inverse of the average of K."},
  {"title": "Coherent pump-probe beating", "plain": "Pluck one stretch and the motion passes to the other, then back again, like two linked pendulums.", "note": "Paper section VIII B. Reduced two-phonon-mode propagation: exp(-γ t)[v+ v+ dagger exp(-i Ω+ t)+v- v- dagger exp(-i Ω- t)](1,0). Real coordinates yield a beating displacement; envelopes quantify transfer. This uses phonon-like poles with unit residues, not the full source pump-probe calculation.", "math": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\"><mi>Q</mi><mo>(</mo><mi>t</mi><mo>)</mo><mo>=</mo><mtext>Re</mtext><munder><mo>∑</mo><mi>p</mi></munder><msub><mi>v</mi><mi>p</mi></msub><msubsup><mi>v</mi><mi>p</mi><mo>†</mo></msubsup><msup><mi>e</mi><mrow><mo>−</mo><mi>i</mi><msub><mi>Ω</mi><mi>p</mi></msub><mi>t</mi></mrow></msup><mi>Q</mi><mo>(</mo><mn>0</mn><mo>)</mo></math>", "spoken": "Q at time t is the real part of a sum over both modes. Each mode turns at its own frequency."},
  {"title": "Device outlook and evidence boundary", "plain": "Two domains could stand for 0 and 1, and light could read them. Nobody has built that. The table shows what is still missing.", "note": "Paper section VIII and conclusion. The binary domains swap spectral ordering. This is a readout concept only. Writing, retention, spatial addressing, read disturbance, error rates and transduction efficiency/noise are unmodeled and need experiments. No simulated device performance is claimed.", "math": "<math xmlns=\"http://www.w3.org/1998/Math/MathML\" display=\"block\"><mtext>write</mtext><mo>→</mo><mtext>retain</mtext><mo>→</mo><mtext>resolve domain</mtext><mo>→</mo><mtext>read</mtext></math>", "spoken": "A proposed memory would require writing a domain, retaining it, resolving it spatially, and reading it reliably."},
];

{
  const $ = (id) => document.getElementById(id);
  const scene = $("view");
  const ctx = scene.getContext("2d");
  const chart = $("plot");
  const px = chart.getContext("2d");
  const BLUE = "#1e4099";
  const GREEN = "#4f7d17";
  const OLIVE = "#77723f";
  const INK = "#002069";
  const FAINT = "#8b97b8";
  const MODE = [BLUE, GREEN];
  const TAU = 2 * Math.PI;

  /* Which controls each view uses. The rest stay out of the way. */
  const CONTROLS = [
    "", "", "glyph domain", "mode", "mode", "mode", "domain lambda field gamma", "mode", "mode",
    "domain lambda field gamma", "inc out", "domain lambda field gamma inc out", "mode gamma inc out",
    "mode domain lambda field gamma spread", "lambda field gamma", "domain lambda inc out",
  ].map((names) => names.split(" "));
  const STILL = [0, 1, 2, 10, 15]; // views without motion
  const NO_CHART = [0, 2, 3, 4];

  let n = 7;
  let t = 0;
  let playing = false;
  let yaw = -0.65;
  let pitch = 0.38;
  let zoom = 1;
  let drag = null;
  let last = 0;
  let queued = false;

  /* ---------- The physics ---------- */
  const ex = [0.5, -0.5, 0];
  const ez = [-1, -1, 2].map((x) => x / Math.sqrt(12));
  const sites = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  const value = (id) => Number($(id).value);
  const settings = () => ({
    l: value("lambda"), h: value("field"), s: value("domain"), p: value("mode"),
    g: value("gamma"), r: value("spread"), ci: value("inc"), co: value("out"),
  });

  // Complex numbers are [real, imaginary].
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const scale = (a, k) => a.map((x) => x * k);
  const div = (a, b) => {
    const d = b[0] ** 2 + b[1] ** 2;
    return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d];
  };
  function kernel(w, h, l, s, p, g = 0) {
    if (l === 0) return [1 - w, -g];
    const z = [w, g];
    const below = add(mul(z, z), [-4 * h * h, 0]);
    const sigma = scale(div(add([h, 0], scale(z, p * s)), below), 4 * l * l);
    return add([1 - w, -g], scale(sigma, -1));
  }
  const response = (w, h, l, s, p, g) => div([1, 0], kernel(w, h, l, s, p, g));
  function pole(h, l, s, p) {
    let lo = 0.65;
    let hi = 1.25;
    for (let j = 0; j < 65; j++) {
      const mid = (lo + hi) / 2;
      if (kernel(mid, h, l, s, p)[0] > 0) lo = mid; else hi = mid;
    }
    return (lo + hi) / 2;
  }
  const weight = (p, ci, co) => (ci === -p && co === p ? 2 : 0);
  const poles = (a) => [pole(a.h, a.l, a.s, 1), pole(a.h, a.l, a.s, -1)];

  /* ---------- Words and tables ---------- */
  const fix = (x) => x.toFixed(5);
  const sign = (x) => (x > 0 ? "+" : "−");
  function table(caption, head, rows) {
    const cells = (row) => row.map((c, i) => (i ? `<td>${c}</td>` : `<th scope="row">${c}</th>`)).join("");
    return `<table><caption>${caption}</caption><thead><tr>${head.map((h) => (h ? `<th scope="col">${h}</th>` : "<td></td>")).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${cells(r)}</tr>`).join("")}</tbody></table>`;
  }
  function detail(a, ps) {
    const gap = Math.abs(ps[0] - ps[1]);
    const notes = () => table("Where the two notes sit", ["", "Q+", "Q−"], [
      ["Frequency, in Ω₀", fix(ps[0]), fix(ps[1])],
    ]) + `<p>They are ${fix(gap)} apart.${a.g > 0 ? ` That is ${(gap / (2 * a.g)).toFixed(1)} times the width of a peak.` : ""}</p>`;
    switch (n) {
      case 3: case 7: case 8:
        return table("Checks", ["Check", "Result"], [
          ["Each pattern has size one", "eₓ·eₓ = e𝓏·e𝓏 = 1"],
          ["The two patterns are independent", "eₓ·e𝓏 = 0"],
          ["Every atom moves on a line", "u × u̇ = 0"],
          ["A third of a turn", "phase exp(±2πi/3)"],
        ]);
      case 4:
        return table("Which couplings are allowed", ["Coupling", "Under time reversal", "Allowed?"], [
          ["Qₓτₓ and Q𝓏τ𝓏", "even × even", "Yes"], ["Qτᵧ", "even × odd", "No"],
        ]);
      case 6: {
        const z = [1, a.g];
        const front = scale(div([1, 0], add(mul(z, z), [-4 * a.h * a.h, 0])), 2 * a.l * a.l);
        const diagonal = scale(front, 2 * a.h);
        const off = mul(front, scale(mul([0, -1], z), 2 * a.s));
        const show = (c) => `${fix(c[0])} ${sign(c[1])} ${fix(Math.abs(c[1]))}i`;
        return table("Σ at ω = Ω₀", ["", "x", "z"], [
          ["x", show(diagonal), show(off)], ["z", show(scale(off, -1)), show(diagonal)],
        ]);
      }
      case 9: {
        const near = (p) => fix(1 - 4 * a.l * a.l * (a.h + p * a.s) / (1 - 4 * a.h * a.h));
        return notes() + table("Full answer and quick estimate", ["", "Full", "Estimate"], [
          ["Q+", fix(ps[0]), near(1)], ["Q−", fix(ps[1]), near(-1)],
          ["Splitting", fix(gap), fix(8 * a.l * a.l / Math.abs(1 - 4 * a.h * a.h))],
        ]);
      }
      case 10:
        return table("R′ for Q+, with a = 1", ["Row", "1", "2", "3"], [
          ["1", "−i/√2", "1/√2", "1"], ["2", "1/√2", "i/√2", "−i"], ["3", "1", "−i", "0"],
        ]) + "<p>R′ for Q− is the complex conjugate.</p>";
      case 11: case 12:
        return (n === 11 ? notes() : "") + table("How strongly each peak shows", ["Light in, light out", n === 11 ? "Q+" : "Pattern Qx", n === 11 ? "Q−" : "Pattern Qz"],
          [[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([i, o]) => [
            `${sign(i)} in, ${sign(o)} out`,
            n === 12 ? Number(i !== o) : weight(1, i, o), n === 12 ? Number(i !== o) : weight(-1, i, o),
          ]));
      case 14:
        return `<p>${gap > 1e-9 ? `The motion goes over and back once every ${(TAU / gap).toFixed(1)} units of time (1/Ω₀).` : "With no coupling, the motion never passes over."}</p>`;
      case 15:
        return table("What a memory would need", ["Need", "This model"], [
          ["Read a domain", "Predicts which note is higher"], ["Write, keep and find it", "Not modeled"],
          ["Errors, speed, size", "Not measured or predicted"], ["Pass on quantum states", "Needs a bigger model"],
        ]);
      default: return "";
    }
  }

  function update() {
    const a = settings();
    const ps = poles(a);
    const view = VIEWS[n];
    $("counter").textContent = `View ${n + 1} of ${VIEWS.length}`;
    $("steps").value = n;
    $("heading").textContent = view.title;
    $("summary").textContent = view.plain;
    $("math").innerHTML = view.math;
    $("spoken").textContent = view.spoken;
    $("note").textContent = view.note;
    $("prev").disabled = n === 0;
    $("next").disabled = n === VIEWS.length - 1;
    document.querySelectorAll("[data-control]").forEach((row) => { row.hidden = !CONTROLS[n].includes(row.dataset.control); });
    $("motion").hidden = STILL.includes(n);
    if (STILL.includes(n) && playing) toggle();
    const patterns = n === 3 || n === 12;
    $("mode").options[0].text = patterns ? "Qx" : "Q+";
    $("mode").options[1].text = patterns ? "Qz" : "Q−";
    ["lambda", "field", "gamma", "spread"].forEach((id) => { $(`${id}Out`).textContent = value(id).toFixed(3); });
    scene.setAttribute("aria-label", `${view.title}. ${view.plain}`);
    $("detail").innerHTML = detail(a, ps);
    $("chart").hidden = NO_CHART.includes(n);
    fit();
  }

  /* ---------- Drawing ---------- */
  function fit() {
    [[scene, ctx], [chart, px]].forEach(([canvas, pen]) => {
      const box = canvas.getBoundingClientRect();
      const d = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(box.width * d);
      canvas.height = Math.round(box.height * d);
      pen.setTransform(d, 0, 0, d, 0, 0);
    });
    if (!$("chart").hidden) plot(settings());
    redraw();
  }
  function redraw() {
    if (!queued) { queued = true; requestAnimationFrame(draw); }
  }
  function project(v) {
    const [x, y, z] = v;
    const w = scene.clientWidth;
    const h = scene.clientHeight;
    const across = x * Math.cos(yaw) - z * Math.sin(yaw);
    const back = x * Math.sin(yaw) + z * Math.cos(yaw);
    const depth = y * Math.sin(pitch) + back * Math.cos(pitch);
    const k = Math.min(w, h) * 0.27 * zoom / (1 + depth * 0.12);
    return [w / 2 + across * k, h * 0.5 - (y * Math.cos(pitch) - back * Math.sin(pitch)) * k, depth];
  }
  function line(a, b, color, width = 1, dash = []) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  function dot(p, r, color, ring) {
    ctx.beginPath();
    ctx.arc(p[0], p[1], r, 0, TAU);
    if (color) { ctx.fillStyle = color; ctx.fill(); }
    if (ring) { ctx.strokeStyle = ring; ctx.lineWidth = 2; ctx.stroke(); }
  }
  function label(text, x, y, color = INK, size = 16) {
    ctx.font = `${size}px "Atkinson Hyperlegible Next",Verdana,sans-serif`;
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
  }
  const caption = (text) => { $("sceneLabel").textContent = text; };

  function drawPaths() {
    caption("Four possible histories. Each closes on itself.");
    for (let j = 0; j < 4; j++) {
      let before = null;
      for (let k = 0; k <= 160; k++) {
        const u = k / 160;
        const bump = Math.sin(TAU * u + j) / (1 + j / 4) + 0.2 * Math.cos(2 * TAU * u - j);
        const r = 0.55 + 0.25 * j;
        const point = project([r * Math.cos(TAU * u), 0.35 * bump, r * Math.sin(TAU * u)]);
        if (before) line(before, point, MODE[j % 2], 2.5, j % 2 ? [6, 4] : []);
        before = point;
      }
    }
  }

  function drawMultipole(a) {
    const which = $("glyph").value;
    caption(which === "o" ? "The octupole: eight lobes, and time reversal flips it. Not a picture of electrons."
      : "A quadrupole: time reversal leaves it alone. Not a picture of electrons.");
    const strength = ([x, y, z]) => (which === "x" ? x * x - y * y : which === "z" ? (3 * z * z - 1) / 1.6 : a.s * 5 * x * y * z);
    const points = [];
    for (let i = 0; i < 2600; i++) { // an even spread of points over the sphere
      const z = 1 - (2 * i + 1) / 2600;
      const r = Math.sqrt(1 - z * z);
      const turn = i * 2.399963;
      const v = [r * Math.cos(turn), r * Math.sin(turn), z];
      const f = strength(v);
      points.push({ p: project(v.map((x) => x * (0.12 + 1.35 * Math.abs(f)))), f });
    }
    points.sort((p, q) => q.p[2] - p.p[2]).forEach(({ p, f }) => {
      const size = 3.1 - p[2] * 0.9;
      if (f > 0) dot(p, size, BLUE); else dot(p, size, "#8dc73f", GREEN);
    });
  }

  function draw(now) {
    queued = false;
    if (playing) {
      t = (t + Math.min(0.05, (now - last) / 1000) * (n === 14 ? 0.35 : 1.6)) % TAU;
      $("phase").value = t;
      $("phaseOut").textContent = t.toFixed(2);
      if (n === 14 || n === 7 || n === 8) plot(settings());
    }
    last = now;
    ctx.clearRect(0, 0, scene.clientWidth, scene.clientHeight);
    const a = settings();
    if (n === 1) { drawPaths(); return; }
    if (n === 2) { drawMultipole(a); return; }

    const ps = poles(a);
    let qx = Math.cos(t) / Math.SQRT2;
    let qz = a.p * Math.sin(t) / Math.SQRT2;
    if (STILL.includes(n)) { qx = 0; qz = 0; }
    if (n === 3 || n === 12) { qx = a.p === 1 ? Math.cos(t) : 0; qz = a.p === -1 ? Math.cos(t) : 0; }
    if (n === 14) {
      const time = 40 * t;
      const fade = Math.exp(-a.g * time);
      qx = fade * (Math.cos(ps[0] * time) + Math.cos(ps[1] * time)) / 2;
      qz = fade * (Math.sin(ps[0] * time) - Math.sin(ps[1] * time)) / 2;
    }
    caption(n === 8 ? "Gold outlines show the shape after a third of a turn."
      : n === 15 ? `Domain ${sign(a.s)}1. Light would read it as ${a.s > 0 ? "one" : "the other"} of two values.`
        : "Six oxygen atoms around one magnetic atom. Movement is enlarged.");

    const atoms = sites.map((r) => {
      const axis = r.findIndex((x) => x !== 0);
      const move = 0.8 * (qx * ex[axis] + qz * ez[axis]);
      return { r, axis, move, p: project(r.map((x) => x * (1 + move))) };
    });
    // The cage: every pair of neighbours, then each atom's own straight track.
    atoms.forEach((one, i) => atoms.slice(i + 1).forEach((two) => {
      if (one.axis !== two.axis) line(one.p, two.p, FAINT, 1, [3, 5]);
    }));
    atoms.forEach(({ r, p }) => {
      line(project(r.map((x) => x * 0.55)), project(r.map((x) => x * 1.5)), INK, 1.5);
      line(project([0, 0, 0]), p, INK, 1);
    });
    if (n === 8 || n === 10 || n === 11) {
      line(project([-1, -1, -1]), project([1, 1, 1]), OLIVE, 3);
      const tip = project([1, 1, 1]);
      label("[111]", tip[0] + 8, tip[1], OLIVE);
    }
    const middle = { p: project([0, 0, 0]), middle: true };
    [...atoms, middle].sort((one, two) => two.p[2] - one.p[2]).forEach((atom) => {
      if (atom.middle) { dot(atom.p, 20 * zoom, "#fffdf7", INK); dot(atom.p, 11 * zoom, OLIVE); return; }
      const out = atom.move >= 0;
      dot(atom.p, (15 + 9 * atom.move) * zoom, out ? BLUE : "#8dc73f", out ? BLUE : INK);
      label(`${"xyz"[atom.axis]}${sign(atom.r[atom.axis])}`, atom.p[0] + 22 * zoom, atom.p[1] + 6);
    });
    if (n === 8) {
      const turned = t + a.p * TAU / 3;
      const gx = Math.cos(turned) / Math.SQRT2;
      const gz = a.p * Math.sin(turned) / Math.SQRT2;
      atoms.forEach(({ r, axis }) => dot(project(r.map((x) => x * (1 + 0.8 * (gx * ex[axis] + gz * ez[axis])))), 20 * zoom, null, OLIVE));
    }
    if (playing) redraw();
  }

  function plot(a) {
    const ps = poles(a);
    const w = chart.clientWidth;
    const h = chart.clientHeight;
    px.clearRect(0, 0, w, h);
    let from = 0.85;
    let to = 1.15;
    let names = ["Q+", "Q−"];
    let curves;
    let words;
    let marker = null;
    if (n === 1) {
      [from, to] = [0, 1];
      names = ["one history", "another"];
      curves = [(x) => Math.sin(TAU * x + 1) + 0.2 * Math.cos(2 * TAU * x), (x) => 0.8 * Math.sin(TAU * x + 2)];
      words = "Two histories, drawn flat. Each ends at the height where it began. Across: imaginary time.";
    } else if (n === 7 || n === 8) {
      [from, to] = [0, TAU];
      names = ["Qx", "Qz"];
      curves = [(x) => Math.cos(x) / Math.SQRT2, (x) => a.p * Math.sin(x) / Math.SQRT2];
      words = "The two stretches take turns, a quarter step apart. Across: phase.";
      marker = t;
    } else if (n === 14) {
      [from, to] = [0, 40 * TAU];
      names = ["Qx", "Qz"];
      curves = [(x) => Math.exp(-2 * a.g * x) * Math.cos((ps[0] - ps[1]) * x / 2) ** 2, (x) => Math.exp(-2 * a.g * x) * Math.sin((ps[0] - ps[1]) * x / 2) ** 2];
      words = "How much motion each stretch has. It passes back and forth while it fades. Across: time in 1/Ω₀.";
      marker = 40 * t;
    } else if (n === 13) {
      const fields = [a.h * (1 - a.r), a.h * (1 + a.r)];
      names = ["average of answers", "answer to average"];
      curves = [
        (x) => (response(x, fields[0], a.l, a.s, a.p, a.g)[1] + response(x, fields[1], a.l, a.s, a.p, a.g)[1]) / TAU,
        (x) => div([1, 0], scale(add(kernel(x, fields[0], a.l, a.s, a.p, a.g), kernel(x, fields[1], a.l, a.s, a.p, a.g)), 0.5))[1] / Math.PI,
      ];
      words = "Two field strengths, combined in two ways. Across: frequency in Ω₀.";
    } else if (n === 12) {
      const lit = Number(a.ci !== a.co);
      names = ["Qx", "Qz"];
      curves = [0.965, 1.035].map((at) => (x) => lit * a.g / Math.PI / ((x - at) ** 2 + a.g * a.g));
      words = lit ? "Both peaks show, whichever way the light twists. Across: frequency in Ω₀." : "Same twist in and out: no peaks.";
    } else {
      const polarized = n === 10 || n === 11 || n === 15;
      curves = [1, -1].map((p) => (x) => (polarized ? weight(p, a.ci, a.co) : 1) * response(x, a.h, a.l, a.s, p, a.g)[1] / Math.PI);
      const seen = a.ci === a.co ? "Same twist in and out: no peaks." : `Only Q${sign(a.co)} shows, at ${ps[a.co > 0 ? 0 : 1].toFixed(3)}.`;
      words = `${polarized ? seen : `Two peaks: Q+ at ${ps[0].toFixed(3)} and Q− at ${ps[1].toFixed(3)}.`} Across: frequency in Ω₀.`;
    }
    const data = curves.map((f) => Array.from({ length: 501 }, (_, j) => {
      const x = from + (to - from) * j / 500;
      return [x, f(x)];
    }));
    const heights = data.flat().map((point) => point[1]);
    const low = Math.min(0, ...heights) * 1.15;
    const high = Math.max(0.01, ...heights) * 1.1;
    const X = (x) => 12 + (x - from) / (to - from) * (w - 24);
    const Y = (y) => h - 34 - (y - low) / (high - low) * (h - 74);
    px.strokeStyle = INK;
    px.lineWidth = 1;
    px.setLineDash([]);
    px.beginPath();
    px.moveTo(12, Y(0));
    px.lineTo(w - 12, Y(0));
    px.stroke();
    px.font = '15px "Atkinson Hyperlegible Next",Verdana,sans-serif';
    px.fillStyle = INK;
    [0, 0.5, 1].forEach((k) => {
      px.textAlign = ["left", "center", "right"][k * 2];
      px.fillText((from + (to - from) * k).toFixed(to > 10 ? 0 : 2), X(from + (to - from) * k), h - 8);
    });
    px.textAlign = "left";
    data.forEach((points, j) => {
      px.strokeStyle = MODE[j];
      px.lineWidth = 3;
      px.setLineDash(j ? [9, 5] : []);
      px.beginPath();
      points.forEach(([x, y], k) => (k ? px.lineTo(X(x), Y(y)) : px.moveTo(X(x), Y(y))));
      px.stroke();
      const left = 12 + j * w / 2;
      px.beginPath();
      px.moveTo(left, 14);
      px.lineTo(left + 34, 14);
      px.stroke();
      px.fillText(names[j], left + 42, 19);
    });
    if (marker !== null) {
      px.strokeStyle = OLIVE;
      px.lineWidth = 2;
      px.setLineDash([]);
      px.beginPath();
      px.moveTo(X(marker), 30);
      px.lineTo(X(marker), h - 30);
      px.stroke();
    }
    if ($("plotText").textContent !== words) $("plotText").textContent = words;
  }

  /* ---------- Controls ---------- */
  function toggle() {
    playing = !playing;
    $("play").textContent = playing ? "Pause" : "Play";
    last = performance.now();
    redraw();
  }
  function go(to) {
    n = Math.max(0, Math.min(VIEWS.length - 1, to));
    voice.pause();
    t = 0;
    $("phase").value = 0;
    $("phaseOut").textContent = "0.00";
    update();
  }
  VIEWS.forEach((view, i) => $("steps").add(new Option(`${i + 1}. ${view.title}`, i)));
  $("prev").addEventListener("click", () => go(n - 1));
  $("next").addEventListener("click", () => go(n + 1));
  $("steps").addEventListener("change", () => go(value("steps")));
  $("play").addEventListener("click", toggle);
  document.querySelectorAll("[data-control] :is(select,input)").forEach((input) => input.addEventListener("input", update));
  $("phase").addEventListener("input", () => {
    t = value("phase");
    $("phaseOut").textContent = t.toFixed(2);
    if (!$("chart").hidden) plot(settings());
    redraw();
  });

  // Every way to turn the model by dragging also has a button.
  const TURN = {
    left: () => { yaw -= 0.25; }, right: () => { yaw += 0.25; },
    up: () => { pitch = Math.min(1.3, pitch + 0.2); }, down: () => { pitch = Math.max(-1.3, pitch - 0.2); },
    closer: () => { zoom = Math.min(1.8, zoom * 1.2); }, farther: () => { zoom = Math.max(0.55, zoom / 1.2); },
  };
  document.querySelectorAll("[data-view]").forEach((button) => button.addEventListener("click", () => { TURN[button.dataset.view](); redraw(); }));
  scene.addEventListener("pointerdown", (e) => { drag = [e.clientX, e.clientY, yaw, pitch]; scene.setPointerCapture(e.pointerId); });
  scene.addEventListener("pointermove", (e) => {
    if (!drag) return;
    yaw = drag[2] + (e.clientX - drag[0]) * 0.008;
    pitch = Math.max(-1.3, Math.min(1.3, drag[3] + (e.clientY - drag[1]) * 0.008));
    redraw();
  });
  ["pointerup", "pointercancel"].forEach((name) => scene.addEventListener(name, () => { drag = null; }));

  /* One recording per view, in the same voice as the film and the explanation. */
  const voice = new Audio();
  voice.preload = "none";
  let version = "v=4";
  $("speech").hidden = false;
  $("speak").addEventListener("click", () => {
    voice.src = `voice/view-${n + 1}.mp3?${version}`;
    voice.defaultPlaybackRate = value("rate"); // loading resets the speed to this
    voice.playbackRate = value("rate");
    $("heard").textContent = "";
    voice.play().catch((error) => {
      if (error.name === "AbortError") return;
      version = `again=${Date.now()}`; // a browser can keep a "not found" answer
      $("heard").textContent = "The sound could not start. Please press Read aloud again. The same words are written above.";
    });
  });
  $("rate").addEventListener("change", () => { voice.playbackRate = value("rate"); });
  $("hush").addEventListener("click", () => voice.pause());

  document.querySelector(".model").hidden = false;
  new ResizeObserver(fit).observe(scene);
  update();
  document.fonts.ready.then(fit);
}
