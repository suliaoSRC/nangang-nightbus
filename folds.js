// 红线折页。编号 0 1 / 2 3，栈始终按自底至顶的顺序保存。
const Folds = (() => {
  'use strict';
  const items = [0, 3, 2, 1];
  const movesets = ['LU', 'LD', 'RU', 'RD', 'UL', 'UR', 'DL', 'DR'];

  function lay(moves = '') {
    if (typeof moves !== 'string' || !/^(?:[LR][UD]?|[UD][LR]?)?$/.test(moves)) {
      throw new RangeError('每条折痕只能折一次，方向须为 L、R、U 或 D。');
    }
    const stacks = [[0], [1], [2], [3]];
    for (const dir of moves) {
      const bit = dir === 'L' || dir === 'R' ? 1 : 2;
      const side = dir === 'R' || dir === 'D' ? bit : 0;
      for (let cell = 0; cell < 4; cell++) {
        if ((cell & bit) !== side) continue;
        // 翻动的一整叠必须上下颠倒，再压到原地不动的那一叠上方。
        stacks[cell ^ bit].push(...stacks[cell].reverse());
        stacks[cell] = [];
      }
    }
    return stacks;
  }

  function check(f, moves = '') {
    const stacks = lay(moves);
    const first = moves.length > 0 ? lay(moves[0]) : stacks;
    const [x, y] = f.thread;
    return {
      thread: first.some(stack => stack.includes(x) && stack.includes(y)),
      base: stacks.some(stack => stack.length === 4 && stack[0] === f.base)
    };
  }

  function read(f, moves = '') {
    const pile = lay(moves).find(stack => stack.length === 4);
    // 两折前没有一叠完整的票，用 -1 标记尚不可读的四个位置。
    if (!pile) return [-1, -1, -1, -1];
    return pile.map((cell, column) => f.matrix[cell][column]);
  }

  function make(q, seed) {
    if (!Number.isInteger(seed) || seed < 0) throw new RangeError('seed 必须是非负整数。');
    const base = items.indexOf(q.items.indexOf(q.things[0]));
    if (base < 0) throw new RangeError('找不到南岗的失物。');

    // 低两位均匀轮换四对红线，连续两局先折方向不同。
    const thread = [[0, 1], [0, 2], [2, 3], [1, 3]][seed % 4].slice();
    const moves = movesets.find(m => {
      const result = check({thread, base}, m);
      return result.thread && result.base;
    });

    let state = (seed ^ Math.floor(seed / 4294967296) ^ 0x9241ad35) >>> 0;
    function pick(n) {
      state = (state + 0x9e3779b9) >>> 0;
      let x = Math.imul(state ^ (state >>> 16), 0x21f0aaad);
      x = Math.imul(x ^ (x >>> 15), 0x735a2d97);
      return Math.floor((((x ^ (x >>> 15)) >>> 0) / 4294967296) * n);
    }
    const symbols = [0, 1, 2, 3];
    for (let i = 3; i > 0; i--) {
      const j = pick(i + 1);
      [symbols[i], symbols[j]] = [symbols[j], symbols[i]];
    }
    const ids = symbols.slice(0, 2);
    const roles = pick(2) ? [1, 0, 2, 3] : [1, 0, 3, 2];
    const [a, b, c, d] = lay(moves).flat();
    const matrix = Array.from({length: 4}, () => Array(4));

    // 两折后，第 1、3 层互为对角，第 2、4 层也是。
    // 每对列在对角格间走四元循环，使任何合法折法都不重号、也不重人。
    // 同一个底格决定同一对暗号，重复底格的另一个折法必定改变受邀人。
    // 同一对受邀人也会出现两次，另一次的两个暗号都属于另外两人。
    function fill(column, order, cycle) {
      order.forEach((cell, i) => {
        matrix[cell][column] = cycle[i];
        matrix[cell ^ 3][column + 2] = cycle[(i + 1) % 4];
      });
    }
    fill(0, [a, b, c, d], symbols);
    fill(1, [b, a, c, d], roles);
    return {items: items.slice(), thread, base, moves, matrix, ids};
  }

  return {make, lay, read, check};
})();
