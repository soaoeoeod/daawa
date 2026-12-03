/* Original background music generated live in the browser (no audio files).
   Styles: musicbox (bright music box), hijaz (Arabic maqam, oud-like pluck), calm (soft pads + bells). */
(function (g) {
  let ctx, master, timer, playing = false, style = 'musicbox';
  let nextT = 0, step = 0;

  function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function rng(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }

  function makeReverb() {
    const len = ctx.sampleRate * 2.6, buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
    }
    const cv = ctx.createConvolver(); cv.buffer = buf; return cv;
  }

  function note(t, midi, dur, o) {
    o = o || {};
    const v = ctx.createGain(), f = ctx.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = o.cut || 5000;
    const peak = o.vol || .2, att = o.att || .005;
    v.gain.setValueAtTime(0, t);
    v.gain.linearRampToValueAtTime(peak, t + att);
    v.gain.exponentialRampToValueAtTime(.0008, t + dur);
    (o.waves || ['sine']).forEach((w, i) => {
      const osc = ctx.createOscillator(); osc.type = w;
      osc.frequency.value = mtof(midi) * (o.mult ? o.mult[i] : 1);
      if (o.detune) osc.detune.value = (i % 2 ? 1 : -1) * o.detune;
      const og = ctx.createGain(); og.gain.value = o.mix ? o.mix[i] : 1;
      osc.connect(og); og.connect(f);
      osc.start(t); osc.stop(t + dur + .05);
    });
    f.connect(v); v.connect(master);
  }

  /* --- pre-composed loops (generated once from a seed, then repeated so it feels like a tune) --- */
  const chordsMaj = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]]; // C Am F G
  const pent = [60, 62, 64, 67, 69, 72, 74, 76, 79];
  function buildMelody(seed, scale, bars, perBar) {
    const R = rng(seed); const out = []; let idx = Math.floor(scale.length / 2);
    for (let b = 0; b < bars; b++) {
      for (let s = 0; s < perBar; s++) {
        if (R() < .28) { out.push(null); continue; }
        idx += Math.round((R() - .5) * 3); idx = Math.max(0, Math.min(scale.length - 1, idx));
        out.push(scale[idx]);
      }
    }
    return out;
  }
  const mbMel = (() => { const a = buildMelody(17, pent, 4, 4); return a.concat(buildMelody(29, pent, 2, 4), a.slice(0, 8)); })();
  const hijaz = [62, 63, 66, 67, 69, 70, 72, 74, 75, 78];
  const hjMel = (() => { const a = buildMelody(41, hijaz, 4, 4); a[a.length - 1] = 62; const b = buildMelody(43, hijaz, 4, 4); b[b.length - 1] = 62; return a.concat(b); })();

  function schedule() {
    const look = .4;
    while (nextT < ctx.currentTime + look) {
      if (style === 'musicbox') {
        const beat = .42 / 2; // eighth note
        const bar = Math.floor(step / 8) % 4, ch = chordsMaj[bar], pat = [0, 1, 2, 3, 2, 1, 2, 1][step % 8];
        const n = pat === 3 ? ch[0] + 12 : ch[pat];
        note(nextT, n + 12, 1.4, { waves: ['sine', 'sine'], mult: [1, 4.01], mix: [1, .12], vol: .07 });
        if (step % 8 === 0) note(nextT, ch[0] - 12, 2.4, { waves: ['sine'], vol: .08 });
        if (step % 2 === 0) { const m = mbMel[(step / 2) % mbMel.length]; if (m) note(nextT, m + 12, 1.6, { waves: ['sine', 'triangle'], mult: [1, 2], mix: [1, .2], vol: .09 }); }
        nextT += beat;
      } else if (style === 'hijaz') {
        const beat = .36;
        if (step % 16 === 0) note(nextT, 50, beat * 16 + .5, { waves: ['sine', 'triangle'], mix: [1, .3], vol: .05, att: 1.2, cut: 900 });
        const m = hjMel[step % hjMel.length];
        if (m) {
          note(nextT, m - 12, 1.3, { waves: ['triangle', 'sawtooth'], mix: [1, .15], vol: .11, cut: 2200 });
          if (step % 4 === 2 && Math.random() < .35) note(nextT + beat / 2, m - 12, .8, { waves: ['triangle'], vol: .06, cut: 2000 });
        }
        if (step % 4 === 0) note(nextT, 38, .25, { waves: ['sine'], vol: .12, cut: 300 }); // soft daf-like low thump
        nextT += beat;
      } else { // calm
        const bar = .5 * 8;
        const ch = chordsMaj[step % 4];
        ch.forEach(n => note(nextT, n, bar + 1.5, { waves: ['sine', 'triangle'], detune: 6, mix: [1, .3], vol: .035, att: 1.6, cut: 1800 }));
        note(nextT, ch[0] - 12, bar + 1, { waves: ['sine'], vol: .05, att: 1 });
        [0, 1.5, 2.5].forEach((o, i) => { if (Math.random() < .7) note(nextT + o, pent[Math.floor(Math.random() * 5) + 4] + 12, 2.2, { waves: ['sine', 'sine'], mult: [1, 2.76], mix: [1, .2], vol: .05 }); });
        nextT += bar;
      }
      step++;
    }
  }

  g.Music = {
    get playing() { return playing; },
    start(s) {
      if (!s) return;
      style = s;
      try {
        if (!ctx) {
          ctx = new (g.AudioContext || g.webkitAudioContext)();
          master = ctx.createGain(); master.gain.value = 0;
          const rev = makeReverb(), wet = ctx.createGain(); wet.gain.value = .35;
          master.connect(ctx.destination); master.connect(rev); rev.connect(wet); wet.connect(ctx.destination);
        }
        ctx.resume();
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setTargetAtTime(1, ctx.currentTime, 1.2);
        nextT = ctx.currentTime + .1; step = 0;
        clearInterval(timer); timer = setInterval(schedule, 120); schedule();
        playing = true;
      } catch (e) { playing = false; }
    },
    stop() {
      if (!ctx) return;
      master.gain.setTargetAtTime(0, ctx.currentTime, .3);
      clearInterval(timer); playing = false;
    }
  };
})(window);
