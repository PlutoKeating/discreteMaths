// 顺序即学习路线。分钟数含纸笔练习和核对答案。
export const MODULES = [
  {
    id: 'logic', code: 'L', name: '逻辑与证明', exam: 'Test 01',
    signal: '把英文条件写成式子，逐行说明为什么能推出结论。',
    cards: [
      { id: 'l3', minutes: 5, title: '量词翻译与真假', sub: 'Translate · giving justification' },
      { id: 'l4', minutes: 5, title: '推理与反例', sub: 'Can the conclusion be drawn?' },
      { id: 'l2', minutes: 5, title: '等价变形', sub: 'Equivalent · no truth tables' },
      { id: 'l5', minutes: 7, title: '逆否与存在唯一', sub: 'Prove or disprove · unique' },
    ],
  },
  {
    id: 'relation', code: 'R', name: '集合、函数与关系', exam: 'Test 02',
    signal: '用箭头读矩阵，写性质证明，画整除关系图。',
    cards: [
      { id: 'r2', minutes: 5, title: '函数运算与双射', sub: 'Range · one-to-one correspondence' },
      { id: 'r3', minutes: 4, title: '关系矩阵与复合', sub: 'Inverse · complement · composition' },
      { id: 'r5', minutes: 4, title: '对称与传递闭包', sub: 'Symmetric closure · transitive closure' },
      { id: 'r4', minutes: 5, title: '关系性质判断', sub: 'Function · equivalence relation · partial order' },
      { id: 'r6', minutes: 3, title: '证明交集的对称性', sub: 'Prove or disprove · symmetric' },
      { id: 'r8', minutes: 7, title: '整除与 Hasse 图', sub: 'Bounds · total order · lattice' },
    ],
  },
  {
    id: 'counting', code: 'C', name: '计数与递推', exam: 'Tutorial 07',
    signal: '先练隔板法和递推初值，再辨认排列、组合与保底数量。',
    cards: [
      { id: 'c3', minutes: 5, title: '隔板法与装盒', sub: 'Bar + Object · labeled · at most one' },
      { id: 'c6', minutes: 7, title: '递推与初值', sub: 'Recurrence relation · initial conditions' },
      { id: 'c1', minutes: 3, title: '至少一次与圆桌', sub: 'At least one · rotation' },
      { id: 'c2', minutes: 3, title: '选位置与组合证明', sub: 'Bit string · combinatorial proof' },
      { id: 'c4', minutes: 3, title: '重复排列与相邻限制', sub: 'Exactly · consecutive' },
      { id: 'c5', minutes: 4, title: '鸽巢原理', sub: 'Guarantee · divisible by' },
    ],
  },
  {
    id: 'graph', code: 'G', name: '图论', exam: 'Tutorial 08–09',
    signal: '从度数开始，练习判图、画图、走回路和求色数。',
    cards: [
      { id: 'g1', minutes: 3, title: '图的类型与度数', sub: 'Degree · loop · pendant' },
      { id: 'g2', minutes: 4, title: '特殊图与二部图', sub: 'Draw · bipartite · complement' },
      { id: 'g3', minutes: 2, title: '逐边判断路径', sub: 'Path · simple · circuit' },
      { id: 'g4', minutes: 3, title: '判同构与写映射', sub: 'Isomorphic · isomorphism' },
      { id: 'g5', minutes: 3, title: '欧拉走遍每条边', sub: 'Euler path · Euler circuit' },
      { id: 'g6', minutes: 4, title: '哈密顿走遍每个点', sub: 'Hamilton circuit · Dirac · Ore' },
      { id: 'g7', minutes: 4, title: '平面图与区域数', sub: 'Planar · regions · homeomorphic' },
      { id: 'g8', minutes: 2, title: '求最少颜色', sub: 'Chromatic number' },
    ],
  },
  {
    id: 'kit', code: 'K', name: '闭卷自测', exam: '10 道混合题',
    signal: '用纸笔独立作答，再核对步骤，找出最该回看的题。',
    cards: [
      { id: 'k1', minutes: 20, title: '十题限时自测', sub: '15 分钟作答 · 5 分钟核对' },
    ],
  },
];

export const ALL_CARDS = MODULES.flatMap((m) => m.cards.map((c, i) => ({
  ...c, moduleId: m.id, moduleName: m.name, code: m.code + (i + 1),
})));

export const minutesOf = (cards) => cards.reduce((sum, c) => sum + c.minutes, 0);
export const STORAGE_KEY = 'dismath.final.v2';
