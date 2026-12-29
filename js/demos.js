/* ==========================================================================
   Mackey-SE(3)-RoPE Interactive Demo Engines & UI Controller
   1. 3D Spherical D-Design & Phase Simulator (Octa6 / Icosa12 / Lebedev26)
   2. BF16 / FP8 / INT8 Schematic Scaling Lab (Proposition 1)
   3. Real-World CAST/GNM Campus Navigation Interactive BEV Inspector
   ========================================================================== */

(function () {
  "use strict";

  // ------------------------------------------------------------------------
  // 0. Site Config Binding, Tabs, Lightbox, BibTeX Copy
  // ------------------------------------------------------------------------
  function initSiteMeta() {
    const cfg = window.SITE_CONFIG || {};
    const links = cfg.links || {};
    const isPlaceholder = cfg.isPlaceholderLinks !== false;
    const map = {
      "btn-arxiv": links.arxiv,
      "btn-pdf": links.pdf,
      "btn-code": links.code,
      "btn-lean": links.lean
    };

    Object.entries(map).forEach(([id, url]) => {
      const el = document.getElementById(id);
      if (!el) return;
      const hasLiveUrl = !isPlaceholder && typeof url === "string" && url.trim().length > 0 && url !== "#";
      if (hasLiveUrl) {
        el.setAttribute("href", url);
        if (url.startsWith("http")) {
          el.setAttribute("target", "_blank");
          el.setAttribute("rel", "noopener noreferrer");
        }
      } else {
        el.removeAttribute("href");
        el.setAttribute("aria-disabled", "true");
        el.classList.add("btn-disabled");
        el.classList.remove("btn-primary");
        if (!el.querySelector(".btn-soon-tag")) {
          const tag = document.createElement("span");
          tag.className = "btn-soon-tag";
          tag.textContent = "Soon";
          el.appendChild(tag);
        }
        el.addEventListener("click", (e) => e.preventDefault());
      }
    });

    const bibEl = document.getElementById("bibtex-code");
    if (bibEl && cfg.bibtex) {
      bibEl.textContent = cfg.bibtex;
    }

    const hint = document.getElementById("placeholder-hint");
    if (hint && !isPlaceholder) {
      hint.style.display = "none";
    }
    const bibNotice = document.getElementById("bibtex-placeholder-note");
    if (bibNotice && !isPlaceholder) {
      bibNotice.style.display = "none";
    }
  }

  function initTabs() {
    const btns = document.querySelectorAll(".tab-btn");
    btns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const group = btn.dataset.tabGroup;
        const target = btn.dataset.tabTarget;
        document.querySelectorAll(`.tab-btn[data-tab-group="${group}"]`).forEach((b) => {
          b.classList.toggle("active", b === btn);
        });
        document.querySelectorAll(`.tab-panel[data-tab-group="${group}"]`).forEach((p) => {
          p.classList.toggle("active", p.id === target);
        });
      });
    });
  }

  function initLightbox() {
    const lb = document.getElementById("lightbox");
    const lbImg = document.getElementById("lightbox-img");
    const lbCap = document.getElementById("lightbox-cap");
    const lbClose = document.getElementById("lightbox-close");
    if (!lb || !lbImg) return;

    let lastFocused = null;

    function openLightbox(img, captionText) {
      lastFocused = document.activeElement;
      lbImg.src = img.src;
      lbImg.alt = img.alt || "";
      lbCap.textContent = captionText || img.alt || "";
      lb.classList.add("open");
      if (lbClose) lbClose.focus();
    }

    function closeLightbox() {
      lb.classList.remove("open");
      if (lastFocused && typeof lastFocused.focus === "function") {
        lastFocused.focus();
      }
    }

    document.querySelectorAll(".figure-img-wrap").forEach((wrap) => {
      wrap.setAttribute("tabindex", "0");
      wrap.setAttribute("role", "button");
      wrap.setAttribute("aria-label", "Enlarge figure");

      const trigger = () => {
        const img = wrap.querySelector("img");
        if (!img) return;
        const cleanCap = wrap.dataset.caption || img.alt || "";
        openLightbox(img, cleanCap);
      };

      wrap.addEventListener("click", trigger);
      wrap.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          trigger();
        }
      });
    });

    if (lbClose) lbClose.addEventListener("click", closeLightbox);
    lb.addEventListener("click", (e) => {
      if (e.target === lb) closeLightbox();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && lb.classList.contains("open")) closeLightbox();
    });
  }

  function initCopyBibtex() {
    const btn = document.getElementById("copy-bibtex-btn");
    const code = document.getElementById("bibtex-code");
    if (!btn || !code) return;

    btn.addEventListener("click", async () => {
      let ok = false;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(code.textContent);
          ok = true;
        }
      } catch {
        ok = false;
      }
      if (!ok) {
        try {
          const range = document.createRange();
          range.selectNodeContents(code);
          const sel = window.getSelection();
          sel.removeAllRanges();
          sel.addRange(range);
          ok = document.execCommand("copy");
          sel.removeAllRanges();
        } catch {
          ok = false;
        }
      }
      btn.textContent = ok ? "Copied!" : "Select & Copy Manually";
      setTimeout(() => (btn.textContent = "Copy BibTeX"), 2000);
    });
  }

  // ------------------------------------------------------------------------
  // 1. Interactive Demo 1: 3D Spherical D-Design & Phase Simulator
  // ------------------------------------------------------------------------
  function buildSphericalDesigns() {
    const phi = (1 + Math.sqrt(5)) / 2;
    const norm = (v) => {
      const l = Math.hypot(v[0], v[1], v[2]);
      return [v[0] / l, v[1] / l, v[2] / l];
    };

    // Octa6: equal-weight spherical 3-design (3 antipodal pairs, w_m = 1/6)
    const octaHalf = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    const octa6 = octaHalf.concat(octaHalf.map((v) => [-v[0], -v[1], -v[2]]));
    const octaW = new Array(6).fill(1 / 6);

    // Icosa12: equal-weight spherical 5-design (6 antipodal pairs, w_m = 1/12)
    const icosaHalf = [
      norm([0, 1, phi]), norm([0, -1, phi]),
      norm([1, phi, 0]), norm([-1, phi, 0]),
      norm([phi, 0, 1]), norm([phi, 0, -1])
    ];
    const icosa12 = icosaHalf.concat(icosaHalf.map((v) => [-v[0], -v[1], -v[2]]));
    const icosaW = new Array(12).fill(1 / 12);

    // Lebedev26: weighted degree-7 cubature rule (13 antipodal pairs)
    // Weights: 6 axial (1/21), 12 edge-midpoints (4/105), 8 cube corners (9/280); sum = 1.0
    const lebHalf = [
      [1, 0, 0], [0, 1, 0], [0, 0, 1],
      norm([1, 1, 0]), norm([1, -1, 0]), norm([1, 0, 1]),
      norm([1, 0, -1]), norm([0, 1, 1]), norm([0, 1, -1]),
      norm([1, 1, 1]), norm([1, 1, -1]), norm([1, -1, 1]), norm([-1, 1, 1])
    ];
    const lebHalfW = [
      1 / 21, 1 / 21, 1 / 21,
      4 / 105, 4 / 105, 4 / 105, 4 / 105, 4 / 105, 4 / 105,
      9 / 280, 9 / 280, 9 / 280, 9 / 280
    ];
    const lebedev26 = lebHalf.concat(lebHalf.map((v) => [-v[0], -v[1], -v[2]]));
    const lebW = lebHalfW.concat(lebHalfW);

    return {
      octa6: { name: "Octa6", kind: "Equal-weight 3-design", D: 3, M: 6, p: 2, kvMap: "4D -> 6D", nodes: octa6, weights: octaW },
      icosa12: { name: "Icosa12", kind: "Equal-weight 5-design", D: 5, M: 12, p: 4, kvMap: "4D -> 12D", nodes: icosa12, weights: icosaW },
      lebedev26: { name: "Lebedev26", kind: "Weighted degree-7 quadrature", D: 7, M: 26, p: 6, kvMap: "4D -> 26D", nodes: lebedev26, weights: lebW }
    };
  }

  function initSphereDemo() {
    const canvas = document.getElementById("sphere-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const designs = buildSphericalDesigns();

    // Shared normalized translation direction used for BOTH phase calculation and visual arrow
    const rawDir = [0.95, 0.25, 0.18];
    const rawLen = Math.hypot(rawDir[0], rawDir[1], rawDir[2]);
    const tUnit = [rawDir[0] / rawLen, rawDir[1] / rawLen, rawDir[2] / rawLen];

    let state = {
      designKey: "icosa12",
      dist: 50,     // meters
      kappa: 0.25,  // rad/m
      yaw: 0.55,
      pitch: 0.35,
      autoRotate: true,
      dragging: false,
      lastX: 0,
      lastY: 0,
      rafId: null
    };

    const distSlider = document.getElementById("sphere-dist");
    const kappaSlider = document.getElementById("sphere-kappa");
    const distVal = document.getElementById("sphere-dist-val");
    const kappaVal = document.getElementById("sphere-kappa-val");
    const autoBtn = document.getElementById("sphere-auto-btn");

    function updateSphereMetrics() {
      const d = designs[state.designKey];
      const kd = state.kappa * 1.0; // Fixed local displacement Δt = 1 m, unit-norm q, k
      const e = Math.E;
      const bound = (2 * e / (e - 1)) * Math.pow((e * kd) / (2 * d.p), d.p);
      // Exact spectral norm of canonical homogeneous SE(3) block [R, t; 0, 1] (c=1)
      const sigmaMax = (Math.hypot(state.dist, 2) + state.dist) / 2;

      const elCond = document.getElementById("m-sphere-cond");
      const elOrder = document.getElementById("m-sphere-order");
      const elOrderSub = document.getElementById("m-sphere-order-sub");
      const elAffine = document.getElementById("m-sphere-affine");
      const elBound = document.getElementById("m-sphere-bound");

      if (elCond) elCond.textContent = "1.000000";
      if (elOrder) elOrder.textContent = `D=${d.D}, p=${d.p} (${d.kvMap})`;
      if (elOrderSub) elOrderSub.textContent = d.kind;
      if (elAffine) {
        elAffine.textContent = `${sigmaMax.toFixed(2)}×`;
        elAffine.className = "metric-box-val " + (sigmaMax > 100 ? "bad" : sigmaMax > 20 ? "warn" : "");
      }
      if (elBound) {
        elBound.textContent = bound < 1e-4 ? bound.toExponential(1) : bound.toFixed(4);
      }
    }

    function rot3(p, yaw, pitch) {
      const cy = Math.cos(yaw), sy = Math.sin(yaw);
      const cp = Math.cos(pitch), sp = Math.sin(pitch);
      const x1 = cy * p[0] + sy * p[2];
      const y1 = p[1];
      const z1 = -sy * p[0] + cy * p[2];
      const y2 = cp * y1 - sp * z1;
      const z2 = sp * y1 + cp * z1;
      return [x1, y2, z2];
    }

    function phaseToColor(phase) {
      const h = (((phase / (2 * Math.PI)) % 1) + 1) % 1;
      const deg = Math.round(165 + h * 360) % 360;
      return `hsl(${deg}, 72%, 42%)`;
    }

    function drawFrame() {
      const w = canvas.width;
      const h = canvas.height;
      const cx = w / 2;
      const cy = h / 2;
      const R = Math.min(w, h) * 0.37;

      ctx.clearRect(0, 0, w, h);

      // Sphere backdrop
      const grad = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.3, R * 0.1, cx, cy, R);
      grad.addColorStop(0, "#ffffff");
      grad.addColorStop(0.75, "#f1f5f9");
      grad.addColorStop(1, "#e2e8f0");
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Wireframe S^2
      ctx.strokeStyle = "rgba(100, 116, 139, 0.22)";
      ctx.lineWidth = 1;
      for (let lat = -60; lat <= 60; lat += 30) {
        const rad = (lat * Math.PI) / 180;
        const rLat = Math.cos(rad);
        const yLat = Math.sin(rad);
        ctx.beginPath();
        for (let i = 0; i <= 64; i++) {
          const lon = (i / 64) * Math.PI * 2;
          const pt = rot3([rLat * Math.cos(lon), yLat, rLat * Math.sin(lon)], state.yaw, state.pitch);
          const sx = cx + pt[0] * R;
          const sy = cy - pt[1] * R;
          if (i === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.stroke();
      }
      for (let lonDeg = 0; lonDeg < 180; lonDeg += 45) {
        const lon = (lonDeg * Math.PI) / 180;
        ctx.beginPath();
        for (let i = 0; i <= 64; i++) {
          const th = (i / 64) * Math.PI * 2;
          const pt = rot3([Math.sin(th) * Math.cos(lon), Math.cos(th), Math.sin(th) * Math.sin(lon)], state.yaw, state.pitch);
          const sx = cx + pt[0] * R;
          const sy = cy - pt[1] * R;
          if (i === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.stroke();
      }

      // Draw translation direction arrow using the EXACT same unit vector tUnit; hidden when dist === 0
      if (state.dist > 0) {
        const arrowLen = 1.24;
        const tEnd = rot3([tUnit[0] * arrowLen, tUnit[1] * arrowLen, tUnit[2] * arrowLen], state.yaw, state.pitch);
        const ax = cx + tEnd[0] * R;
        const ay = cy - tEnd[1] * R;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(ax, ay);
        ctx.strokeStyle = "rgba(13, 115, 119, 0.72)";
        ctx.lineWidth = 2.2;
        ctx.setLineDash([5, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "#095457";
        ctx.font = "600 11px JetBrains Mono, monospace";
        ctx.fillText("t̂", ax + 5, ay - 3);
      }

      // Nodes
      const d = designs[state.designKey];
      const half = d.nodes.length / 2;
      const tVec = [tUnit[0] * state.dist, tUnit[1] * state.dist, tUnit[2] * state.dist];

      const projected = d.nodes.map((node, idx) => {
        const pt = rot3(node, state.yaw, state.pitch);
        const dot = node[0] * tVec[0] + node[1] * tVec[1] + node[2] * tVec[2];
        const phase = state.kappa * dot;
        return { idx, isPrimary: idx < half, w: d.weights[idx], pt, phase, sx: cx + pt[0] * R, sy: cy - pt[1] * R };
      });

      ctx.strokeStyle = "rgba(13, 115, 119, 0.12)";
      ctx.lineWidth = 1;
      for (let i = 0; i < half; i++) {
        const a = projected[i];
        const b = projected[i + half];
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
        ctx.stroke();
      }

      projected.sort((a, b) => a.pt[2] - b.pt[2]);

      projected.forEach((p) => {
        const depthAlpha = p.pt[2] >= 0 ? 1.0 : 0.34;
        const weightScale = 0.85 + 0.35 * Math.sqrt(p.w * d.M);
        const radius = (p.isPrimary ? 7.2 : 5.2) * weightScale * (0.85 + 0.22 * p.pt[2]);
        ctx.save();
        ctx.globalAlpha = depthAlpha;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, radius, 0, Math.PI * 2);
        ctx.fillStyle = phaseToColor(p.phase);
        ctx.fill();
        ctx.strokeStyle = p.isPrimary ? "#0f172a" : "#64748b";
        ctx.lineWidth = p.isPrimary ? 1.8 : 1.0;
        ctx.stroke();

        if (p.isPrimary && p.pt[2] > -0.1) {
          ctx.beginPath();
          ctx.moveTo(p.sx, p.sy);
          ctx.lineTo(p.sx + Math.cos(p.phase) * (radius + 6), p.sy - Math.sin(p.phase) * (radius + 6));
          ctx.strokeStyle = "#0f172a";
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }
        ctx.restore();
      });

      ctx.fillStyle = "#334155";
      ctx.font = "600 12px Inter, sans-serif";
      ctx.fillText(`${d.name} · ${d.kind} (M=${d.M}, M_h=${half})`, 14, 22);
      ctx.fillStyle = "#64748b";
      ctx.font = "11px JetBrains Mono, monospace";
      ctx.fillText("Theoretical isometry: ||U_k(g)x||_2 / ||x||_2 = 1.000000", 14, h - 14);
    }

    function tick() {
      if (!state.autoRotate) {
        state.rafId = null;
        return;
      }
      state.yaw += 0.006;
      drawFrame();
      state.rafId = requestAnimationFrame(tick);
    }

    function startLoop() {
      if (state.rafId === null && state.autoRotate) {
        state.rafId = requestAnimationFrame(tick);
      }
    }

    function stopLoop() {
      if (state.rafId !== null) {
        cancelAnimationFrame(state.rafId);
        state.rafId = null;
      }
    }

    document.querySelectorAll("[data-sphere-design]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.designKey = btn.dataset.sphereDesign;
        document.querySelectorAll("[data-sphere-design]").forEach((b) => b.classList.toggle("active", b === btn));
        updateSphereMetrics();
        drawFrame();
      });
    });

    if (distSlider) {
      distSlider.addEventListener("input", () => {
        state.dist = parseFloat(distSlider.value);
        distVal.textContent = `${state.dist.toFixed(0)} m`;
        updateSphereMetrics();
        drawFrame();
      });
    }
    if (kappaSlider) {
      kappaSlider.addEventListener("input", () => {
        state.kappa = parseFloat(kappaSlider.value);
        kappaVal.textContent = `${state.kappa.toFixed(2)} rad/m`;
        updateSphereMetrics();
        drawFrame();
      });
    }
    if (autoBtn) {
      autoBtn.addEventListener("click", () => {
        state.autoRotate = !state.autoRotate;
        autoBtn.textContent = state.autoRotate ? "Pause Rotation" : "Auto-Rotate";
        if (state.autoRotate) startLoop();
        else stopLoop();
      });
    }

    canvas.addEventListener("pointerdown", (e) => {
      state.dragging = true;
      state.autoRotate = false;
      stopLoop();
      if (autoBtn) autoBtn.textContent = "Auto-Rotate";
      state.lastX = e.clientX;
      state.lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!state.dragging) return;
      const dx = e.clientX - state.lastX;
      const dy = e.clientY - state.lastY;
      state.yaw += dx * 0.008;
      state.pitch = Math.max(-1.3, Math.min(1.3, state.pitch + dy * 0.008));
      state.lastX = e.clientX;
      state.lastY = e.clientY;
      drawFrame();
    });
    canvas.addEventListener("pointerup", () => (state.dragging = false));

    updateSphereMetrics();
    drawFrame();
    startLoop();
  }

  // ------------------------------------------------------------------------
  // 2. Interactive Demo 2: BF16 / FP8 / INT8 Schematic Scaling Lab (Prop. 1)
  // ------------------------------------------------------------------------
  function initQuantDemo() {
    const canvas = document.getElementById("quant-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    // Precision parameters aligned with Appendix A Proposition 1:
    // BF16: eps = 2^-7, FP8 E4M3: eps = 2^-3, INT8: eps = 1/127 (illustrative per-token step)
    const formats = {
      bf16: { name: "BF16 (ε = 2⁻⁷)", eps: Math.pow(2, -7), mode: "float", floor: 0.004 },
      fp8:  { name: "FP8 E4M3 (ε = 2⁻³)", eps: Math.pow(2, -3), mode: "float", floor: 0.012 },
      int8: { name: "INT8 Per-Token (ε = 1/127)", eps: 1 / 127, mode: "fixed", floor: 0.006 }
    };

    let state = {
      fmt: "int8",
      dist: 200
    };

    const slider = document.getElementById("quant-dist");
    const distVal = document.getElementById("quant-dist-val");

    function computeSchematic(T, fmtKey) {
      const f = formats[fmtKey];
      // Mackey: translation-independent uniform format floor (cond = 1)
      const mackeyErr = f.floor;
      // Schematic Proposition 1 asymptotic scaling (normalized illustrative scale, c = 0.08):
      // Float (elementwise relative rounding): Θ(ε · c · T)
      // Shared per-token INT8 (complementary block coupling): Θ(ε · c² · T²)
      const c = 0.08;
      const affineErr = f.mode === "float"
        ? f.floor + f.eps * (c * T)
        : f.floor + f.eps * Math.pow(c * T, 2);

      // Exact spectral condition number of canonical homogeneous SE(3) block [R, t; 0, 1] (c=1)
      const sigmaMax = (Math.hypot(T, 2) + T) / 2;
      const condAffine = sigmaMax * sigmaMax;
      return { mackeyErr, affineErr, condAffine };
    }

    function updateUI() {
      const { mackeyErr, affineErr, condAffine } = computeSchematic(state.dist, state.fmt);
      const elCond = document.getElementById("q-affine-cond");
      const elMackey = document.getElementById("q-mackey-err");
      const elAffine = document.getElementById("q-affine-err");
      const elHorizon = document.getElementById("q-horizon-regime");
      const banner = document.getElementById("q-status-banner");

      if (distVal) distVal.textContent = `${state.dist} m`;
      if (elCond) {
        elCond.textContent = condAffine >= 1e5 ? condAffine.toExponential(2) : condAffine.toLocaleString("en-US", { maximumFractionDigits: 1 });
        elCond.className = "metric-box-val " + (condAffine > 5000 ? "bad" : condAffine > 400 ? "warn" : "");
      }
      if (elMackey) elMackey.textContent = `${(mackeyErr * 100).toFixed(2)}% (flat)`;
      if (elAffine) {
        if (affineErr > 1.0) {
          elAffine.textContent = ">100% (schematic)";
          elAffine.className = "metric-box-val bad";
        } else {
          elAffine.textContent = `${(affineErr * 100).toFixed(1)}%`;
          elAffine.className = "metric-box-val " + (affineErr > 0.25 ? "bad" : affineErr > 0.08 ? "warn" : "");
        }
      }
      if (elHorizon) {
        elHorizon.textContent = formats[state.fmt].mode === "fixed" ? "Θ(ε · c²T²) Quadratic" : "Θ(ε · cT) Linear";
      }

      if (banner) {
        if (formats[state.fmt].mode === "fixed") {
          banner.className = "status-banner info";
          banner.textContent = `Proposition 1 (INT8 fixed-point, schematic): Under shared per-token quantization with complementary affine blocks, logit RMS error scales quadratically as Θ(ε·c²T²), shrinking the non-saturated precision horizon by Θ(ε^{1/2}) relative to floating-point formats. Mackey's isometric operator (cond ≡ 1) keeps a uniform translation-independent error bound.`;
        } else {
          banner.className = "status-banner info";
          banner.textContent = `Proposition 1 (${formats[state.fmt].name}, schematic): Under elementwise floating-point rounding, cancelling affine blocks incur linear Θ(ε·cT) logit error growth with global span T. Mackey preserves cond ≡ 1 with a uniform translation-independent upper bound.`;
        }
      }
      drawPlot();
    }

    function drawPlot() {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const pad = { l: 62, r: 22, t: 28, b: 44 };
      const pw = w - pad.l - pad.r;
      const ph = h - pad.t - pad.b;

      const xMin = 1, xMax = 1000;
      const yMin = 0.002, yMax = 5.0;
      const xToPx = (x) => pad.l + (Math.log10(Math.max(x, xMin)) / Math.log10(xMax)) * pw;
      const yToPx = (y) => {
        const clamped = Math.max(yMin, Math.min(yMax, y));
        const t = (Math.log10(clamped) - Math.log10(yMin)) / (Math.log10(yMax) - Math.log10(yMin));
        return pad.t + ph * (1 - t);
      };

      // Highlight >100% illustrative saturation band
      const ySat = yToPx(1.0);
      ctx.fillStyle = "rgba(220, 38, 38, 0.06)";
      ctx.fillRect(pad.l, pad.t, pw, ySat - pad.t);
      ctx.fillStyle = "#b91c1c";
      ctx.font = "600 10px Inter, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(">100% illustrative scale (schematic saturation)", pad.l + 8, pad.t + 14);

      // Grid lines
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 1;
      [1, 10, 100, 1000].forEach((xv) => {
        const px = xToPx(xv);
        ctx.beginPath();
        ctx.moveTo(px, pad.t);
        ctx.lineTo(px, pad.t + ph);
        ctx.stroke();
        ctx.fillStyle = "#64748b";
        ctx.font = "11px JetBrains Mono, monospace";
        ctx.textAlign = "center";
        ctx.fillText(xv === 1000 ? "1km" : `${xv}m`, px, pad.t + ph + 18);
      });
      [0.005, 0.01, 0.1, 1.0].forEach((yv) => {
        const py = yToPx(yv);
        ctx.beginPath();
        ctx.moveTo(pad.l, py);
        ctx.lineTo(pad.l + pw, py);
        ctx.stroke();
        ctx.fillStyle = "#64748b";
        ctx.font = "11px JetBrains Mono, monospace";
        ctx.textAlign = "right";
        ctx.fillText(yv >= 1 ? `${(yv * 100).toFixed(0)}%` : `${(yv * 100).toFixed(1)}%`, pad.l - 8, py + 4);
      });

      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1.2;
      ctx.strokeRect(pad.l, pad.t, pw, ph);

      // Axis labels
      ctx.fillStyle = "#334155";
      ctx.font = "600 11.5px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Global Translation Span T = ||t|| (log scale)", pad.l + pw / 2, h - 8);

      ctx.save();
      ctx.translate(15, pad.t + ph / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText("Illustrative Normalized RMS Logit Error", 0, 0);
      ctx.restore();

      // Affine curve
      ctx.beginPath();
      for (let i = 0; i <= 160; i++) {
        const T = Math.pow(10, (i / 160) * 3);
        const { affineErr } = computeSchematic(T, state.fmt);
        const px = xToPx(T);
        const py = yToPx(affineErr);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = "#dc2626";
      ctx.lineWidth = 2.6;
      ctx.stroke();

      // Mackey curve
      const { mackeyErr } = computeSchematic(10, state.fmt);
      const yMack = yToPx(mackeyErr);
      ctx.beginPath();
      ctx.moveTo(pad.l, yMack);
      ctx.lineTo(pad.l + pw, yMack);
      ctx.strokeStyle = "#0d7377";
      ctx.lineWidth = 2.8;
      ctx.stroke();

      // Vertical cursor
      const curX = xToPx(Math.max(1, state.dist));
      const cur = computeSchematic(state.dist, state.fmt);
      ctx.beginPath();
      ctx.moveTo(curX, pad.t);
      ctx.lineTo(curX, pad.t + ph);
      ctx.strokeStyle = "rgba(15, 23, 42, 0.35)";
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.setLineDash([]);

      [
        { y: yToPx(cur.affineErr), color: "#dc2626" },
        { y: yToPx(cur.mackeyErr), color: "#0d7377" }
      ].forEach((pt) => {
        ctx.beginPath();
        ctx.arc(curX, pt.y, 5.5, 0, Math.PI * 2);
        ctx.fillStyle = pt.color;
        ctx.fill();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.stroke();
      });

      // Legend box below saturation band
      const lx = pad.l + 10;
      const ly = ySat + 10;
      const lw = 276;
      const lh = 40;
      ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 1;
      ctx.fillRect(lx, ly, lw, lh);
      ctx.strokeRect(lx, ly, lw, lh);

      ctx.textAlign = "left";
      ctx.font = "600 11px Inter, sans-serif";
      ctx.fillStyle = "#0d7377";
      ctx.fillText("● Mackey-SE(3)-RoPE (flat, cond ≡ 1)", lx + 8, ly + 15);
      ctx.fillStyle = "#dc2626";
      ctx.fillText(`● Affine schematic (${formats[state.fmt].mode === "fixed" ? "Θ(εc²T²)" : "Θ(εcT)"})`, lx + 8, ly + 31);
    }

    document.querySelectorAll("[data-quant-fmt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.fmt = btn.dataset.quantFmt;
        document.querySelectorAll("[data-quant-fmt]").forEach((b) => b.classList.toggle("active", b === btn));
        updateUI();
      });
    });

    document.querySelectorAll("[data-quant-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.dist = parseFloat(btn.dataset.quantPreset);
        if (slider) slider.value = state.dist;
        updateUI();
      });
    });

    if (slider) {
      slider.addEventListener("input", () => {
        state.dist = parseFloat(slider.value);
        updateUI();
      });
    }

    updateUI();
  }

  // ------------------------------------------------------------------------
  // 3. Interactive Demo 3: Real-World CAST/GNM Campus BEV Trajectory Inspector
  //    Uses verbatim auto-generated window.CAST_TRACE_DATA (+ HTTP fetch sync)
  // ------------------------------------------------------------------------
  function initCastDemo() {
    const canvas = document.getElementById("cast-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const methodMeta = [
      { key: "mackey_icosa12_2drope", label: "Mackey-Icosa12 (Ours)", color: "#0d7377", width: 3.2 },
      { key: "prope", label: "PRoPE", color: "#2563eb", width: 2.4 },
      { key: "rigidpe", label: "RigidPE", color: "#d97706", width: 2.4 },
      { key: "plucker", label: "Plücker", color: "#7c3aed", width: 2.2 }
    ];

    let traceData = window.CAST_TRACE_DATA || null;
    const slider=document.querySelector('#cast-step'),play=document.querySelector('#cast-play'),count=document.querySelector('#cast-count');
    let timer=null;
    function stop(){clearInterval(timer);timer=null;play.textContent='▶ Replay'}
    function showStep(n){slider.value=n;count.textContent=n+' / 5';renderCast()}
    slider.oninput=()=>{stop();showStep(+slider.value)};
    play.onclick=()=>{if(timer){stop();return}if(+slider.value===5)showStep(0);play.textContent='Pause';timer=setInterval(()=>{showStep(+slider.value+1);if(+slider.value>=5)stop()},600)};
    let activeRow = 2; // Far-Campus (836.0 m)
    let visible = {
      gt: true,
      mackey_icosa12_2drope: true,
      prope: true,
      rigidpe: true,
      plucker: true
    };

    // Only fetch over HTTP(S) to prevent file:// CORS console errors
    if (!traceData && ["http:", "https:"].includes(window.location.protocol)) {
      fetch("assets/data/figure5_trace.json")
        .then((r) => (r.ok ? r.json() : null))
        .then((json) => {
          if (json && json.rows && json.rows.length === 3) {
            traceData = json;
            renderCast();
          }
        })
        .catch(() => {});
    }

    document.querySelectorAll("[data-cast-row]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeRow = parseInt(btn.dataset.castRow, 10);stop();showStep(5);
        document.querySelectorAll("[data-cast-row]").forEach((b) => b.classList.toggle("active", b === btn));
        renderCast();
      });
    });

    document.querySelectorAll("[data-cast-toggle]").forEach((chip) => {
      chip.addEventListener("click", () => {
        const k = chip.dataset.castToggle;
        visible[k] = !visible[k]; chip.setAttribute("aria-pressed",String(visible[k]));
        chip.classList.toggle("off", !visible[k]);
        renderCast();
      });
    });

    function renderCast() {
      if (!traceData || !traceData.rows) return;
      const row = traceData.rows[activeRow];
      if (!row) return;

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Equal aspect ratio (1:1 px/m) BEV: robot at (0,0) facing UP (+x forward).
      // Archive +y is left; pixel mapping preserves left/right orientation identically to paper Fig. 6,
      // while axis tick labels display paper convention Lateral (m, +Right) = -y.
      const pad = { l: 54, r: 24, t: 30, b: 44 };
      const availW = w - pad.l - pad.r;
      const availH = h - pad.t - pad.b;

      const xMax = 2.45;
      const yAbs = 1.25;
      const scale = Math.min(availW / (2 * yAbs), availH / xMax);
      const pw = scale * (2 * yAbs);
      const ph = scale * xMax;
      const ox = pad.l + (availW - pw) / 2;
      const oy = pad.t + (availH - ph) / 2;

      const toPx = (x, y) => [
        ox + (yAbs - y) * scale,
        oy + (xMax - x) * scale
      ];

      ctx.fillStyle = "#fafcfd";
      ctx.fillRect(ox, oy, pw, ph);

      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 1;
      for (let latRight = -1.0; latRight <= 1.0; latRight += 0.5) {
        const yArch = -latRight;
        const [px] = toPx(0, yArch);
        ctx.beginPath();
        ctx.moveTo(px, oy);
        ctx.lineTo(px, oy + ph);
        ctx.stroke();
        ctx.fillStyle = "#64748b";
        ctx.font = "11px JetBrains Mono, monospace";
        ctx.textAlign = "center";
        ctx.fillText(`${latRight > 0 ? "+" : ""}${latRight.toFixed(1)}m`, px, oy + ph + 18);
      }
      for (let x = 0; x <= 2.0; x += 0.5) {
        const [, py] = toPx(x, 0);
        ctx.beginPath();
        ctx.moveTo(ox, py);
        ctx.lineTo(ox + pw, py);
        ctx.stroke();
        ctx.fillStyle = "#64748b";
        ctx.font = "11px JetBrains Mono, monospace";
        ctx.textAlign = "right";
        ctx.fillText(`${x.toFixed(1)}m`, ox - 8, py + 4);
      }

      const [cx0] = toPx(0, 0);
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(cx0, oy);
      ctx.lineTo(cx0, oy + ph);
      ctx.stroke();

      ctx.strokeStyle = "#94a3b8";
      ctx.strokeRect(ox, oy, pw, ph);

      ctx.fillStyle = "#334155";
      ctx.font = "600 11px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Lateral (m, +Right · 1:1 scale, matches Paper Fig. 6)", ox + pw / 2, h - 8);
      ctx.save();
      ctx.translate(14, oy + ph / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText("Forward x (m)", 0, 0);
      ctx.restore();

      function drawPath(pts, color, width, dashed) {
        pts=pts.slice(0,+slider.value);const full = [[0, 0]].concat(pts);
        ctx.save();
        ctx.beginPath();
        if (dashed) ctx.setLineDash([6, 4]);
        full.forEach(([x, y], i) => {
          const [px, py] = toPx(x, y);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.stroke();
        ctx.setLineDash([]);

        pts.forEach(([x, y], i) => {
          const [px, py] = toPx(x, y);
          ctx.beginPath();
          ctx.arc(px, py, i === pts.length - 1 ? 5.2 : 3.6, 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.fill();
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 1.4;
          ctx.stroke();
        });
        ctx.restore();
      }

      methodMeta.forEach((m) => {
        if (!visible[m.key]) return;
        const res = row.methods[m.key];
        if (res && res.finite && res.pred_xy) {
          drawPath(res.pred_xy, m.color, m.width, false);
        }
      });

      if (visible.gt) {
        drawPath(row.gt_xy, "#0f172a", 2.4, true);
      }

      const [rx, ry] = toPx(0, 0);
      ctx.beginPath();
      ctx.moveTo(rx, ry - 9);
      ctx.lineTo(rx - 6, ry + 5);
      ctx.lineTo(rx + 6, ry + 5);
      ctx.closePath();
      ctx.fillStyle = "#0f172a";
      ctx.fill();

      ctx.fillStyle = "#0f172a";
      ctx.font = "700 11.5px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(
        `${row.tag} · Ep #${row.ep} (t=${row.rel_t}/${row.ep_len}) · Native ||t|| = ${row.native_pos_norm_m.toFixed(1)} m`,
        ox + pw / 2,
        oy - 10
      );

      // Compute lowest finite ADE dynamically for this episode (no hardcoded winner)
      let bestKey = null;
      let bestAde = Infinity;
      methodMeta.forEach((m) => {
        const res = row.methods[m.key];
        if (res && res.finite && typeof res.ade_m === "number" && res.ade_m < bestAde) {
          bestAde = res.ade_m;
          bestKey = m.key;
        }
      });

      const list = document.getElementById("cast-ade-list");
      if (list) {
        list.innerHTML = methodMeta
          .map((m) => {
            const res = row.methods[m.key];
            const isNan = !res || !res.finite;
            const isBest = !isNan && m.key === bestKey;
            const valHtml = isNan
              ? `<span class="val-bad">NaN (INT8 Collapse)</span>`
              : `<span class="${isBest ? "val-best" : "val-ours"}" style="font-family:var(--font-mono);font-weight:700">${res.ade_m.toFixed(2)} m ADE${isBest ? '<span class="badge-best">Best</span>' : ""}</span>`;
            return `
              <div class="cast-ade-row ${isNan ? "nan-row" : ""}">
                <span style="display:inline-flex;align-items:center;gap:8px;font-weight:600">
                  <span class="chip-swatch" style="background:${m.color}"></span>${m.label}
                </span>
                ${valHtml}
              </div>`;
          })
          .join("");
      }

      const summary = document.getElementById("cast-scene-summary");
      if (summary) {
        if (activeRow === 0) {
          summary.className = "status-banner safe";
          summary.innerHTML = `<strong>Near-Origin (19.8 m):</strong> Close to the global SLAM origin, PRoPE (0.10 m), Mackey (0.11 m), and RigidPE (0.15 m) all track the human trajectory closely; only non-translation-invariant Plücker drifts (0.63 m).`;
        } else if (activeRow === 1) {
          summary.className = "status-banner warn";
          summary.innerHTML = `<strong>Mid-Campus (72.8 m):</strong> Under native global SLAM coordinates and real SageAttention INT8, RigidPE (0.42 m) and PRoPE (0.16 m) drift as affine norms grow, while Mackey-Icosa12 remains closely aligned (<strong>0.09 m</strong>).`;
        } else {
          summary.className = "status-banner danger";
          summary.innerHTML = `<strong>Far-Campus (836.0 m):</strong> Both PRoPE and RigidPE produce <strong>NaN outputs</strong> inside real SageAttention INT8 (54.9% / 62.8% NaN across all ≥100 m queries), while Mackey-Icosa12 maintains <strong>0.06 m ADE</strong> with 0.0% non-finite predictions.`;
        }
      }
    }

    renderCast();
  }

  document.addEventListener("DOMContentLoaded", () => {
    initSiteMeta();
    initTabs();
    initLightbox();
    initCopyBibtex();
    initSphereDemo();
    initQuantDemo();
    initCastDemo();
  });
})();
