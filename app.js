/* ============================================================================
   FOR ITISHREE — INTERACTIVE ENGINE & CINEMATIC EFFECTS
   ============================================================================ */

(function () {
  "use strict";

  const DATA = window.ITISHREE_DATA;
  if (!DATA) return;

  const MEDIA_BASE = "";
  const POLAROID_TILTS = [-2.4, 1.8, -1.2, 2.3, -1.9, 1.3, -0.8, 2.0];
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* --------------------------------------------------------------------------
     1. AMBIENT STARLIGHT & FLOATING BOKEH PARTICLES
     -------------------------------------------------------------------------- */
  class AmbientParticles {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.particles = [];
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.resize();
      this.seed();
      window.addEventListener("resize", () => this.resize());
      if (!prefersReducedMotion) {
        this.loop();
      } else {
        this.drawStatic();
      }
    }

    resize() {
      const host = this.canvas.parentElement;
      const isFixed = getComputedStyle(this.canvas).position === "fixed";
      this.width = isFixed || !host ? window.innerWidth : host.clientWidth;
      this.height = isFixed || !host ? window.innerHeight : host.clientHeight;
      this.canvas.width = this.width * this.dpr;
      this.canvas.height = this.height * this.dpr;
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    seed() {
      const count = Math.min(85, Math.max(36, Math.floor((this.width * this.height) / 18000)));
      this.particles = Array.from({ length: count }, () => {
        const isGold = Math.random() < 0.58;
        return {
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          r: Math.random() * 2.1 + 0.6,
          vx: (Math.random() - 0.5) * 0.18,
          vy: -(Math.random() * 0.22 + 0.05),
          alpha: Math.random() * 0.5 + 0.15,
          phase: Math.random() * Math.PI * 2,
          speed: Math.random() * 0.02 + 0.008,
          color: isGold ? "244, 217, 160" : "220, 214, 245",
        };
      });
    }

    drawStatic() {
      this.ctx.clearRect(0, 0, this.width, this.height);
      for (const p of this.particles) {
        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        this.ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
        this.ctx.fill();
      }
    }

    loop() {
      this.ctx.clearRect(0, 0, this.width, this.height);
      for (const p of this.particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.phase += p.speed;

        if (p.y < -10) p.y = this.height + 10;
        if (p.x < -10) p.x = this.width + 10;
        if (p.x > this.width + 10) p.x = -10;

        const twinkle = 0.55 + 0.45 * Math.sin(p.phase);
        const a = p.alpha * twinkle;

        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        this.ctx.fillStyle = `rgba(${p.color}, ${a})`;
        this.ctx.fill();
      }
      requestAnimationFrame(() => this.loop());
    }
  }

  /* --------------------------------------------------------------------------
     2. CINEMATIC FIREWORKS ENGINE
     -------------------------------------------------------------------------- */
  class FireworksEngine {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.rockets = [];
      this.sparks = [];
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.running = false;
      this.palette = [
        "246, 227, 185", // champagne bright
        "202, 146, 54",  // rich antique gold
        "255, 248, 234", // warm cream ivory
        "32, 92, 82",    // forest emerald spark
        "204, 118, 112", // warm rose coral
      ];
      this.resize();
      window.addEventListener("resize", () => this.resize());
    }

    resize() {
      const host = this.canvas.parentElement;
      const isFixed = getComputedStyle(this.canvas).position === "fixed";
      this.width = isFixed || !host ? window.innerWidth : host.clientWidth;
      this.height = isFixed || !host ? window.innerHeight : host.clientHeight;
      this.canvas.width = this.width * this.dpr;
      this.canvas.height = this.height * this.dpr;
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    launchRocket(targetXRatio, targetYRatio) {
      if (prefersReducedMotion) return;
      const startX = (targetXRatio ?? (0.18 + Math.random() * 0.64)) * this.width;
      const targetY = (targetYRatio ?? (0.16 + Math.random() * 0.32)) * this.height;
      const color = this.palette[Math.floor(Math.random() * this.palette.length)];

      this.rockets.push({
        x: startX,
        y: this.height + 10,
        vx: (Math.random() - 0.5) * 1.4,
        vy: -(Math.sqrt(2 * 0.16 * (this.height - targetY)) + Math.random() * 1.2),
        targetY,
        color,
        trail: [],
      });

      this.ensureLoop();
    }

    launchSalvo(count = 6, interval = 340) {
      if (prefersReducedMotion) return;
      for (let i = 0; i < count; i++) {
        setTimeout(() => {
          const xPos = 0.16 + ((i + Math.random() * 0.5) / count) * 0.68;
          const yPos = 0.14 + Math.random() * 0.28;
          this.launchRocket(xPos, yPos);
        }, i * interval);
      }
    }

    explode(x, y, primaryColor) {
      const sparkCount = this.width < 600 ? 48 : 74;
      const secondaryColor = this.palette[Math.floor(Math.random() * this.palette.length)];

      for (let i = 0; i < sparkCount; i++) {
        const angle = (Math.PI * 2 * i) / sparkCount + (Math.random() - 0.5) * 0.18;
        const speed = Math.random() * 4.4 + 1.3;
        const color = i % 3 === 0 ? secondaryColor : primaryColor;
        this.sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: Math.random() * 0.012 + 0.011,
          radius: Math.random() * 1.8 + 0.9,
          color,
          history: [],
        });
      }
    }

    ensureLoop() {
      if (!this.running) {
        this.running = true;
        this.frame();
      }
    }

    frame() {
      this.ctx.clearRect(0, 0, this.width, this.height);

      // Update rockets
      for (let i = this.rockets.length - 1; i >= 0; i--) {
        const r = this.rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 8) r.trail.shift();

        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.16;

        for (let t = 0; t < r.trail.length; t++) {
          const pt = r.trail[t];
          const a = ((t + 1) / r.trail.length) * 0.55;
          this.ctx.beginPath();
          this.ctx.arc(pt.x, pt.y, 1.4, 0, Math.PI * 2);
          this.ctx.fillStyle = `rgba(${r.color}, ${a})`;
          this.ctx.fill();
        }

        this.ctx.beginPath();
        this.ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2);
        this.ctx.fillStyle = `rgba(255, 250, 236, 0.95)`;
        this.ctx.fill();

        if (r.vy >= 0 || r.y <= r.targetY) {
          this.explode(r.x, r.y, r.color);
          this.rockets.splice(i, 1);
        }
      }

      // Update sparks
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.history.push({ x: s.x, y: s.y });
        if (s.history.length > 5) s.history.shift();

        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.972;
        s.vy *= 0.972;
        s.vy += 0.042;
        s.alpha -= s.decay;

        if (s.alpha <= 0.02) {
          this.sparks.splice(i, 1);
          continue;
        }

        if (s.history.length > 1) {
          this.ctx.beginPath();
          this.ctx.moveTo(s.history[0].x, s.history[0].y);
          this.ctx.lineTo(s.x, s.y);
          this.ctx.strokeStyle = `rgba(${s.color}, ${s.alpha * 0.55})`;
          this.ctx.lineWidth = s.radius * 0.9;
          this.ctx.stroke();
        }

        this.ctx.beginPath();
        this.ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        this.ctx.fillStyle = `rgba(${s.color}, ${s.alpha})`;
        this.ctx.fill();
      }

      if (this.rockets.length > 0 || this.sparks.length > 0) {
        requestAnimationFrame(() => this.frame());
      } else {
        this.running = false;
      }
    }
  }

  /* --------------------------------------------------------------------------
     3. MUSIC PLAYER (CUSTOM MP3 OR BUILT-IN MIDNIGHT NOCTURNE SYNTH)
     Music NEVER starts until the user explicitly clicks Play.
     -------------------------------------------------------------------------- */
  class AudioController {
    constructor(config) {
      this.config = config;
      this.isPlaying = false;
      this.pausedByVideo = false;
      this.audioEl = null;
      this.audioFailed = false;
      this.ctx = null;
      this.masterGain = null;
      this.loopTimer = null;
      this.stepIndex = 0;

      this.playerEl = document.getElementById("music-player");
      this.toggleBtn = document.getElementById("music-toggle");
      this.titleEl = document.getElementById("music-title");
      this.statusEl = document.getElementById("music-status");
      this.heroBtn = document.getElementById("hero-music-btn");

      this.titleEl.textContent = config.title || "Midnight Nocturne";
      this.statusEl.textContent = config.subtitle || "Press play for atmosphere";

      if (config.src) {
        this.audioEl = new Audio(encodeURI(config.src));
        this.audioEl.loop = true;
        this.audioEl.volume = 0.55;
        this.audioEl.addEventListener("error", () => {
          this.audioFailed = true;
          this.audioEl = null;
        });
      }

      this.toggleBtn.addEventListener("click", () => this.toggle());
      if (this.heroBtn) {
        this.heroBtn.addEventListener("click", () => this.toggle());
      }
    }

    async tryAutoplay() {
      if (this.isPlaying) return true;
      if (!this.audioEl || this.audioFailed) return false;
      try {
        await this.audioEl.play();
        this.isPlaying = true;
        this.pausedByVideo = false;
        this.updateUI();
        return true;
      } catch (_) {
        return false;
      }
    }

    toggle() {
      if (this.isPlaying) {
        this.pause();
      } else {
        this.play();
      }
    }

    play() {
      if (this.isPlaying) return;
      this.isPlaying = true;
      this.pausedByVideo = false;
      this.updateUI();

      if (this.audioEl && !this.audioFailed) {
        this.audioEl.play().catch((err) => {
          if (err && (err.name === "NotAllowedError" || err.name === "AbortError")) {
            this.isPlaying = false;
            this.updateUI();
            return;
          }
          this.audioEl = null;
          this.startSynth();
        });
      } else {
        this.startSynth();
      }
    }

    pause(fromVideo = false) {
      if (!this.isPlaying) return;
      this.isPlaying = false;
      this.pausedByVideo = fromVideo;
      this.updateUI();

      if (this.audioEl) {
        this.audioEl.pause();
      }
      this.stopSynth();
    }

    resumeIfPausedByVideo() {
      if (this.pausedByVideo) {
        this.pausedByVideo = false;
        this.play();
      }
    }

    getSnapshot() {
      return {
        playing: this.isPlaying,
        time: this.audioEl ? this.audioEl.currentTime : 0,
        savedAt: Date.now(),
      };
    }

    restoreTime(seconds) {
      if (!this.audioEl || !Number.isFinite(seconds) || seconds <= 0) return;
      const apply = () => {
        try {
          const dur = this.audioEl.duration;
          this.audioEl.currentTime = Number.isFinite(dur) && dur > 0 ? seconds % dur : seconds;
        } catch (_) {}
      };
      if (this.audioEl.readyState >= 1) {
        apply();
      } else {
        this.audioEl.addEventListener("loadedmetadata", apply, { once: true });
      }
    }

    updateUI() {
      this.playerEl.classList.toggle("is-playing", this.isPlaying);
      this.toggleBtn.setAttribute("aria-pressed", String(this.isPlaying));
      this.toggleBtn.setAttribute(
        "aria-label",
        this.isPlaying ? "Pause background music" : "Play background music"
      );
      this.statusEl.textContent = this.isPlaying
        ? this.config.playingSubtitle || "Playing softly"
        : "Paused";

      if (this.heroBtn) {
        const label = this.heroBtn.querySelector("span:last-child");
        if (label) {
          label.textContent = this.isPlaying ? "Pause music" : "Turn on music";
        }
      }
    }

    startSynth() {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      if (this.loopTimer) {
        clearInterval(this.loopTimer);
        this.loopTimer = null;
      }

      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume();
      }

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      this.masterGain.gain.exponentialRampToValueAtTime(0.24, this.ctx.currentTime + 1.4);

      // Gentle stereo delay for nocturnal shimmer
      this.delayNode = this.ctx.createDelay();
      this.delayNode.delayTime.value = 0.36;
      const feedback = this.ctx.createGain();
      feedback.gain.value = 0.28;
      const delayFilter = this.ctx.createBiquadFilter();
      delayFilter.type = "lowpass";
      delayFilter.frequency.value = 1400;

      this.delayNode.connect(delayFilter);
      delayFilter.connect(feedback);
      feedback.connect(this.delayNode);
      delayFilter.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      // Dmaj9 -> Bm9 -> Gmaj7 -> A6sus4 progression
      const progression = [
        { bass: 146.83, notes: [293.66, 369.99, 440.0, 554.37, 659.25] }, // Dmaj9
        { bass: 123.47, notes: [246.94, 329.63, 369.99, 440.0, 554.37] }, // Bm9
        { bass: 98.0, notes: [246.94, 293.66, 369.99, 440.0, 587.33] },   // Gmaj9
        { bass: 110.0, notes: [220.0, 329.63, 369.99, 440.0, 554.37] },   // A6
      ];

      this.stepIndex = 0;
      const scheduleStep = () => {
        if (!this.isPlaying || !this.ctx) return;
        const bar = Math.floor(this.stepIndex / 6) % progression.length;
        const beat = this.stepIndex % 6;
        const chord = progression[bar];

        if (beat === 0) {
          this.playWarmPad(chord.bass, 4.4);
        }

        const melodyNote = chord.notes[beat % chord.notes.length];
        this.playFeltNote(melodyNote, 2.2, 0.085);

        if (beat === 3) {
          this.playFeltNote(chord.notes[4] * 0.5, 2.6, 0.045);
        }

        this.stepIndex += 1;
      };

      scheduleStep();
      this.loopTimer = setInterval(scheduleStep, 760);
    }

    playWarmPad(freq, duration) {
      if (!this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(420, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 0.9);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + duration + 0.1);
    }

    playFeltNote(freq, duration, peak = 0.08) {
      if (!this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.masterGain);
      if (this.delayNode) {
        gain.connect(this.delayNode);
      }

      osc.start(now);
      osc.stop(now + duration + 0.1);
    }

    stopSynth() {
      if (this.loopTimer) {
        clearInterval(this.loopTimer);
        this.loopTimer = null;
      }
      if (this.masterGain && this.ctx) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(this.masterGain.gain.value || 0.1, now);
        this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
      }
    }
  }

  /* --------------------------------------------------------------------------
     4. POPULATE SCENES FROM DATA.JS
     -------------------------------------------------------------------------- */
  function populateStaticText() {
    const c = DATA.celebration;
    document.getElementById("intro-whisper").textContent = c.introLine;
    document.getElementById("celebration-eyebrow").textContent = c.eyebrow;
    const titleEl = document.getElementById("celebration-title");
    if (c.title && c.title.toUpperCase().includes("ITISHREE")) {
      titleEl.innerHTML = escapeHtml(c.title).replace(
        /(ITISHREE!?)/i,
        "<em>$1</em>"
      );
    } else {
      titleEl.textContent = c.title;
    }
    document.getElementById("celebration-subtitle").textContent = c.subtitle;
    const ctaEl = document.getElementById("celebration-cta");
    if (ctaEl) ctaEl.textContent = c.ctaLabel;

    // Scene 03: Special traits (Café de Flora numbered menu cards)
    const romans = ["N° I", "N° II", "N° III", "N° IV", "N° V", "N° VI", "N° VII", "N° VIII"];
    const cardTilts = ["-1.4deg", "1.1deg", "-0.9deg", "1.3deg", "-1.1deg", "0.9deg"];
    const icons = [
      `<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z"/></svg>`,
      `<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>`,
      `<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7-4.5-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.5-9 9-9 9z"/></svg>`,
      `<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="2.3"/><path d="M12 4.5a2.5 2.5 0 0 1 2.5 2.5c0 1.4-2.5 2.7-2.5 2.7S9.5 8.4 9.5 7A2.5 2.5 0 0 1 12 4.5z"/><path d="M12 19.5a2.5 2.5 0 0 1-2.5-2.5c0-1.4 2.5-2.7 2.5-2.7s2.5 1.3 2.5 2.7a2.5 2.5 0 0 1-2.5 2.5z"/><path d="M4.5 12A2.5 2.5 0 0 1 7 9.5c1.4 0 2.7 2.5 2.7 2.5S8.4 14.5 7 14.5A2.5 2.5 0 0 1 4.5 12z"/><path d="M19.5 12a2.5 2.5 0 0 1-2.5 2.5c-1.4 0-2.7-2.5-2.7-2.5s1.3-2.5 2.7-2.5a2.5 2.5 0 0 1 2.5 2.5z"/></svg>`,
      `<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"><path d="M5 10h11v4a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5v-4z"/><path d="M16 11h2a2 2 0 0 1 0 4h-2"/><path d="M8 6c0-1 .8-1.5.8-2.5M12 6c0-1 .8-1.5.8-2.5"/></svg>`,
      `<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/><path d="M17 5v3M15.5 6.5h3"/></svg>`,
    ];

    const specialGrid = document.getElementById("special-grid");
    specialGrid.innerHTML = DATA.specialTraits
      .map(
        (item, idx) => `
        <article class="special-card reveal-on-scroll" style="--card-tilt: ${cardTilts[idx % cardTilts.length]}">
          <div class="special-card-top">
            <span class="special-num">${escapeHtml(romans[idx] || item.number)}</span>
            <span class="special-seal" aria-hidden="true">I</span>
          </div>
          <div class="special-medallion" aria-hidden="true">
            ${icons[idx % icons.length]}
          </div>
          <h3 class="special-title">${escapeHtml(item.title)}</h3>
          <p class="special-desc">${escapeHtml(item.description)}</p>
          <p class="special-note">${escapeHtml(item.note)}</p>
        </article>
      `
      )
      .join("");

    // Scene 04: Letter
    const l = DATA.letter;
    document.getElementById("letter-salutation").textContent = l.salutation;
    document.getElementById("letter-body").innerHTML = l.paragraphs
      .map((p) => `<p>${escapeHtml(p)}</p>`)
      .join("");
    document.getElementById("letter-closing").textContent = l.closing;
    document.getElementById("letter-signature").textContent = l.signature;
    document.getElementById("footer-note").textContent = l.footerNote;
  }

  /* --------------------------------------------------------------------------
     5. SCENE 02: POLAROID GALLERY & LIGHTBOX
     -------------------------------------------------------------------------- */
  function initGallery(audioCtrl) {
    const filtersEl = document.getElementById("gallery-filters");
    const gridEl = document.getElementById("polaroid-grid");
    const toggleAllBtn = document.getElementById("toggle-all-photos");

    let activeCategory = "all";
    let showAll = false;
    let visibleItems = [];
    let currentLightboxIndex = 0;

    // Render filter pills
    filtersEl.innerHTML = DATA.galleryCategories
      .map(
        (cat) => `
        <button
          type="button"
          class="filter-pill ${cat.id === "all" ? "active" : ""}"
          data-category="${escapeHtml(cat.id)}"
          role="tab"
          aria-selected="${cat.id === "all" ? "true" : "false"}"
        >
          ${escapeHtml(cat.label)}
        </button>
      `
      )
      .join("");

    function getFilteredPhotos() {
      const byCategory =
        activeCategory === "all"
          ? DATA.photos
          : DATA.photos.filter((p) => p.category === activeCategory);

      if (activeCategory === "all" && !showAll) {
        return byCategory.filter((p) => p.featured);
      }
      return byCategory;
    }

    function renderGrid() {
      visibleItems = getFilteredPhotos();
      gridEl.innerHTML = "";

      visibleItems.forEach((item, index) => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "polaroid-card";
        card.style.setProperty(
          "--tilt",
          `${POLAROID_TILTS[index % POLAROID_TILTS.length]}deg`
        );

        const src = encodeURI(MEDIA_BASE + item.file);
        const isVideo = item.type === "video";

        const mediaHtml = isVideo
          ? `<video src="${src}#t=0.001" muted loop playsinline preload="metadata"></video>
             <span class="polaroid-badge">Film</span>`
          : `<img src="${src}" alt="${escapeHtml(item.title)}" loading="lazy" decoding="async" />`;

        card.setAttribute("aria-label", item.title || "Open photo");
        card.innerHTML = `
          <div class="polaroid-frame">
            ${mediaHtml}
          </div>
        `;

        if (isVideo) {
          const vid = card.querySelector("video");
          card.addEventListener("mouseenter", () => vid && vid.play().catch(() => {}));
          card.addEventListener("mouseleave", () => vid && vid.pause());
        }

        card.addEventListener("click", () => openLightbox(index));
        gridEl.appendChild(card);
      });

      const hasMoreToToggle = DATA.photos.some((p) => !p.featured);
      if (activeCategory === "all" && hasMoreToToggle) {
        toggleAllBtn.style.display = "inline-flex";
        toggleAllBtn.textContent = showAll
          ? "Show curated highlights (12)"
          : `View full archive (${DATA.photos.length})`;
      } else {
        toggleAllBtn.style.display = "none";
      }
    }

    filtersEl.addEventListener("click", (e) => {
      const btn = e.target.closest(".filter-pill");
      if (!btn) return;
      activeCategory = btn.dataset.category;
      filtersEl.querySelectorAll(".filter-pill").forEach((pill) => {
        const isActive = pill === btn;
        pill.classList.toggle("active", isActive);
        pill.setAttribute("aria-selected", String(isActive));
      });
      renderGrid();
    });

    toggleAllBtn.addEventListener("click", () => {
      showAll = !showAll;
      renderGrid();
    });

    // Lightbox controls
    const lightbox = document.getElementById("lightbox");
    const backdrop = document.getElementById("lightbox-backdrop");
    const closeBtn = document.getElementById("lightbox-close");
    const prevBtn = document.getElementById("lightbox-prev");
    const nextBtn = document.getElementById("lightbox-next");
    const mediaWrap = document.getElementById("lightbox-media-wrap");

    function renderLightboxItem() {
      const item = visibleItems[currentLightboxIndex];
      if (!item) return;

      const src = encodeURI(MEDIA_BASE + item.file);
      mediaWrap.innerHTML = "";

      if (item.type === "video") {
        audioCtrl.pause(true);
        const video = document.createElement("video");
        video.src = src;
        video.controls = true;
        video.autoplay = true;
        video.playsInline = true;
        mediaWrap.appendChild(video);
      } else {
        audioCtrl.resumeIfPausedByVideo();
        const img = document.createElement("img");
        img.src = src;
        img.alt = item.title || "Memory photo";
        mediaWrap.appendChild(img);
      }
    }

    function openLightbox(index) {
      currentLightboxIndex = index;
      renderLightboxItem();
      lightbox.classList.add("is-open");
      lightbox.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    }

    function closeLightbox() {
      lightbox.classList.remove("is-open");
      lightbox.setAttribute("aria-hidden", "true");
      mediaWrap.innerHTML = "";
      document.body.style.overflow = "";
      audioCtrl.resumeIfPausedByVideo();
    }

    function stepLightbox(delta) {
      if (!visibleItems.length) return;
      currentLightboxIndex =
        (currentLightboxIndex + delta + visibleItems.length) % visibleItems.length;
      renderLightboxItem();
    }

    closeBtn.addEventListener("click", closeLightbox);
    backdrop.addEventListener("click", closeLightbox);
    prevBtn.addEventListener("click", () => stepLightbox(-1));
    nextBtn.addEventListener("click", () => stepLightbox(1));

    document.addEventListener("keydown", (e) => {
      if (!lightbox.classList.contains("is-open")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") stepLightbox(-1);
      if (e.key === "ArrowRight") stepLightbox(1);
    });

    // Touch swipe in lightbox
    let touchStartX = 0;
    lightbox.addEventListener(
      "touchstart",
      (e) => {
        touchStartX = e.changedTouches[0].screenX;
      },
      { passive: true }
    );
    lightbox.addEventListener(
      "touchend",
      (e) => {
        const dx = e.changedTouches[0].screenX - touchStartX;
        if (Math.abs(dx) > 48) {
          stepLightbox(dx > 0 ? -1 : 1);
        }
      },
      { passive: true }
    );

    renderGrid();
  }

  /* --------------------------------------------------------------------------
     6. SCENE 05: INTERACTIVE ENVELOPE & UNFOLDING LETTER
     -------------------------------------------------------------------------- */
  function initEnvelope(fireworks) {
    const wrapper = document.getElementById("envelope-wrapper");
    const envelope = document.getElementById("envelope");
    const waxSeal = document.getElementById("wax-seal");
    const letterCard = document.getElementById("letter-card");
    const closeLetterBtn = document.getElementById("close-letter-btn");
    const finaleBtn = document.getElementById("finale-fireworks-btn");
    const instructionEl = document.getElementById("envelope-instruction");
    const teddyMessenger = document.getElementById("teddy-messenger");
    const teddyBubbleText = document.getElementById("teddy-bubble-text");

    let isOpen = false;

    function openEnvelope() {
      if (isOpen) return;
      isOpen = true;
      envelope.classList.add("is-open");
      wrapper.classList.add("is-open");
      envelope.setAttribute("aria-expanded", "true");
      letterCard.setAttribute("aria-hidden", "false");
      instructionEl.textContent = "Happy Birthday, Itishree.";
      if (teddyBubbleText) teddyBubbleText.textContent = "Happy reading, Itishree";
      fireworks.launchSalvo(4, 300);
    }

    function closeEnvelope() {
      if (!isOpen) return;
      isOpen = false;
      envelope.classList.remove("is-open");
      wrapper.classList.remove("is-open");
      envelope.setAttribute("aria-expanded", "false");
      letterCard.setAttribute("aria-hidden", "true");
      instructionEl.textContent = "Click the wax seal to unfold your birthday letter.";
      if (teddyBubbleText) teddyBubbleText.textContent = "Here's a letter for you";
    }

    if (teddyMessenger) {
      teddyMessenger.addEventListener("click", () => {
        if (!isOpen) openEnvelope();
      });
    }

    waxSeal.addEventListener("click", (e) => {
      e.stopPropagation();
      openEnvelope();
    });

    envelope.addEventListener("click", () => {
      if (!isOpen) openEnvelope();
    });

    envelope.addEventListener("keydown", (e) => {
      if (!isOpen && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        openEnvelope();
      }
    });

    closeLetterBtn.addEventListener("click", closeEnvelope);
    finaleBtn.addEventListener("click", () => fireworks.launchSalvo(7, 260));
  }

  /* --------------------------------------------------------------------------
     6B. SCENE 06: BIRTHDAY CAKE & SPIRAL CANDLES (TAP OR BLOW TO WISH)
     -------------------------------------------------------------------------- */
  function initCakeWish(fireworks, audioCtrl) {
    const wishData = DATA.wish || {};
    const count = wishData.candleCount || 5;

    const cakeStage = document.getElementById("cake-stage");
    const candlesRow = document.getElementById("candles-row");
    const promptEl = document.getElementById("wish-prompt");
    const blowBtn = document.getElementById("blow-candles-btn");
    const micBtn = document.getElementById("mic-blow-btn");
    const relightBtn = document.getElementById("relight-candles-btn");
    const micStatus = document.getElementById("mic-status");
    const outcomeEl = document.getElementById("wish-outcome");
    const outcomeTitle = document.getElementById("wish-outcome-title");
    const outcomeMsg = document.getElementById("wish-outcome-message");

    if (!candlesRow) return;

    if (wishData.prompt) promptEl.textContent = wishData.prompt;
    outcomeTitle.textContent = wishData.grantedTitle || "Your wish is safe in the stars";
    outcomeMsg.textContent =
      wishData.grantedMessage ||
      "May everything you quietly wished for find its way to you this year.";

    const spiralThemes = [
      { c1: "#faf6ee", c2: "#9c7544" },
      { c1: "#e6f0f1", c2: "#19322f" },
      { c1: "#fff9ef", c2: "#c9a168" },
      { c1: "#f4e6df", c2: "#a8705e" },
      { c1: "#c7d9dc", c2: "#9c7544" },
    ];

    const candles = [];
    let wishGranted = false;
    let veilTimer = null;
    let redirectTimer = null;
    let micStream = null;
    let micCtx = null;
    let micRaf = null;

    function clearTransitionTimers() {
      if (veilTimer) {
        clearTimeout(veilTimer);
        veilTimer = null;
      }
      if (redirectTimer) {
        clearTimeout(redirectTimer);
        redirectTimer = null;
      }
      const veil = document.getElementById("page-transition-veil");
      if (veil) veil.classList.remove("is-active");
    }

    function stopMicrophone() {
      if (micRaf) {
        cancelAnimationFrame(micRaf);
        micRaf = null;
      }
      if (micStream) {
        micStream.getTracks().forEach((t) => t.stop());
        micStream = null;
      }
      if (micCtx) {
        micCtx.close().catch(() => {});
        micCtx = null;
      }
      micBtn.textContent = "Use microphone to blow";
    }

    function checkAllBlown() {
      if (wishGranted) return;
      const anyLit = candles.some((c) => !c.classList.contains("is-out"));
      if (!anyLit) {
        wishGranted = true;
        cakeStage.classList.add("all-blown");
        outcomeEl.classList.add("is-granted");
        blowBtn.classList.add("hidden");
        micBtn.classList.add("hidden");
        relightBtn.classList.remove("hidden");
        micStatus.textContent = "";
        stopMicrophone();
        fireworks.launchSalvo(6, 200);

        const veil = document.getElementById("page-transition-veil");
        veilTimer = setTimeout(() => {
          if (veil) veil.classList.add("is-active");
        }, 1250);

        redirectTimer = setTimeout(() => {
          const snap = audioCtrl ? audioCtrl.getSnapshot() : { playing: true, time: 0, savedAt: Date.now() };
          try {
            sessionStorage.setItem("itishree_music_state", JSON.stringify(snap));
          } catch (_) {}
          const params = new URLSearchParams({
            play: snap.playing ? "1" : "0",
            t: snap.time.toFixed(2),
          });
          window.location.href = `finale.html?${params.toString()}`;
        }, 2150);
      }
    }

    function extinguishCandle(candle) {
      if (!candle || candle.classList.contains("is-out")) return;
      candle.classList.add("is-out");
      candle.setAttribute("aria-pressed", "true");
      checkAllBlown();
    }

    candlesRow.innerHTML = "";

    for (let i = 0; i < count; i++) {
      const theme = spiralThemes[i % spiralThemes.length];
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "spiral-candle";
      btn.style.setProperty("--c1", theme.c1);
      btn.style.setProperty("--c2", theme.c2);
      btn.setAttribute("aria-label", `Spiral candle ${i + 1}, tap to blow out`);
      btn.setAttribute("aria-pressed", "false");
      btn.innerHTML = `
        <span class="candle-smoke" aria-hidden="true"></span>
        <span class="candle-flame" aria-hidden="true"></span>
        <span class="candle-wick" aria-hidden="true"></span>
        <span class="candle-body" aria-hidden="true"></span>
      `;
      btn.addEventListener("click", () => extinguishCandle(btn));
      candlesRow.appendChild(btn);
      candles.push(btn);
    }

    blowBtn.addEventListener("click", () => {
      const lit = candles.filter((c) => !c.classList.contains("is-out"));
      lit.forEach((c, idx) => {
        setTimeout(() => extinguishCandle(c), idx * 140);
      });
    });

    relightBtn.addEventListener("click", () => {
      clearTransitionTimers();
      wishGranted = false;
      cakeStage.classList.remove("all-blown");
      outcomeEl.classList.remove("is-granted");
      blowBtn.classList.remove("hidden");
      micBtn.classList.remove("hidden");
      relightBtn.classList.add("hidden");
      micStatus.textContent = "";
      candles.forEach((c) => {
        c.classList.remove("is-out");
        c.setAttribute("aria-pressed", "false");
      });
    });

    micBtn.addEventListener("click", async () => {
      if (micStream) {
        stopMicrophone();
        micStatus.textContent = "";
        return;
      }

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        micStatus.textContent =
          "Microphone isn't supported here — tap any candle or click Blow out the candles.";
        return;
      }

      try {
        micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        micCtx = new AudioCtx();
        const source = micCtx.createMediaStreamSource(micStream);
        const analyser = micCtx.createAnalyser();
        analyser.fftSize = 512;
        source.connect(analyser);

        const buf = new Uint8Array(analyser.frequencyBinCount);
        let lastBlowTime = 0;

        micBtn.textContent = "Stop microphone";
        micStatus.textContent = "Listening... blow gently toward your mic to blow them out.";

        const listenLoop = () => {
          if (!micStream || wishGranted) return;
          analyser.getByteTimeDomainData(buf);
          let sumSq = 0;
          for (let i = 0; i < buf.length; i++) {
            const v = (buf[i] - 128) / 128;
            sumSq += v * v;
          }
          const rms = Math.sqrt(sumSq / buf.length);
          const now = performance.now();

          if (rms > 0.095 && now - lastBlowTime > 260) {
            lastBlowTime = now;
            const nextLit = candles.find((c) => !c.classList.contains("is-out"));
            if (nextLit) extinguishCandle(nextLit);
          }

          micRaf = requestAnimationFrame(listenLoop);
        };

        listenLoop();
      } catch (err) {
        stopMicrophone();
        micStatus.textContent =
          "Microphone permission wasn't granted — tap any candle or click Blow out the candles.";
      }
    });
  }

  /* --------------------------------------------------------------------------
     7. SCROLL PROGRESS, SCENE OBSERVER & OPENING SEQUENCE
     -------------------------------------------------------------------------- */
  function initScrollAndObservers() {
    const progressBar = document.getElementById("top-progress-bar");
    const sceneDots = Array.from(document.querySelectorAll(".scene-dot"));
    const scenes = Array.from(document.querySelectorAll(".scene"));

    function updateScrollProgress() {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
      progressBar.style.width = `${pct}%`;
    }

    window.addEventListener("scroll", updateScrollProgress, { passive: true });
    updateScrollProgress();

    // Active scene tracking
    const sceneObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            sceneDots.forEach((dot) => {
              dot.classList.toggle("active", dot.dataset.scene === id);
            });
          }
        }
      },
      { threshold: 0.35 }
    );
    scenes.forEach((scene) => sceneObserver.observe(scene));

    // Scroll reveal elements
    const revealEls = document.querySelectorAll(".reveal-on-scroll");
    const revealObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.14, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  }

  function runPreloaderSequence(mainFireworks, audioCtrl, onComplete) {
    const preloader = document.getElementById("preloader");
    const preloaderCanvas = document.getElementById("preloader-canvas");
    const meterFill = document.getElementById("preloader-meter-fill");
    const statusEl = document.getElementById("preloader-status");
    const skipBtn = document.getElementById("preloader-skip");
    const bouquetBtn = document.getElementById("lily-bouquet-offer");
    const acceptBtn = document.getElementById("accept-lily-btn");

    if (!preloader || !preloaderCanvas) {
      document.body.classList.remove("is-preloading");
      onComplete();
      return;
    }

    const preloaderFireworks = new FireworksEngine(preloaderCanvas);
    let finished = false;
    let pageLoaded = document.readyState === "complete";
    let minDurationDone = false;
    let autoplayAllowed = false;
    let autoplayChecked = false;

    const finishPreloader = (accepted = false) => {
      if (finished) return;
      finished = true;
      meterFill.style.width = "100%";
      statusEl.textContent = "Welcome, Itishree";

      if (accepted) {
        preloader.classList.add("is-accepting");
        if (!prefersReducedMotion) {
          preloaderFireworks.launchSalvo(4, 150);
        }
      }

      setTimeout(() => {
        preloader.classList.add("is-done");
        document.body.classList.remove("is-preloading");
        onComplete();
        setTimeout(() => preloader.remove(), 1150);
      }, accepted ? 460 : 220);
    };

    const tryAutoExit = () => {
      if (finished) return;
      if (autoplayChecked && autoplayAllowed && pageLoaded && minDurationDone) {
        finishPreloader(true);
      } else if (autoplayChecked && !autoplayAllowed && pageLoaded && minDurationDone) {
        meterFill.style.width = "100%";
        statusEl.textContent = "Tap to take the lilies & enter with music";
        if (acceptBtn) acceptBtn.textContent = "Take the lilies & enter ♪";
        skipBtn.textContent = "Enter ♪";
      }
    };

    // Attempt autoplay immediately from the preloader; if blocked, wait for Enter click
    audioCtrl.tryAutoplay().then((started) => {
      autoplayChecked = true;
      autoplayAllowed = started;
      if (started) {
        statusEl.textContent = "Playing softly for you";
      }
      tryAutoExit();
    });

    const enterWithMusic = (accepted) => {
      audioCtrl.play();
      if (!accepted) {
        mainFireworks.launchSalvo(4, 240);
      }
      finishPreloader(accepted);
    };

    if (bouquetBtn) {
      bouquetBtn.addEventListener("click", () => enterWithMusic(true));
    }
    if (acceptBtn) {
      acceptBtn.addEventListener("click", () => enterWithMusic(true));
    }
    skipBtn.addEventListener("click", () => enterWithMusic(false));

    if (prefersReducedMotion) {
      meterFill.style.width = "100%";
      minDurationDone = true;
      pageLoaded = true;
      tryAutoExit();
      return;
    }

    if (!pageLoaded) {
      window.addEventListener(
        "load",
        () => {
          pageLoaded = true;
          tryAutoExit();
        },
        { once: true }
      );
    }

    // Gentle golden sparkles & fireworks behind the lily bouquet reaching forward
    setTimeout(() => preloaderFireworks.launchRocket(0.24, 0.24), 480);
    setTimeout(() => preloaderFireworks.launchRocket(0.76, 0.22), 950);
    setTimeout(() => preloaderFireworks.launchRocket(0.5, 0.16), 1850);
    setTimeout(() => preloaderFireworks.launchRocket(0.32, 0.2), 2600);
    setTimeout(() => preloaderFireworks.launchRocket(0.68, 0.2), 2900);

    const stages = [
      { time: 120, pct: "28%", text: "Bringing these to you" },
      { time: 1200, pct: "62%", text: "White lilies, just for you" },
      { time: 2350, pct: "90%", text: "Tap to enter with music" },
    ];

    stages.forEach((stage) => {
      setTimeout(() => {
        if (finished || (autoplayChecked && !autoplayAllowed && minDurationDone)) return;
        meterFill.style.width = stage.pct;
        if (!autoplayAllowed) {
          statusEl.textContent = stage.text;
        }
      }, stage.time);
    });

    setTimeout(() => {
      minDurationDone = true;
      tryAutoExit();
    }, 4200);

    // Failsafe if autoplay already started and a background asset is slow
    setTimeout(() => {
      if (autoplayAllowed && !finished) {
        pageLoaded = true;
        minDurationDone = true;
        tryAutoExit();
      }
    }, 5500);
  }

  function runOpeningSequence(fireworks) {
    const scene01 = document.getElementById("scene-celebration");
    const whisper = document.getElementById("intro-whisper");
    const reveal = document.getElementById("celebration-reveal");
    const replayBtn = document.getElementById("replay-fireworks-btn");

    if (prefersReducedMotion) {
      whisper.classList.add("is-shown", "is-settled");
      scene01.classList.add("curtain-lifted");
      reveal.classList.add("is-revealed");
      return;
    }

    whisper.classList.add("is-shown", "is-settled");
    scene01.classList.add("curtain-lifted");
    fireworks.launchSalvo(5, 300);

    setTimeout(() => {
      reveal.classList.add("is-revealed");
    }, 280);

    replayBtn.addEventListener("click", () => {
      fireworks.launchSalvo(7, 260);
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* --------------------------------------------------------------------------
     BOOT
     -------------------------------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", () => {
    populateStaticText();

    const ambientCanvas = document.getElementById("ambient-canvas");
    const fireworksCanvas = document.getElementById("fireworks-canvas");

    new AmbientParticles(ambientCanvas);
    const fireworks = new FireworksEngine(fireworksCanvas);
    const audioCtrl = new AudioController(DATA.music);

    // Restore song timestamp and skip preloader when returning from finale
    let returnedFromFinale = false;
    let shouldResumeOnReturn = false;
    try {
      const params = new URLSearchParams(window.location.search);
      const savedRaw = sessionStorage.getItem("itishree_music_state");
      const saved = savedRaw ? JSON.parse(savedRaw) : null;
      const tParam = parseFloat(params.get("t"));
      const playParam = params.get("play");
      returnedFromFinale = params.get("from") === "finale";
      shouldResumeOnReturn = playParam === "1" || Boolean(saved && saved.playing);

      if (Number.isFinite(tParam) && tParam > 0) {
        audioCtrl.restoreTime(tParam);
      } else if (saved && Number.isFinite(saved.time) && saved.time > 0) {
        audioCtrl.restoreTime(saved.time);
      }
    } catch (_) {}

    initGallery(audioCtrl);
    initEnvelope(fireworks);
    initCakeWish(fireworks, audioCtrl);
    initScrollAndObservers();

    if (returnedFromFinale) {
      const preloader = document.getElementById("preloader");
      if (preloader) preloader.remove();
      document.body.classList.remove("is-preloading");
      runOpeningSequence(fireworks);
      const wishSection = document.getElementById("scene-wish");
      if (wishSection) {
        setTimeout(() => wishSection.scrollIntoView({ behavior: "auto" }), 50);
      }
      if (shouldResumeOnReturn) {
        audioCtrl.tryAutoplay().then((ok) => {
          if (!ok) {
            document.addEventListener(
              "pointerdown",
              () => {
                if (!audioCtrl.isPlaying) audioCtrl.play();
              },
              { once: true }
            );
          }
        });
      }
    } else {
      runPreloaderSequence(fireworks, audioCtrl, () => runOpeningSequence(fireworks));
    }
  });
})();
