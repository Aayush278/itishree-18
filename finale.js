/* ============================================================================
   FOR ITISHREE — GRAND FINALE FIREWORKS & SYNTHESIZED SOUND EFFECTS
   ============================================================================ */

(function () {
  "use strict";

  const DATA = window.ITISHREE_DATA || {};
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* --------------------------------------------------------------------------
     1. AMBIENT STARLIGHT CANVAS
     -------------------------------------------------------------------------- */
  class FinaleAmbient {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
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
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = this.width * this.dpr;
      this.canvas.height = this.height * this.dpr;
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    seed() {
      const count = Math.min(110, Math.max(45, Math.floor((this.width * this.height) / 14000)));
      this.stars = Array.from({ length: count }, () => ({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        r: Math.random() * 1.9 + 0.5,
        vy: -(Math.random() * 0.16 + 0.04),
        alpha: Math.random() * 0.55 + 0.2,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.025 + 0.008,
        color: Math.random() < 0.6 ? "246, 227, 185" : "215, 212, 245",
      }));
    }

    drawStatic() {
      this.ctx.clearRect(0, 0, this.width, this.height);
      for (const s of this.stars) {
        this.ctx.beginPath();
        this.ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        this.ctx.fillStyle = `rgba(${s.color}, ${s.alpha})`;
        this.ctx.fill();
      }
    }

    loop() {
      this.ctx.clearRect(0, 0, this.width, this.height);
      for (const s of this.stars) {
        s.y += s.vy;
        s.phase += s.speed;
        if (s.y < -8) s.y = this.height + 8;
        const a = s.alpha * (0.55 + 0.45 * Math.sin(s.phase));
        this.ctx.beginPath();
        this.ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        this.ctx.fillStyle = `rgba(${s.color}, ${a})`;
        this.ctx.fill();
      }
      requestAnimationFrame(() => this.loop());
    }
  }

  /* --------------------------------------------------------------------------
     2. WEB AUDIO FIREWORK SOUND ENGINE (LAUNCH WHOOSH, BOOM, CRACKLE)
     -------------------------------------------------------------------------- */
  class FireworkSoundEngine {
    constructor(onStateChange) {
      this.onStateChange = onStateChange;
      this.enabled = true;
      this.ctx = null;
      this.master = null;
      this.noiseBuffer = null;
      this.initContext();
    }

    initContext() {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      this.ctx = new AudioCtx();
      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -16;
      this.compressor.knee.value = 18;
      this.compressor.ratio.value = 6;

      this.master = this.ctx.createGain();
      this.master.gain.value = 0.55;
      this.master.connect(this.compressor);
      this.compressor.connect(this.ctx.destination);

      // Reusable 1.5s white noise buffer
      const length = Math.floor(this.ctx.sampleRate * 1.5);
      this.noiseBuffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      this.ctx.addEventListener("statechange", () => this.notifyState());
      this.notifyState();
    }

    notifyState() {
      if (this.onStateChange) {
        this.onStateChange({
          enabled: this.enabled,
          locked: Boolean(this.ctx && this.ctx.state === "suspended"),
        });
      }
    }

    async unlock() {
      if (!this.ctx) return false;
      if (this.ctx.state === "suspended") {
        try {
          await this.ctx.resume();
        } catch (_) {
          // Ignore if gesture wasn't accepted yet
        }
      }
      this.notifyState();
      return this.ctx.state === "running";
    }

    setEnabled(val) {
      this.enabled = val;
      if (this.master && this.ctx) {
        this.master.gain.setTargetAtTime(val ? 0.55 : 0.0001, this.ctx.currentTime, 0.04);
      }
      this.notifyState();
    }

    canPlay() {
      return this.enabled && this.ctx && this.ctx.state === "running";
    }

    playLaunch() {
      if (!this.canPlay() || !this.noiseBuffer) return;
      const now = this.ctx.currentTime;

      // Soft ascending air whoosh
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(650, now);
      filter.frequency.exponentialRampToValueAtTime(2200, now + 0.42);
      filter.Q.value = 2.4;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.08, now + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.46);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.master);
      src.start(now);
      src.stop(now + 0.48);

      // Subtle whistling shimmer
      const osc = this.ctx.createOscillator();
      const oscGain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(420 + Math.random() * 140, now);
      osc.frequency.exponentialRampToValueAtTime(1180 + Math.random() * 240, now + 0.36);

      oscGain.gain.setValueAtTime(0.0001, now);
      oscGain.gain.linearRampToValueAtTime(0.025, now + 0.05);
      oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);

      osc.connect(oscGain);
      oscGain.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.4);
    }

    playBurst(isBig = false) {
      if (!this.canPlay() || !this.noiseBuffer) return;
      const now = this.ctx.currentTime;

      // Sub-bass sky thump
      const sub = this.ctx.createOscillator();
      const subGain = this.ctx.createGain();
      sub.type = "sine";
      sub.frequency.setValueAtTime(isBig ? 120 : 105, now);
      sub.frequency.exponentialRampToValueAtTime(28, now + (isBig ? 0.52 : 0.38));

      subGain.gain.setValueAtTime(isBig ? 0.42 : 0.28, now);
      subGain.gain.exponentialRampToValueAtTime(0.0001, now + (isBig ? 0.56 : 0.42));

      sub.connect(subGain);
      subGain.connect(this.master);
      sub.start(now);
      sub.stop(now + 0.6);

      // Warm distant explosion roar
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(isBig ? 1900 : 1400, now);
      filter.frequency.exponentialRampToValueAtTime(220, now + (isBig ? 1.05 : 0.75));

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(isBig ? 0.45 : 0.3, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + (isBig ? 1.1 : 0.78));

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.master);
      noise.start(now);
      noise.stop(now + 1.15);

      if (isBig) {
        this.playCrackle(5);
      }
    }

    playCrackle(count = 4) {
      if (!this.canPlay() || !this.noiseBuffer) return;
      const baseTime = this.ctx.currentTime;

      for (let i = 0; i < count; i++) {
        const offset = 0.14 + Math.random() * 0.42;
        const t = baseTime + offset;

        const pop = this.ctx.createBufferSource();
        pop.buffer = this.noiseBuffer;

        const hp = this.ctx.createBiquadFilter();
        hp.type = "highpass";
        hp.frequency.value = 2600 + Math.random() * 1800;

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(0.09 + Math.random() * 0.07, t + 0.006);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.075);

        pop.connect(hp);
        hp.connect(gain);
        gain.connect(this.master);
        pop.start(t);
        pop.stop(t + 0.085);
      }
    }
  }

  /* --------------------------------------------------------------------------
     3. GRAND FINALE MULTI-PATTERN FIREWORKS ENGINE
     -------------------------------------------------------------------------- */
  class GrandFinaleFireworks {
    constructor(canvas, sound) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.sound = sound;
      this.rockets = [];
      this.sparks = [];
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.palette = [
        "246, 227, 185", // champagne bright
        "218, 179, 112", // antique ochre gold
        "255, 248, 234", // warm cream ivory
        "199, 217, 220", // pastel celadon mist
        "240, 206, 200", // blush cream
        "228, 197, 134", // warm gold
      ];
      this.resize();
      window.addEventListener("resize", () => this.resize());
      if (!prefersReducedMotion) {
        this.loop();
      }
    }

    resize() {
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = this.width * this.dpr;
      this.canvas.height = this.height * this.dpr;
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    launchTo(targetX, targetY, style) {
      if (prefersReducedMotion) return;
      const startX = this.width * (0.2 + Math.random() * 0.6);
      const clampedY = Math.max(this.height * 0.1, Math.min(this.height * 0.58, targetY));
      const travelY = Math.max(90, this.height - clampedY);
      const color = this.palette[Math.floor(Math.random() * this.palette.length)];
      const styles = ["chrysanthemum", "doubleRing", "willow", "starburst"];
      const chosenStyle = style || styles[Math.floor(Math.random() * styles.length)];

      const vy = -Math.sqrt(2 * 0.16 * travelY);
      const frames = Math.abs(vy) / 0.16;
      const vx = (targetX - startX) / Math.max(12, frames);

      this.rockets.push({
        x: startX,
        y: this.height + 8,
        vx,
        vy,
        targetY: clampedY,
        color,
        style: chosenStyle,
        trail: [],
      });

      this.sound.playLaunch();
    }

    launchRandom() {
      const tx = this.width * (0.08 + Math.random() * 0.84);
      const ty = this.height * (0.09 + Math.random() * 0.42);
      this.launchTo(tx, ty);
    }

    launchSalvo(count = 12, interval = 175) {
      if (prefersReducedMotion) return;
      for (let i = 0; i < count; i++) {
        setTimeout(() => {
          const tx = this.width * (0.08 + ((i + Math.random() * 0.55) / count) * 0.84);
          const ty = this.height * (0.08 + Math.random() * 0.4);
          const styles = ["doubleRing", "willow", "chrysanthemum", "starburst"];
          this.launchTo(tx, ty, styles[i % styles.length]);
        }, i * interval);
      }
    }

    explode(x, y, primaryColor, style) {
      const isBig = style === "doubleRing" || style === "willow";
      this.sound.playBurst(isBig);

      const secondary = this.palette[Math.floor(Math.random() * this.palette.length)];
      const baseCount = this.width < 600 ? 84 : 132;

      if (style === "doubleRing") {
        this.spawnRing(x, y, baseCount, 5.9, primaryColor, 0.011, 1.9);
        this.spawnRing(x, y, Math.floor(baseCount * 0.6), 3.3, secondary, 0.014, 1.5);
      } else if (style === "willow") {
        for (let i = 0; i < baseCount; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = Math.random() * 5.2 + 1.3;
          this.sparks.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            alpha: 1,
            decay: Math.random() * 0.0055 + 0.006,
            gravity: 0.058,
            drag: 0.969,
            radius: Math.random() * 2.0 + 1.05,
            color: i % 4 === 0 ? "255, 247, 234" : "246, 227, 185",
            history: [],
          });
        }
      } else if (style === "starburst") {
        const points = 7;
        for (let i = 0; i < baseCount; i++) {
          const arm = i % points;
          const angle = (Math.PI * 2 * arm) / points + (Math.random() - 0.5) * 0.16;
          const speed = 1.8 + Math.random() * 5.2;
          this.sparks.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            alpha: 1,
            decay: 0.0105 + Math.random() * 0.008,
            gravity: 0.042,
            drag: 0.974,
            radius: Math.random() * 1.9 + 1.0,
            color: i % 3 === 0 ? secondary : primaryColor,
            history: [],
          });
        }
      } else {
        this.spawnRing(x, y, baseCount, 5.6, primaryColor, 0.0115, 1.8);
      }
    }

    spawnRing(x, y, count, maxSpeed, color, decayBase, radiusBase) {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
        const speed = maxSpeed * (0.45 + Math.random() * 0.65);
        this.sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: decayBase + Math.random() * 0.009,
          gravity: 0.042,
          drag: 0.972,
          radius: radiusBase + Math.random() * 0.9,
          color,
          history: [],
        });
      }
    }

    loop() {
      // Soft motion trail clear
      this.ctx.clearRect(0, 0, this.width, this.height);

      for (let i = this.rockets.length - 1; i >= 0; i--) {
        const r = this.rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 9) r.trail.shift();

        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.16;

        for (let t = 0; t < r.trail.length; t++) {
          const pt = r.trail[t];
          const a = ((t + 1) / r.trail.length) * 0.65;
          this.ctx.beginPath();
          this.ctx.arc(pt.x, pt.y, 1.5, 0, Math.PI * 2);
          this.ctx.fillStyle = `rgba(${r.color}, ${a})`;
          this.ctx.fill();
        }

        this.ctx.beginPath();
        this.ctx.arc(r.x, r.y, 2.4, 0, Math.PI * 2);
        this.ctx.fillStyle = "rgba(255, 252, 240, 0.96)";
        this.ctx.fill();

        if (r.vy >= 0 || r.y <= r.targetY) {
          this.explode(r.x, r.y, r.color, r.style);
          this.rockets.splice(i, 1);
        }
      }

      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.history.push({ x: s.x, y: s.y });
        if (s.history.length > 6) s.history.shift();

        s.x += s.vx;
        s.y += s.vy;
        s.vx *= s.drag;
        s.vy *= s.drag;
        s.vy += s.gravity;
        s.alpha -= s.decay;

        if (s.alpha <= 0.02) {
          this.sparks.splice(i, 1);
          continue;
        }

        if (s.history.length > 1) {
          this.ctx.beginPath();
          this.ctx.moveTo(s.history[0].x, s.history[0].y);
          this.ctx.lineTo(s.x, s.y);
          this.ctx.strokeStyle = `rgba(${s.color}, ${s.alpha * 0.6})`;
          this.ctx.lineWidth = s.radius * 0.92;
          this.ctx.stroke();
        }

        this.ctx.beginPath();
        this.ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        this.ctx.fillStyle = `rgba(${s.color}, ${s.alpha})`;
        this.ctx.fill();
      }

      requestAnimationFrame(() => this.loop());
    }
  }

  /* --------------------------------------------------------------------------
     4. CONTINUOUS SONG HANDOFF (Pal Pal Dil Ke Paas)
     -------------------------------------------------------------------------- */
  class FinaleMusicController {
    constructor(config, onStateChange) {
      this.config = config || {};
      this.onStateChange = onStateChange;
      this.audioEl = null;
      this.wantsPlay = true;
      this.isPlaying = false;
      this.locked = false;
      this.targetTime = 0;

      this.readSavedState();

      if (this.config.src) {
        this.audioEl = new Audio(encodeURI(this.config.src));
        this.audioEl.loop = true;
        this.audioEl.volume = 0.44;
        this.audioEl.addEventListener("loadedmetadata", () => {
          this.applyStartTime();
        });
        this.audioEl.addEventListener("error", () => {
          this.audioEl = null;
          this.isPlaying = false;
          this.locked = false;
          this.notify();
        });
      }

      this.notify();
    }

    readSavedState() {
      try {
        const params = new URLSearchParams(window.location.search);
        const raw = sessionStorage.getItem("itishree_music_state");
        const saved = raw ? JSON.parse(raw) : null;

        const playParam = params.get("play");
        if (playParam === "0") {
          this.wantsPlay = false;
        } else if (saved && saved.playing === false) {
          this.wantsPlay = false;
        } else {
          this.wantsPlay = true;
        }

        const tParam = parseFloat(params.get("t"));
        const elapsed =
          saved && saved.savedAt
            ? Math.min(3, Math.max(0, (Date.now() - saved.savedAt) / 1000))
            : 0.25;
        if (Number.isFinite(tParam) && tParam > 0) {
          this.targetTime = tParam + elapsed;
        } else if (saved && Number.isFinite(saved.time) && saved.time > 0) {
          this.targetTime = saved.time + elapsed;
        }
      } catch (_) {}
    }

    applyStartTime() {
      if (!this.audioEl || this.targetTime <= 0) return;
      try {
        const dur = this.audioEl.duration;
        this.audioEl.currentTime =
          Number.isFinite(dur) && dur > 0 ? this.targetTime % dur : this.targetTime;
        this.targetTime = 0;
      } catch (_) {}
    }

    notify() {
      if (this.onStateChange) {
        this.onStateChange({
          hasAudio: Boolean(this.audioEl),
          wantsPlay: this.wantsPlay,
          isPlaying: this.isPlaying,
          locked: this.locked,
        });
      }
    }

    async tryPlay() {
      if (!this.audioEl || !this.wantsPlay || this.isPlaying) return false;
      if (this.audioEl.readyState >= 1) {
        this.applyStartTime();
      }
      try {
        await this.audioEl.play();
        this.isPlaying = true;
        this.locked = false;
        this.notify();
        return true;
      } catch (_) {
        this.isPlaying = false;
        this.locked = true;
        this.notify();
        return false;
      }
    }

    toggle() {
      if (!this.audioEl) return;
      if (this.isPlaying) {
        this.wantsPlay = false;
        this.isPlaying = false;
        this.locked = false;
        this.audioEl.pause();
        this.notify();
      } else {
        this.wantsPlay = true;
        this.tryPlay();
      }
    }

    saveState() {
      try {
        sessionStorage.setItem(
          "itishree_music_state",
          JSON.stringify({
            playing: this.isPlaying,
            time: this.audioEl ? this.audioEl.currentTime : 0,
            savedAt: Date.now(),
          })
        );
      } catch (_) {}
    }
  }

  /* --------------------------------------------------------------------------
     5. BOOT FINALE PAGE
     -------------------------------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", () => {
    const wish = DATA.wish || {};
    const titleEl = document.getElementById("finale-title");
    const subtitleEl = document.getElementById("finale-subtitle");
    const salvoBtn = document.getElementById("finale-salvo-btn");
    const musicBtn = document.getElementById("finale-music-btn");
    const soundBtn = document.getElementById("finale-sound-btn");
    const backBtn = document.getElementById("finale-back-btn");
    const unlockBanner = document.getElementById("sound-unlock-banner");

    if (wish.grantedTitle) titleEl.textContent = wish.grantedTitle;
    if (wish.grantedMessage) subtitleEl.textContent = wish.grantedMessage;

    new FinaleAmbient(document.getElementById("finale-ambient-canvas"));

    let sfxState = { enabled: true, locked: false };
    let musicState = { hasAudio: true, wantsPlay: true, isPlaying: false, locked: false };

    const syncUnlockBanner = () => {
      const needsSfxUnlock = sfxState.enabled && sfxState.locked;
      const needsMusicUnlock = musicState.hasAudio && musicState.wantsPlay && musicState.locked;
      if (needsSfxUnlock || needsMusicUnlock) {
        unlockBanner.classList.remove("hidden");
      } else {
        unlockBanner.classList.add("hidden");
      }
    };

    const sound = new FireworkSoundEngine((state) => {
      sfxState = state;
      soundBtn.setAttribute("aria-pressed", String(state.enabled));
      if (!state.enabled) {
        soundBtn.textContent = "Fireworks SFX: Off";
      } else if (state.locked) {
        soundBtn.textContent = "Enable SFX";
      } else {
        soundBtn.textContent = "Fireworks SFX: On";
      }
      syncUnlockBanner();
    });

    const music = new FinaleMusicController(DATA.music, (state) => {
      musicState = state;
      if (!state.hasAudio) {
        musicBtn.classList.add("hidden");
        syncUnlockBanner();
        return;
      }
      musicBtn.setAttribute("aria-pressed", String(state.isPlaying));
      if (state.isPlaying) {
        musicBtn.textContent = "Music: On";
      } else if (state.locked && state.wantsPlay) {
        musicBtn.textContent = "Resume Music";
      } else {
        musicBtn.textContent = "Music: Off";
      }
      syncUnlockBanner();
    });

    const fireworks = new GrandFinaleFireworks(
      document.getElementById("finale-fireworks-canvas"),
      sound
    );

    // Attempt continuous playback + firework audio unlock immediately on arrival
    sound.unlock();
    music.tryPlay();

    const unlockAllAudio = () => {
      sound.unlock();
      if (music.wantsPlay && !music.isPlaying) {
        music.tryPlay();
      }
    };

    const handlePointer = (e) => {
      unlockAllAudio();
      if (
        e.type === "pointerdown" &&
        !e.target.closest("button") &&
        !e.target.closest("a")
      ) {
        fireworks.launchTo(e.clientX, e.clientY);
      }
    };

    document.addEventListener("pointerdown", handlePointer);
    document.addEventListener("keydown", unlockAllAudio, { once: true });

    unlockBanner.addEventListener("click", () => {
      unlockAllAudio();
      fireworks.launchSalvo(6, 200);
    });

    musicBtn.addEventListener("click", () => {
      music.toggle();
    });

    soundBtn.addEventListener("click", async () => {
      if (sound.ctx && sound.ctx.state === "suspended") {
        await sound.unlock();
        sound.setEnabled(true);
        return;
      }
      sound.setEnabled(!sound.enabled);
    });

    salvoBtn.addEventListener("click", () => {
      unlockAllAudio();
      fireworks.launchSalvo(14, 150);
    });

    if (backBtn) {
      backBtn.addEventListener("click", (e) => {
        music.saveState();
        e.preventDefault();
        const t = music.audioEl ? music.audioEl.currentTime.toFixed(2) : "0";
        const playFlag = music.isPlaying ? "1" : "0";
        window.location.href = `index.html?from=finale&play=${playFlag}&t=${t}#scene-wish`;
      });
    }

    // Opening salvo + dense continuous grand finale sky show
    if (!prefersReducedMotion) {
      fireworks.launchSalvo(12, 180);

      setInterval(() => {
        if (!document.hidden) {
          fireworks.launchRandom();
          if (Math.random() < 0.4) {
            setTimeout(() => fireworks.launchRandom(), 140);
          }
        }
      }, 520);

      setInterval(() => {
        if (!document.hidden) {
          fireworks.launchSalvo(7, 190);
        }
      }, 4200);
    }
  });
})();
