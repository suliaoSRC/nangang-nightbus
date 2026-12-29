// 排班钟。rings 存两圈各自归位后的空闲格，holes 负责按指针的实际朝向旋转。
const Watch = (() => {
  'use strict';
  const size = 12;
  const slots = Array.from({length: size}, (_, i) => i);
  const mod = n => ((n % size) + size) % size;
  const pad = n => String(n).padStart(2, '0');

  function time(n) {
    const minutes = 7 * 60 + n * 15;
    return pad(Math.floor(minutes / 60)) + ':' + pad(minutes % 60);
  }

  function holes(watch, role, pointer = 0) {
    const offset = pointer - watch.anchors[role];
    return watch.rings[role].map(n => mod(n + offset)).sort((a, b) => a - b);
  }

  // 低 12 位分别代表 07:00 至 09:45。相邻判断不将尾格接回首格。
  function count(mask) {
    let total = 0;
    while (mask) {
      mask &= mask - 1;
      total++;
    }
    return total;
  }
  function twoBreaks(mask) {
    const starts = mask & (mask >>> 1);
    const first = starts & -starts;
    // 排除第一个时段以及与它重叠的下一个起点。
    return (starts & ~(first | (first << 1))) !== 0;
  }
  function initial(mask, anchor) {
    return ((mask >>> anchor) | (mask << (size - anchor))) & 4095;
  }
  const schedule = [[], [], [], [], [], []];
  for (let mask = 0; mask < 4096; mask++) {
    const n = count(mask);
    if (n < 5 || n > 6 || !twoBreaks(mask)) continue;
    // 表盘上首尾相接，排除可能造成视觉误判的跨界空档。
    if ((mask & 1) && (mask & 2048)) continue;
    for (let anchor = 1; anchor <= 5; anchor++) {
      if (!(mask & (1 << anchor)) && twoBreaks(initial(mask, anchor))) {
        schedule[anchor].push(mask);
      }
    }
  }

  function make(seed) {
    if (!Number.isInteger(seed) || seed < 0) throw new RangeError('seed 必须是非负整数。');
    let state = (seed ^ Math.floor(seed / 4294967296) ^ 0x35f71c2d) >>> 0;
    function pick(n) {
      state = (state + 0x9e3779b9) >>> 0;
      let z = Math.imul(state ^ (state >>> 16), 0x21f0aaad);
      z = Math.imul(z ^ (z >>> 15), 0x735a2d97);
      return Math.floor((((z ^ (z >>> 15)) >>> 0) / 4294967296) * n);
    }
    const copper = 1 + pick(3);
    const blue = copper === 3 ? 4 + pick(2) : 3 + pick(3);
    const anchors = [copper, blue];
    const starts = slots.filter(n => n < 11 && !anchors.includes(n) && !anchors.includes(n + 1));
    const answer = starts[pick(starts.length)];
    const pair = 3 << answer;
    const candidates = anchors.map(a => schedule[a].filter(mask => (mask & pair) === pair));
    const [left, right] = candidates;

    // 有界遍历。所有锚点和合法起点组合均有配对，测试逐一验证。
    const offset = pick(left.length);
    for (let i = 0; i < left.length; i++) {
      const a = left[(offset + i) % left.length];
      const partners = right.filter(b => {
        const common = a & b;
        if ((common & (common >>> 1)) !== (1 << answer)) return false;
        if (!(common & ~pair)) return false;
        // 未旋转时，两圈不能已经共同露出正确的半小时。
        return (initial(a, copper) & initial(b, blue) & pair) !== pair;
      });
      if (partners.length) {
        const b = partners[pick(partners.length)];
        const rings = [a, b].map(mask => slots.filter(n => mask & (1 << n)));
        return {anchors, rings, answer};
      }
    }
    throw new Error('找不到满足排班条件的表盘。');
  }

  return {make, time, holes};
})();
