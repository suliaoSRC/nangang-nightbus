// 四站登记簿。所有局内数据都可直接 JSON 序列化，模块不依赖页面或随机全局状态。
const RoutePuzzle = (() => {
  'use strict';

  const people = ['阿棉', '阿宽', '阿喜', '阿澄'];
  const items = ['木棉扇', '醒狮帽', '虾饺枕', '鱼形拖鞋'];
  const stations = ['南岗', '南海神庙', '文冲', '鱼珠'];

  // A–D 是按站序排列的人，a–d 是相同站序的物品。字母仅供模块内部使用。
  // 每组第 0 条公开，1–3 条甲持有，4–6 条乙持有。
  const templates = [
    [
      ['before', 'a', 'd'],
      ['next', 'A', 'b'],
      ['near', 'C', 'D'],
      ['different', 'D', 'c'],
      ['near', 'B', 'c'],
      ['near', 'A', 'B'],
      ['before', 'b', 'c']
    ],
    [
      ['end', 'd'],
      ['before', 'B', 'D'],
      ['end', 'A'],
      ['different', 'C', 'a'],
      ['same', 'D', 'd'],
      ['gap', 'A', 'C'],
      ['next', 'b', 'c']
    ],
    [
      ['late', 'C'],
      ['different', 'A', 'b'],
      ['far', 'B', 'D'],
      ['next', 'B', 'c'],
      ['sum5', 'B', 'c'],
      ['far', 'd', 'a'],
      ['early', 'a']
    ]
  ];
  const tests = {
    before: (x, y) => x < y,
    next: (x, y) => y === x + 1,
    near: (x, y) => Math.abs(x - y) === 1,
    different: (x, y) => x !== y,
    same: (x, y) => x === y,
    end: x => x === 0 || x === 3,
    gap: (x, y) => Math.abs(x - y) === 2,
    far: (x, y) => Math.abs(x - y) > 1,
    sum5: (x, y) => x + y + 2 === 5,
    early: x => x < 2,
    late: x => x >= 2
  };
  function entities(q) {
    const [A, B, C, D] = q.owners;
    const [a, b, c, d] = q.things;
    return {A, B, C, D, a, b, c, d};
  }
  function describe(ref, [op, l, r]) {
    const subject = k => k === k.toLowerCase() ? ref[k] + '的主人' : ref[k];
    const x = subject(l), y = r && subject(r);
    switch (op) {
      case 'before': return x + '比' + y + '先下车。';
      case 'next': return x + '下车后的下一站，' + y + '才下车。';
      case 'near': return x + '和' + y + '在相邻的两站下车，先后顺序不详。';
      case 'different': return ref[l] + '说，' + ref[r] + '不是自己的。';
      case 'same': return ref[l] + '认出了自己的' + ref[r] + '。';
      case 'end': return x + '是在南岗或鱼珠下的车。';
      case 'gap': return x + '和' + y + '的下车站之间正好隔了一站。';
      case 'far': return x + '和' + y + '各自下车，两处站点之间至少隔了一站。';
      case 'sum5': return '从南岗到鱼珠依次编号 1 至 4。把' + x + '下车的站号与' + y + '下车的站号相加，正好是 5。';
      case 'early': return x + '在前两站中的一站下车，即南岗或南海神庙。';
      case 'late': return x + '在后两站中的一站下车，即文冲或鱼珠。';
    }
  }
  function explain(q) {
    const {A, B, C, D, a, b, c, d} = entities(q);
    switch (q.variant) {
      case 0: return [
        A + '和' + B + '相邻，' + C + '和' + D + '也相邻。四人分成两对，正好一对占前两站，另一对占后两站。',
        A + '下车后的下一站轮到' + b + '的主人，后面还有' + c + '的主人。因此' + A + '只能在第一站或第二站下车。',
        '如果' + A + '在第二站，' + B + '就在第一站。此时' + b + '对应第三站，' + c + '对应第四站。' + B + '就不可能与' + c + '的主人相邻。',
        '所以' + A + '在南岗下车。' + B + '在南海神庙下车，落下了' + b + '。' + c + '的主人既要比' + b + '的主人晚下车，又要与' + B + '相邻，只能在文冲下车。',
        D + '否认丢了' + c + '，因此文冲下车的是' + C + '，鱼珠下车的是' + D + '。余下的' + a + '和' + d + '按先后顺序分别对应南岗和鱼珠。'
      ];
      case 1: return [
        D + '认领了' + d + '，所以只能在南岗或鱼珠下车。' + B + '比' + D + '先下车，排除了南岗。于是' + D + '带着' + d + '上车，在鱼珠下车时把它落下了。',
        A + '也只可能在两端下车，鱼珠已有人，所以' + A + '在南岗下车。',
        C + '与' + A + '的下车站之间正好隔了一站，因此' + C + '在文冲下车，余下的' + B + '在南海神庙下车。',
        b + '和' + c + '的主人按这个顺序在相邻两站下车。鱼珠已被' + d + '占用，只剩第一、二站或第二、三站这两种排法。',
        '假如这两件占第一、二站，文冲下车的' + C + '就只能是' + a + '的主人，与本人的话矛盾。于是南岗对应' + a + '，南海神庙对应' + b + '，文冲对应' + c + '。'
      ];
      case 2: return [
        B + '下车后的下一站轮到' + c + '的主人。按先后顺序，两人的站号只可能是 1 和 2、2 和 3、3 和 4。三组里只有 2 和 3 相加等于 5。',
        '所以' + B + '在南海神庙下车，' + c + '对应文冲。' + D + '与' + B + '的下车站之间至少隔一站，只能在鱼珠下车。',
        C + '在后两站下车，鱼珠已经有人，只剩文冲。因此' + C + '丢了' + c + '。余下的' + A + '在南岗下车。',
        a + '的主人在前两站下车。无论是第一站还是第二站，' + d + '的主人都不能在前两站下车，因为两站之间至少要隔一站。第三站已有' + c + '，所以' + d + '对应第四站鱼珠。',
        '前两站只剩' + a + '和' + b + '。' + A + '否认丢了' + b + '，所以南岗对应' + a + '，南海神庙对应' + b + '。'
      ];
    }
  }
  function hintsFor(q) {
    const {A, B, C, D, a, b, c, d} = entities(q);
    switch (q.variant) {
      case 0: return [
        '找两条只谈乘客、都说“相邻”的线索。四个人分成两对，能占哪些站？',
        A + '之后还要依次容纳' + b + '的主人和' + c + '的主人。' + A + '最晚只能在第二站下车。',
        '试把' + A + '放在第二站。' + B + '就会在第一站，' + c + '的主人却在第四站。两者不能相邻，所以应把' + A + '移到南岗。'
      ];
      case 1: return [
        '有人认领了一件失物。把关于这两者的线索连在一起读。',
        D + '只能在南岗或鱼珠下车，但还有人比' + D + '更早下车。这样就能定下两端的乘客。',
        '鱼珠已经对应' + d + '。试着把' + b + '和' + c + '依次排在第一、二站，再看看文冲下车的' + C + '会不会拿到自己否认过的物品。'
      ];
      case 2: return [
        '有两条线索说的是同一位乘客和同一件失物。把“下一站”和“站号相加”一起用。',
        '相邻站号的和只有 3、5、7 三种。和是 5 时，' + B + '在第二站下车，' + c + '对应第三站。',
        D + '不能在' + B + '旁边，只剩鱼珠。物品也能同样排除，' + a + '在前两站，' + d + '不能与它相邻，而第三站已有' + c + '。'
      ];
    }
  }
  function generate(seed) {
    if (!Number.isInteger(seed) || seed < 0) throw new RangeError('seed 必须是非负整数');
    let state = (seed ^ Math.floor(seed / 4294967296)) >>> 0;
    function random() {
      state = (state + 0x6d2b79f5) >>> 0;
      let z = state;
      z = Math.imul(z ^ (z >>> 15), z | 1);
      z ^= z + Math.imul(z ^ (z >>> 7), z | 61);
      return ((z ^ (z >>> 14)) >>> 0) / 4294967296;
    }
    function shuffle(input) {
      const a = input.slice();
      for (let i = a.length - 1; i > 0; --i) {
        const j = Math.floor(random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    }
    const q = {
      people: people.slice(), items: items.slice(), stations: stations.slice(),
      owners: shuffle(people), things: shuffle(items), variant: seed % 3
    };
    const ref = entities(q);
    q.clues = templates[q.variant].map(c => describe(ref, c));
    q.reason = explain(q);
    q.hints = hintsFor(q);
    return q;
  }
  function check(q, owners, things) {
    // 只指认已落笔的矛盾。涉及未填人物或失物时，即使可以推断，也不替玩家填格。
    const positions = {};
    for (let i = 0; i < 4; i++) {
      positions['ABCD'[i]] = owners.indexOf(q.owners[i]);
      positions['abcd'[i]] = things.indexOf(q.things[i]);
    }
    const errors = [];
    templates[q.variant].forEach(([op, l, r], index) => {
      const x = positions[l], y = positions[r];
      if (x < 0 || (r !== undefined && y < 0)) return;
      if (!tests[op](x, y)) errors.push(index);
    });
    return errors;
  }
  return {generate, check, explain};
})();
