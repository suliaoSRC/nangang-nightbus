// 南岗夜班 · 全部音效由噪声、滤波器和短促的共振合成，不读取音频文件。
const Foley = (() => {
  'use strict';

  let ctx = null, master, weather, noise;
  let enabled = false, rainy = true, away = false;
  let dropTimer = null, sleepTimer = null, rainStop = null;
  let bed = null, lastTap = -1, lastDial = -1;
  const sources = new Map();
  const rand = (low, high) => low + Math.random() * (high - low);
  const on = () => enabled;
  const visible = () => !away && !(typeof document !== 'undefined' && document.hidden);
  const audible = () => enabled && visible() && ctx && ctx.state !== 'closed';

  function init() {
    if (ctx && ctx.state !== 'closed') return true;
    const root = typeof window !== 'undefined' ? window : null;
    const Audio = root && (root.AudioContext || root.webkitAudioContext);
    if (!Audio) return false;
    try {
      ctx = new Audio();
      master = ctx.createGain();
      master.gain.value = 0;
      master.connect(ctx.destination);
      weather = ctx.createGain();
      weather.gain.value = 0;
      weather.connect(master);
      // 左右声道分别生成。雨幕和纸张共用这一小段噪声，短音效随机抽取起点。
      noise = ctx.createBuffer(2, Math.floor(ctx.sampleRate * 4.3), ctx.sampleRate);
      for (let c = 0; c < 2; c++) {
        const data = noise.getChannelData(c);
        for (let i = 0; i < data.length; i++) data[i] = 2 * Math.random() - 1;
      }
      lastTap = lastDial = -1;
      return true;
    } catch (_) {
      try { if (ctx && ctx.close) safe(ctx.close()); } catch (_) {}
      ctx = null;
      return false;
    }
  }

  // 旧版 Safari 的 resume 和 suspend 可能不返回 Promise。
  function safe(result) {
    if (result && typeof result.catch === 'function') result.catch(() => {});
  }
  function wake() {
    if (ctx && ctx.state !== 'running' && ctx.resume) {
      try { safe(ctx.resume()); } catch (_) {}
    }
  }
  function fade(node, value, seconds) {
    const at = ctx.currentTime, gain = node.gain;
    if (gain.cancelAndHoldAtTime) gain.cancelAndHoldAtTime(at);
    else {
      const now = gain.value;
      gain.cancelScheduledValues(at);
      gain.setValueAtTime(now, at);
    }
    if (seconds) gain.linearRampToValueAtTime(value, at + seconds);
    else gain.setValueAtTime(value, at);
  }
  function filter(type, hz, q) {
    const node = ctx.createBiquadFilter();
    node.type = type;
    node.frequency.value = Math.min(hz, ctx.sampleRate * 0.45);
    node.Q.value = q;
    return node;
  }
  function env(at, peak, length, attack) {
    const node = ctx.createGain(), g = node.gain;
    g.setValueAtTime(0, at);
    g.linearRampToValueAtTime(peak, at + attack);
    g.exponentialRampToValueAtTime(0.00008, at + length);
    g.linearRampToValueAtTime(0, at + length + 0.003);
    return node;
  }

  // 保留活动声源，以便锁屏、翻页或关闭雨声时连已排队的声响一起取消。
  function release(src) {
    const info = sources.get(src);
    if (!info) return;
    sources.delete(src);
    src.onended = null;
    for (const n of info.nodes) {
      try { n.disconnect(); } catch (_) {}
    }
    if (bed === src) bed = null;
  }
  function stopSources(rainOnly) {
    for (const [src, info] of sources) {
      if (rainOnly && !info.rain) continue;
      try { src.stop(); } catch (_) {}
      release(src);
    }
  }
  function fire(nodes, bus, at, length, offset) {
    const src = nodes[0];
    sources.set(src, {nodes, rain: bus === weather});
    try {
      for (let i = 0; i < nodes.length; i++) nodes[i].connect(nodes[i + 1] || bus);
      src.onended = () => release(src);
      if (offset === undefined) src.start(at);
      else src.start(at, offset);
      if (length) src.stop(at + length + 0.008);
    } catch (_) { release(src); }
  }

  // 窄带摩擦声和单次衰减共振。频率滑向物体的余振，没有旋律或节拍循环。
  function brush(at, hz, q, level, length, attack = 0.002, bus = master) {
    const src = ctx.createBufferSource();
    src.buffer = noise;
    fire([src, filter('bandpass', hz, q), env(at, level, length, attack)],
      bus, at, length, rand(0, noise.duration - length - 0.05));
  }
  function ring(at, hz, tailHz, level, length, bus = master, pan = 0) {
    const src = ctx.createOscillator();
    src.type = 'sine';
    src.frequency.setValueAtTime(hz, at);
    src.frequency.exponentialRampToValueAtTime(tailHz, at + length * 0.65);
    const nodes = [src, env(at, level, length, 0.002)];
    if (pan && ctx.createStereoPanner) {
      const side = ctx.createStereoPanner();
      side.pan.value = pan;
      nodes.push(side);
    }
    fire(nodes, bus, at, length);
  }

  // 连续的摩擦与流动声。扫动滤波器，让起止位置和物体移动方向吻合。
  function sweep(at, length, lo, hi, q, peak, pan = 0) {
    const src = ctx.createBufferSource(), band = filter('bandpass', lo, q);
    const level = ctx.createGain(), g = level.gain;
    src.buffer = noise;
    band.frequency.setValueAtTime(band.frequency.value, at);
    band.frequency.exponentialRampToValueAtTime(Math.min(hi, ctx.sampleRate * 0.45), at + length);
    g.setValueAtTime(0, at);
    g.linearRampToValueAtTime(peak, at + length * 0.22);
    g.linearRampToValueAtTime(peak * 0.74, at + length * 0.68);
    g.linearRampToValueAtTime(0, at + length);
    const nodes = [src, band, level];
    if (pan && ctx.createStereoPanner) {
      const side = ctx.createStereoPanner();
      side.pan.setValueAtTime(-pan, at);
      side.pan.linearRampToValueAtTime(pan, at + length);
      nodes.push(side);
    }
    fire(nodes, master, at, length, rand(0, noise.duration - length - 0.05));
  }

  // 喉部每秒约 25 次不完全规律的脉冲，两个呼吸起伏共用一个短声源。
  function purr(at) {
    const src = ctx.createBufferSource(), length = 1.42, rate = ctx.sampleRate;
    const buf = ctx.createBuffer(1, Math.ceil(rate * length), rate);
    const x = buf.getChannelData(0);
    let phase = 0, pace = rand(24, 26), breath = 0;
    for (let i = 0; i < x.length; i++) {
      const t = i / rate;
      phase += pace / rate;
      if (phase >= 1) {
        phase -= 1;
        pace = rand(23.8, 26.2) + 1.2 * Math.sin(5 * t);
      }
      const pulse = Math.exp(-phase * 6.4);
      const resonance = Math.sin(phase * 25.13) + 0.42 * Math.sin(phase * 43.98);
      breath = 0.89 * breath + 0.11 * rand(-1, 1);
      const envelope = Math.sin(Math.PI * t / length) * (0.68 + 0.32 * Math.sin(9 * t - 1.25));
      x[i] = envelope * ((0.38 * pulse + 0.055) * breath + 0.24 * pulse * resonance);
    }
    src.buffer = buf;
    fire([src, filter('lowpass', 680, 0.65)], master, at, length);
  }

  // 茶流下面是短促、略上扬而互相重叠的气泡声，末尾单独落下两滴。
  function pour(at) {
    sweep(at, 0.89, 670, 1280, 0.85, 0.123);
    sweep(at + 0.06, 0.75, 3050, 1740, 0.62, 0.039);
    for (let j = 0; j < 12; j++) {
      const t = j < 10 ? j * 0.069 + rand(0, 0.045) : j === 10 ? 0.85 : 1.025;
      const f = rand(395, 1030) + t * 205;
      ring(at + t, f, f * rand(1.3, 1.8), rand(0.025, 0.047), rand(0.052, 0.098));
    }
  }
  function scheduleDrop() {
    clearTimeout(dropTimer);
    if (!audible() || !rainy) return;
    dropTimer = setTimeout(() => {
      if (!audible() || !rainy) return;
      if (ctx.state === 'running') {
        const at = ctx.currentTime, f = rand(510, 1320);
        const level = rand(0.009, 0.026);
        brush(at, f * 2.4, 1.35, level * 2, 0.073, 0.002, weather);
        ring(at, f, f * rand(1.15, 1.55), level, rand(0.06, 0.13), weather, rand(-0.75, 0.75));
      }
      scheduleDrop();
    }, rand(750, 3300));
  }
  function updateRain() {
    clearTimeout(dropTimer);
    clearTimeout(rainStop);
    if (!audible()) return;
    if (!rainy) {
      fade(weather, 0, 0.2);
      rainStop = setTimeout(() => { if (!rainy) stopSources(true); }, 240);
      return;
    }
    if (!bed) {
      bed = ctx.createBufferSource();
      bed.buffer = noise;
      bed.loop = true;
      const volume = ctx.createGain();
      volume.gain.value = 0.070;
      fire([bed, filter('highpass', 290, 0.57), filter('lowpass', 4250, 0.63), volume],
        weather, ctx.currentTime, 0, rand(0, noise.duration));
    }
    fade(weather, 1, 0.65);
    scheduleDrop();
  }

  function silenceNow() {
    if (!ctx) return;
    stopSources(false);
    if (ctx.state === 'closed') return;
    fade(master, 0, 0);
    fade(weather, 0, 0);
    try { if (ctx.suspend) safe(ctx.suspend()); } catch (_) {}
  }
  function sync() {
    clearTimeout(sleepTimer);
    clearTimeout(dropTimer);
    clearTimeout(rainStop);
    if (!ctx || ctx.state === 'closed') return;
    if (!audible()) {
      if (!visible()) silenceNow();
      else {
        fade(master, 0, 0.035);
        sleepTimer = setTimeout(() => { if (!audible()) silenceNow(); }, 55);
      }
      return;
    }
    wake();
    fade(master, 0.46, 0.035);
    updateRain();
  }
  function toggle() {
    if (!enabled && !init()) return false;
    enabled = !enabled;
    sync();
    return enabled;
  }
  function rain(value) {
    rainy = !!value;
    updateRain();
  }

  function play(name) {
    if (!audible()) return;
    wake();
    const t = ctx.currentTime;
    switch (name) {
      case 'tap':
        if (t - lastTap < 0.035) break;
        lastTap = t;
        brush(t, 1670, 0.85, 0.14, 0.046);
        ring(t, 460, 285, 0.068, 0.048);
        break;
      case 'paper':
        brush(t, 2450, 0.72, 0.17, 0.16, 0.02);
        brush(t + 0.035, 1080, 0.6, 0.18, 0.22, 0.047);
        brush(t + 0.106, 3650, 0.85, 0.087, 0.089, 0.008);
        break;
      case 'wiper':
        sweep(t, 0.40, 480, 1750, 1.3, 0.155, 0.53);
        sweep(t + 0.028, 0.34, 290, 450, 2.7, 0.20, 0.53);
        brush(t + 0.374, 350, 1.25, 0.21, 0.078);
        ring(t + 0.38, 158, 94, 0.067, 0.087);
        break;
      case 'purr':
        purr(t);
        break;
      case 'fold':
        sweep(t, 0.16, 920, 2670, 0.69, 0.108, -0.16);
        brush(t + 0.14, 1780, 0.51, 0.205, 0.086);
        brush(t + 0.157, 3420, 0.89, 0.09, 0.052);
        sweep(t + 0.21, 0.215, 3160, 1230, 1.15, 0.083, 0.24);
        break;
      case 'chair':
        brush(t, 410, 0.9, 0.16, 0.092);
        sweep(t + 0.016, 0.36, 335, 168, 1.9, 0.33, -0.15);
        sweep(t + 0.054, 0.248, 695, 395, 4.7, 0.18, -0.15);
        ring(t + 0.342, 171, 90, 0.122, 0.155);
        brush(t + 0.35, 610, 0.82, 0.16, 0.102);
        break;
      case 'tea':
        pour(t);
        break;
      case 'knock':
        for (const dt of [0, rand(0.155, 0.192)]) {
          const strength = dt ? 0.84 : 1;
          brush(t + dt, 1190, 0.85, strength * 0.134, 0.035);
          ring(t + dt, 272, 215, strength * 0.128, 0.128);
          ring(t + dt, 538, 498, strength * 0.046, 0.069);
        }
        break;
      case 'curtain':
        sweep(t, 0.66, 265, 820, 0.64, 0.18, 0.58);
        sweep(t + 0.055, 0.52, 1830, 890, 0.85, 0.068, 0.58);
        for (const dt of [0.102, 0.227, 0.325, 0.407, 0.473]) {
          brush(t + dt, rand(1150, 1750), 1.16, 0.09, 0.107, 0.014);
        }
        brush(t + 0.541, 520, 0.79, 0.155, 0.163, 0.017);
        break;
      case 'ok':
        brush(t, 1280, 1.6, 0.13, 0.063);
        ring(t, 810, 905, 0.105, 0.17);
        ring(t, 1985, 1970, 0.024, 0.082);
        break;
      case 'bad':
        brush(t, 510, 0.9, 0.25, 0.21, 0.012);
        ring(t, 213, 102, 0.15, 0.198);
        ring(t, 231, 126, 0.056, 0.155);
        break;
      case 'stamp':
        brush(t, 1800, 0.52, 0.31, 0.07);
        ring(t, 224, 91, 0.28, 0.175);
        ring(t, 398, 264, 0.105, 0.088);
        brush(t + 0.071, 810, 0.89, 0.13, 0.076);
        break;
      case 'bell':
        brush(t, 2220, 1.4, 0.145, 0.046);
        ring(t, 1090, 1086, 0.11, 1.22);
        ring(t, 1101, 1098, 0.048, 0.91);
        ring(t, 2678, 2660, 0.032, 0.51);
        ring(t, 4326, 4312, 0.011, 0.24);
        break;
      case 'dial':
        if (t - lastDial < 0.026) break;
        lastDial = t;
        brush(t, 2840, 1.55, 0.19, 0.052);
        ring(t, 1705, 1500, 0.059, 0.054);
        ring(t + 0.014, 622, 551, 0.075, 0.042);
        break;
      case 'open':
        brush(t, 2530, 1.3, 0.225, 0.089);
        ring(t, 1180, 880, 0.088, 0.112);
        brush(t + 0.042, 847, 0.73, 0.215, 0.25, 0.041);
        ring(t + 0.156, 358, 182, 0.19, 0.218);
        brush(t + 0.16, 1560, 0.54, 0.21, 0.107);
        ring(t + 0.164, 2096, 2080, 0.037, 0.35);
        break;
    }
  }
  if (typeof document !== 'undefined' && document.addEventListener) {
    document.addEventListener('visibilitychange', sync);
  }
  if (typeof window !== 'undefined' && window.addEventListener) {
    window.addEventListener('pagehide', () => { away = true; sync(); });
    window.addEventListener('pageshow', () => { away = false; sync(); });
  }
  return {toggle, on, play, rain};
})();
