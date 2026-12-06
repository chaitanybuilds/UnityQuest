// Live 60fps HTML5 Canvas 2D Game Simulation Viewport
(function () {
  class GameViewport {
    constructor(canvas, hudEl, timeBadgeEl) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.hudEl = hudEl;
      this.timeBadgeEl = timeBadgeEl;
      this.frames = [];
      this.sceneMode = "robot";
      this.animId = null;
      this.playIdx = 0;
      this.lastTick = 0;
      this.previewEntities = [];
      this.previewGrid = [];
      this.resizeObserver = new ResizeObserver(() => this.fitCanvas());
      this.resizeObserver.observe(canvas.parentElement);
      this.fitCanvas();
    }

    fitCanvas() {
      const rect = this.canvas.parentElement.getBoundingClientRect();
      if (rect.width > 10 && rect.height > 10) {
        const dpr = window.devicePixelRatio || 1;
        this.canvas.width = Math.floor(rect.width * dpr);
        this.canvas.height = Math.floor(rect.height * dpr);
        this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        this.width = rect.width;
        this.height = rect.height;
        this.drawCurrent();
      }
    }

    setIdleScene(sceneMode, hintText) {
      this.stop();
      this.sceneMode = sceneMode || "robot";
      this.frames = [{
        frame: 0,
        time: 0,
        entities: [{
          name: "PlayerRobot",
          kind: sceneMode === "turtle" ? "turtle" : "robot",
          x: 0, y: 0, angle: 0, scaleX: 1, scaleY: 1,
          color: "#38bdf8", hp: 100, maxHp: 100, active: true,
          label: hintText || "Ready"
        }],
        lines: [],
        grid: [],
        hud: { Status: "Press Run Code (Ctrl+Enter)" }
      }];
      this.playIdx = 0;
      this.drawCurrent();
    }

    playSimulation(frames, sceneMode) {
      this.stop();
      this.sceneMode = sceneMode || "robot";
      this.frames = (frames && frames.length > 0) ? frames : [];
      if (this.frames.length === 0) {
        this.setIdleScene(sceneMode, "No frames");
        return;
      }
      this.playIdx = 0;
      this.lastTick = performance.now();

      if (this.frames.length <= 2) {
        this.playIdx = this.frames.length - 1;
        this.drawCurrent();
        return;
      }

      const step = (now) => {
        const elapsed = now - this.lastTick;
        const interval = this.frames.length > 40 ? 28 : 60;
        if (elapsed >= interval) {
          this.lastTick = now;
          this.drawCurrent();
          if (this.playIdx < this.frames.length - 1) {
            this.playIdx++;
          } else {
            this.animId = null;
            return;
          }
        }
        this.animId = requestAnimationFrame(step);
      };
      this.animId = requestAnimationFrame(step);
    }

    replay() {
      if (this.frames.length > 0) {
        this.playSimulation(this.frames, this.sceneMode);
      }
    }

    stop() {
      if (this.animId) {
        cancelAnimationFrame(this.animId);
        this.animId = null;
      }
    }

    drawCurrent() {
      const w = this.width || 560;
      const h = this.height || 300;
      const ctx = this.ctx;
      ctx.clearRect(0, 0, w, h);

      // Background gradient
      const bg = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, Math.max(w, h) * 0.7);
      bg.addColorStop(0, "#151b2e");
      bg.addColorStop(1, "#0b0e18");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      const frame = this.frames[this.playIdx] || { entities: [], lines: [], grid: [], hud: {}, time: 0 };
      this.timeBadgeEl.textContent = `${(frame.time || 0).toFixed(2)}s`;

      // Update HUD chips
      this.hudEl.innerHTML = "";
      if (frame.hud) {
        for (const [k, v] of Object.entries(frame.hud)) {
          const chip = document.createElement("div");
          chip.className = "hud-chip";
          chip.textContent = `${k}: ${v}`;
          this.hudEl.appendChild(chip);
        }
      }

      // Compute world-to-screen transform
      const hasGrid = frame.grid && frame.grid.length > 0;
      const scale = hasGrid ? 32 : 34; // pixels per Unity unit
      const cx = w / 2;
      const cy = h / 2;

      const toScreen = (wx, wy) => [cx + wx * scale, cy - wy * scale];

      // Draw coordinate grid
      ctx.strokeStyle = "rgba(148, 163, 184, 0.08)";
      ctx.lineWidth = 1;
      for (let gx = cx % scale; gx < w; gx += scale) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke();
      }
      for (let gy = cy % scale; gy < h; gy += scale) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
      }

      // Draw axes
      ctx.strokeStyle = "rgba(56, 189, 248, 0.22)";
      ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(w, cy); ctx.stroke();
      ctx.strokeStyle = "rgba(52, 211, 153, 0.22)";
      ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx, h); ctx.stroke();

      // Draw 2D Grid cells if present (center grid around origin)
      if (hasGrid) {
        let maxX = 0, maxY = 0;
        for (const cell of frame.grid) {
          if (cell.x > maxX) maxX = cell.x;
          if (cell.y > maxY) maxY = cell.y;
        }
        const cellSize = Math.min(34, Math.floor((Math.min(w, h) - 56) / Math.max(maxX + 1, maxY + 1)));
        const gridW = (maxX + 1) * cellSize;
        const gridH = (maxY + 1) * cellSize;
        const ox = (w - gridW) / 2;
        const oy = (h - gridH) / 2;

        for (const cell of frame.grid) {
          const px = ox + cell.x * cellSize;
          const py = oy + cell.y * cellSize;
          ctx.fillStyle = cell.color || "#1e293b";
          ctx.fillRect(px + 1, py + 1, cellSize - 2, cellSize - 2);
          ctx.strokeStyle = "rgba(255,255,255,0.08)";
          ctx.strokeRect(px + 1, py + 1, cellSize - 2, cellSize - 2);
          if (cell.text) {
            ctx.fillStyle = "#f8fafc";
            ctx.font = `bold ${Math.max(10, Math.floor(cellSize * 0.42))}px monospace`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(cell.text, px + cellSize / 2, py + cellSize / 2);
          }
        }
      }

      // Draw lines / rays / trails
      if (frame.lines) {
        for (const ln of frame.lines) {
          const [x1, y1] = toScreen(ln.x1, ln.y1);
          const [x2, y2] = toScreen(ln.x2, ln.y2);
          ctx.save();
          ctx.strokeStyle = ln.color || "#ffd500";
          ctx.lineWidth = ln.width || 2.5;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();

          if (ln.arrow) {
            const ang = Math.atan2(y2 - y1, x2 - x1);
            const len = 9;
            ctx.fillStyle = ln.color || "#ffd500";
            ctx.beginPath();
            ctx.moveTo(x2, y2);
            ctx.lineTo(x2 - len * Math.cos(ang - 0.45), y2 - len * Math.sin(ang - 0.45));
            ctx.lineTo(x2 - len * Math.cos(ang + 0.45), y2 - len * Math.sin(ang + 0.45));
            ctx.closePath();
            ctx.fill();
          }
          ctx.restore();
        }
      }

      // Draw entities
      if (frame.entities) {
        for (const ent of frame.entities) {
          if (ent.active === false) continue;
          const [sx, sy] = toScreen(ent.x, ent.y);
          this.drawEntity(ctx, ent, sx, sy, scale);
        }
      }
    }

    drawEntity(ctx, ent, sx, sy, scale) {
      ctx.save();
      ctx.translate(sx, sy);
      // Unity Z rotation is counter-clockwise; canvas Y is inverted, so negate angle
      ctx.rotate(-(ent.angle || 0) * Math.PI / 180);
      ctx.scale(ent.scaleX || 1, ent.scaleY || 1);

      const color = ent.color || "#38bdf8";
      const kind = ent.kind || "robot";

      if (kind === "wall" || kind === "crate") {
        ctx.fillStyle = color;
        ctx.strokeStyle = "rgba(255,255,255,0.28)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-16, -16, 32, 32, 5);
        ctx.fill();
        ctx.stroke();
      } else if (kind === "coin" || kind === "loot") {
        ctx.fillStyle = "#ffd500";
        ctx.strokeStyle = "#fef08a";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#78350f";
        ctx.font = "bold 11px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("$", 0, 1);
      } else if (kind === "bullet" || kind === "projectile") {
        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.ellipse(0, 0, 8, 4, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (kind === "target" || kind === "goal") {
        ctx.strokeStyle = "#34d399";
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = "#34d399";
        ctx.beginPath(); ctx.arc(0, 0, 3, 0, Math.PI * 2); ctx.fill();
      } else if (kind === "enemy" || kind === "boss") {
        const r = kind === "boss" ? 20 : 14;
        ctx.fillStyle = color || "#ef4444";
        ctx.strokeStyle = "#fecaca";
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          const rad = i % 2 === 0 ? r : r * 0.72;
          if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
          else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (kind === "turtle") {
        ctx.fillStyle = color;
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(16, 0);
        ctx.lineTo(-12, -11);
        ctx.lineTo(-6, 0);
        ctx.lineTo(-12, 11);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        // Polished UnityQuest Cyber-Robot!
        // Ground / hover drop shadow
        ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
        ctx.beginPath();
        ctx.ellipse(-1, 17, 15, 5, 0, 0, Math.PI * 2);
        ctx.fill();

        // Rear thruster / jet glow (-X)
        const thrustGrad = ctx.createLinearGradient(-22, 0, -13, 0);
        thrustGrad.addColorStop(0, "rgba(56, 189, 248, 0)");
        thrustGrad.addColorStop(1, "rgba(56, 189, 248, 0.75)");
        ctx.fillStyle = thrustGrad;
        ctx.beginPath();
        ctx.moveTo(-14, -6);
        ctx.lineTo(-23, 0);
        ctx.lineTo(-14, 6);
        ctx.closePath();
        ctx.fill();

        // Side ear-pods / stabilizers
        ctx.fillStyle = "#334155";
        ctx.strokeStyle = "#94a3b8";
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.roundRect(-7, -18, 12, 5, 2.5); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.roundRect(-7, 13, 12, 5, 2.5); ctx.fill(); ctx.stroke();

        // Antenna stalk + glowing orb
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(-2, -15); ctx.lineTo(-4, -23); ctx.stroke();
        ctx.save();
        ctx.shadowColor = "#ffd500";
        ctx.shadowBlur = 9;
        ctx.fillStyle = "#ffd500";
        ctx.beginPath(); ctx.arc(-4, -24, 3.4, 0, Math.PI * 2); ctx.fill();
        ctx.restore();

        // Main armored body with glossy gradient
        const bodyGrad = ctx.createLinearGradient(-15, -15, 16, 15);
        bodyGrad.addColorStop(0, color);
        bodyGrad.addColorStop(0.55, color);
        bodyGrad.addColorStop(1, "#0f172a");
        ctx.fillStyle = bodyGrad;
        ctx.strokeStyle = "#f1f5f9";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-15, -14, 31, 28, 9);
        ctx.fill();
        ctx.stroke();

        // Top highlight rim
        ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-10, -11.5);
        ctx.lineTo(10, -11.5);
        ctx.stroke();

        // Dark glass visor facing +X (right)
        ctx.fillStyle = "#090e1a";
        ctx.strokeStyle = "rgba(56, 189, 248, 0.55)";
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.roundRect(-1, -9, 15.5, 18, 5);
        ctx.fill();
        ctx.stroke();

        // Visor glass reflection sheen
        ctx.fillStyle = "rgba(255, 255, 255, 0.12)";
        ctx.beginPath();
        ctx.moveTo(1, -8);
        ctx.lineTo(8, -8);
        ctx.lineTo(3, 8);
        ctx.lineTo(-0.5, 8);
        ctx.closePath();
        ctx.fill();

        // Expressive glowing eyes + specular pupil spark
        ctx.save();
        ctx.shadowColor = "#ffd500";
        ctx.shadowBlur = 7;
        ctx.fillStyle = "#ffd500";
        ctx.beginPath(); ctx.roundRect(5.5, -5.5, 4.2, 4.2, 1.8); ctx.fill();
        ctx.beginPath(); ctx.roundRect(5.5, 1.3, 4.2, 4.2, 1.8); ctx.fill();
        ctx.restore();

        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.arc(8.3, -4.2, 1.0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(8.3, 2.6, 1.0, 0, Math.PI * 2); ctx.fill();

        // Subtle forward nose chevron indicator
        ctx.fillStyle = "rgba(255, 213, 0, 0.85)";
        ctx.beginPath();
        ctx.moveTo(19, 0);
        ctx.lineTo(15.5, -3);
        ctx.lineTo(15.5, 3);
        ctx.closePath();
        ctx.fill();
      }

      ctx.restore();

      // Unrotated label & HP bar
      ctx.save();
      ctx.translate(sx, sy);
      if (ent.maxHp > 0 && ent.hp < ent.maxHp) {
        const pct = Math.max(0, Math.min(1, ent.hp / ent.maxHp));
        ctx.fillStyle = "rgba(15,23,42,0.85)";
        ctx.fillRect(-18, -28, 36, 5);
        ctx.fillStyle = pct > 0.4 ? "#34d399" : "#ef4444";
        ctx.fillRect(-18, -28, 36 * pct, 5);
      }
      const lbl = ent.label || ent.name;
      if (lbl) {
        ctx.fillStyle = "#cbd5e1";
        ctx.font = "600 10.5px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(lbl, 0, 27);
      }
      ctx.restore();
    }
  }

  window.GameViewport = GameViewport;
})();
