/* Motor Singleton de Voz Fenix + Subtítulos Reel (#F25C1F) + Hover & Focus Estricto (Hold) */

(function () {
  const RATES = [1, 1.25, 1.5, 2];

  const engine = window.__corpAudioEngine || {
    audio: new Audio(),
    activeId: null,
    pinnedId: null,
    positions: {},
    durations: {},
    rate: 1,
    ccEnabled: true,
    unlocked: false,
    needsUnlockHint: false,
    rafId: null,
    listeners: new Set(),
  };
  engine.audio.preload = 'metadata';
  window.__corpAudioEngine = engine;

  function emit() {
    engine.listeners.forEach((fn) => {
      try { fn(); } catch {}
    });
  }

  function startRaf() {
    if (engine.rafId !== null) return;
    const tick = () => {
      if (engine.activeId && !engine.audio.paused) {
        engine.positions[engine.activeId] = engine.audio.currentTime || 0;
        if (isFinite(engine.audio.duration) && engine.audio.duration > 0) {
          engine.durations[engine.activeId] = engine.audio.duration;
        }
        emit();
        engine.rafId = requestAnimationFrame(tick);
      } else {
        engine.rafId = null;
      }
    };
    engine.rafId = requestAnimationFrame(tick);
  }

  function stopRaf() {
    if (engine.rafId !== null) {
      cancelAnimationFrame(engine.rafId);
      engine.rafId = null;
    }
  }

  function markUnlocked() {
    if (!engine.unlocked) {
      engine.unlocked = true;
      engine.needsUnlockHint = false;
      emit();
    }
  }
  ['pointerdown', 'click', 'keydown'].forEach((ev) =>
    window.addEventListener(ev, markUnlocked, { passive: true })
  );

  engine.audio.addEventListener('loadedmetadata', () => {
    if (engine.activeId && isFinite(engine.audio.duration)) {
      engine.durations[engine.activeId] = engine.audio.duration;
      emit();
    }
  });
  engine.audio.addEventListener('durationchange', () => {
    if (engine.activeId && isFinite(engine.audio.duration)) {
      engine.durations[engine.activeId] = engine.audio.duration;
      emit();
    }
  });
  engine.audio.addEventListener('play', () => {
    engine.needsUnlockHint = false;
    startRaf();
    emit();
  });
  engine.audio.addEventListener('pause', () => {
    if (engine.activeId) engine.positions[engine.activeId] = engine.audio.currentTime || 0;
    stopRaf();
    emit();
  });
  engine.audio.addEventListener('ended', () => {
    if (engine.activeId) engine.positions[engine.activeId] = 0;
    engine.pinnedId = null;
    stopRaf();
    emit();
  });

  function formatTime(sec) {
    if (!isFinite(sec) || sec < 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  }

  function cleanScript(raw) {
    return String(raw || '').replace(/\[[^\]]+\]\s*/g, '').replace(/\s+/g, ' ').trim();
  }

  function buildReelBlocks(text) {
    const words = text.split(/\s+/).filter(Boolean);
    const wordMeta = words.map((w) => {
      let weight = Math.max(2, w.replace(/[^a-zA-ZáéíóúüñÁÉÍÓÚÜÑ0-9]/g, '').length);
      if (/[.?!…]$/.test(w)) weight += 6;
      else if (/[,;:]$/.test(w)) weight += 3;
      return { w, weight };
    });
    const totalWeight = wordMeta.reduce((acc, x) => acc + x.weight, 0) || 1;
    let cursor = 0;
    const timedWords = wordMeta.map((x) => {
      const start = cursor / totalWeight;
      cursor += x.weight;
      return { w: x.w, start, end: cursor / totalWeight };
    });

    const blocks = [];
    let current = [];
    for (let i = 0; i < timedWords.length; i++) {
      current.push(timedWords[i]);
      const endsPause = /[.?!…,;:]$/.test(timedWords[i].w);
      if (current.length >= 6 || (current.length >= 4 && endsPause) || i === timedWords.length - 1) {
        blocks.push({ start: current[0].start, end: current[current.length - 1].end, words: current });
        current = [];
      }
    }
    return blocks;
  }

  async function playItem(item, { pin = false } = {}) {
    const prevId = engine.activeId;
    if (prevId && prevId !== item.id) {
      engine.positions[prevId] = engine.audio.currentTime || 0;
      engine.pinnedId = null;
    }

    const isSame = engine.activeId === item.id;
    engine.activeId = item.id;
    if (pin) engine.pinnedId = item.id;

    if (!isSame || !engine.audio.src.endsWith(item.src)) {
      engine.audio.src = item.src;
      engine.audio.playbackRate = engine.rate;
      const saved = engine.positions[item.id] || 0;
      const dur = engine.durations[item.id] || 0;
      const resumeAt = dur > 0 && saved >= dur - 0.4 ? 0 : saved;
      if (resumeAt > 0) {
        const applySeek = () => { try { engine.audio.currentTime = resumeAt; } catch {} };
        if (engine.audio.readyState >= 1) applySeek();
        else engine.audio.addEventListener('loadedmetadata', applySeek, { once: true });
      }
    } else {
      engine.audio.playbackRate = engine.rate;
    }

    try {
      await engine.audio.play();
      engine.unlocked = true;
      engine.needsUnlockHint = false;
      emit();
    } catch {
      engine.needsUnlockHint = true;
      if (pin) engine.pinnedId = null;
      emit();
    }
  }

  function pauseItem(id, { clearPin = true } = {}) {
    if (engine.activeId !== id) return;
    if (clearPin) engine.pinnedId = null;
    if (!engine.audio.paused) {
      engine.positions[id] = engine.audio.currentTime || 0;
      engine.audio.pause();
    }
    emit();
  }

  function seekDelta(item, delta) {
    if (engine.activeId !== item.id) {
      engine.positions[item.id] = Math.max(0, (engine.positions[item.id] || 0) + delta);
      emit();
      return;
    }
    const dur = isFinite(engine.audio.duration) ? engine.audio.duration : 0;
    const next = Math.max(0, Math.min(dur || 9999, (engine.audio.currentTime || 0) + delta));
    engine.audio.currentTime = next;
    engine.positions[item.id] = next;
    emit();
  }

  function seekRatio(item, ratio) {
    const dur = engine.activeId === item.id && isFinite(engine.audio.duration)
      ? engine.audio.duration
      : engine.durations[item.id] || 0;
    if (!dur) return;
    const target = Math.max(0, Math.min(dur, dur * ratio));
    engine.positions[item.id] = target;
    if (engine.activeId === item.id) engine.audio.currentTime = target;
    emit();
  }

  function cycleRate() {
    engine.rate = RATES[(RATES.indexOf(engine.rate) + 1) % RATES.length];
    engine.audio.playbackRate = engine.rate;
    emit();
  }

  function toggleCC() {
    engine.ccEnabled = !engine.ccEnabled;
    emit();
  }

  function mountAudioPlayer(container, item, options = {}) {
    if (!container || !item) return;
    const compact = Boolean(options.compact);
    const clean = cleanScript(item.script);
    const blocks = buildReelBlocks(clean);
    let showText = false;
    let triggerTimer = null;
    let isHovered = false;
    let isFocused = false;

    container.innerHTML = `
      <div class="voice-player ${compact ? 'is-compact' : ''}" data-voice-id="${item.id}" tabindex="0">
        <div class="voice-top">
          <div class="voice-left">
            <button type="button" class="voice-play-btn" aria-label="Reproducir o pausar audio">▶</button>
            <div class="voice-meta">
              <div class="voice-title-row">
                <span class="voice-eq" aria-hidden="true"><i></i><i></i><i></i></span>
                <span class="voice-title">${item.title}</span>
              </div>
            </div>
          </div>
          <div class="voice-controls">
            <button type="button" class="voice-ctl" data-act="back">-10s</button>
            <button type="button" class="voice-ctl" data-act="fwd">+10s</button>
            <button type="button" class="voice-ctl" data-act="rate">1x</button>
            <button type="button" class="voice-ctl is-on" data-act="cc">CC</button>
            <button type="button" class="voice-ctl" data-act="txt">Texto</button>
          </div>
        </div>
        <div class="voice-progress-row">
          <div class="voice-bar" role="slider" aria-label="Progreso del audio" tabindex="0">
            <div class="voice-bar-fill"></div>
          </div>
          <span class="voice-time mono">0:00 / 0:00</span>
        </div>
        <div class="voice-reel" aria-live="polite"></div>
        <div class="voice-unlock hidden">Haz clic una vez en la página para activar la voz por hover o focus</div>
        <div class="voice-transcript hidden">${clean}</div>
      </div>
    `;

    const root = container.querySelector('.voice-player');
    const playBtn = root.querySelector('.voice-play-btn');
    const bar = root.querySelector('.voice-bar');
    const barFill = root.querySelector('.voice-bar-fill');
    const timeEl = root.querySelector('.voice-time');
    const reelEl = root.querySelector('.voice-reel');
    const unlockEl = root.querySelector('.voice-unlock');
    const transcriptEl = root.querySelector('.voice-transcript');
    const rateBtn = root.querySelector('[data-act="rate"]');
    const ccBtn = root.querySelector('[data-act="cc"]');
    const txtBtn = root.querySelector('[data-act="txt"]');

    function renderState() {
      const isCurrent = engine.activeId === item.id;
      const isPlaying = isCurrent && !engine.audio.paused;
      const isPinned = engine.pinnedId === item.id;
      const cur = isCurrent ? (engine.audio.currentTime || 0) : (engine.positions[item.id] || 0);
      const dur = isCurrent && isFinite(engine.audio.duration) ? engine.audio.duration : (engine.durations[item.id] || 0);
      const pct = dur > 0 ? Math.min(100, (cur / dur) * 100) : 0;

      root.classList.toggle('is-playing', isPlaying);
      playBtn.textContent = isPlaying ? '❚❚' : '▶';

      barFill.style.width = `${pct.toFixed(2)}%`;
      timeEl.textContent = `${formatTime(cur)} / ${formatTime(dur)}`;
      rateBtn.textContent = `${engine.rate}x`;
      ccBtn.classList.toggle('is-on', engine.ccEnabled);
      txtBtn.classList.toggle('is-on', showText);
      transcriptEl.classList.toggle('hidden', !showText);
      unlockEl.classList.toggle('hidden', !(isCurrent && engine.needsUnlockHint && !engine.unlocked));

      if (!engine.ccEnabled || !blocks.length) {
        reelEl.classList.add('hidden');
      } else {
        reelEl.classList.remove('hidden');
        const ratio = dur > 0 ? cur / dur : 0;
        const activeBlock =
          blocks.find((b) => ratio >= b.start && ratio <= b.end) ||
          (ratio >= 1 ? blocks[blocks.length - 1] : blocks[0]);
        reelEl.innerHTML = activeBlock.words
          .map((wObj) => {
            let cls = 'reel-word';
            if (isPlaying || cur > 0.1) {
              if (ratio >= wObj.start && ratio <= wObj.end) cls += ' is-active';
              else if (ratio > wObj.end) cls += ' is-past';
            }
            return `<span class="${cls}">${wObj.w}</span>`;
          })
          .join(' ');
      }
    }

    playBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isPlaying = engine.activeId === item.id && !engine.audio.paused;
      if (isPlaying) pauseItem(item.id, { clearPin: true });
      else playItem(item, { pin: true });
    });

    root.querySelector('[data-act="back"]').addEventListener('click', (e) => { e.stopPropagation(); seekDelta(item, -10); });
    root.querySelector('[data-act="fwd"]').addEventListener('click', (e) => { e.stopPropagation(); seekDelta(item, 10); });
    rateBtn.addEventListener('click', (e) => { e.stopPropagation(); cycleRate(); });
    ccBtn.addEventListener('click', (e) => { e.stopPropagation(); toggleCC(); });
    txtBtn.addEventListener('click', (e) => { e.stopPropagation(); showText = !showText; renderState(); });
    bar.addEventListener('click', (e) => {
      e.stopPropagation();
      const rect = bar.getBoundingClientRect();
      seekRatio(item, Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)));
    });

    function schedulePlay() {
      clearTimeout(triggerTimer);
      triggerTimer = setTimeout(() => {
        if (engine.activeId === item.id && !engine.audio.paused) return;
        playItem(item, { pin: false });
      }, 120);
    }

    function maybePause() {
      clearTimeout(triggerTimer);
      if (!isHovered && !isFocused && engine.activeId === item.id && engine.pinnedId !== item.id) {
        pauseItem(item.id, { clearPin: false });
      }
    }

    // Hover + Focus estricto (hold)
    const zone = options.hoverZoneEl || root;
    zone.addEventListener('mouseenter', () => { isHovered = true; schedulePlay(); });
    zone.addEventListener('mouseleave', () => { isHovered = false; maybePause(); });
    zone.addEventListener('focusin', () => { isFocused = true; schedulePlay(); });
    zone.addEventListener('focusout', (e) => {
      if (!zone.contains(e.relatedTarget)) {
        isFocused = false;
        maybePause();
      }
    });

    engine.listeners.add(renderState);
    renderState();
  }

  window.CORP_AUDIO = { mount: mountAudioPlayer, engine };
})();
