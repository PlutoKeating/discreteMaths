// 期末冲刺站的全部目录数据。每张考点卡对应 Final/cards/<id>.md。
// level: 3 = 必考，2 = 常考，1 = 了解即可。

export const LEVELS = {
  3: { label: '必考', hint: '大题主干，先拿下' },
  2: { label: '常考', hint: '小题或大题的一问' },
  1: { label: '了解', hint: '出现概率低，最后看' },
};

export const MODULES = [
  {
    id: 'logic',
    code: 'L',
    name: 'Logic 逻辑与证明',
    chapters: 'Ch 1.1–1.6',
    exam: '考证明',
    signal: '期末提示写明 Logic → Proof：等价变形、带量词的推理、英文证明是主战场。',
    cards: [
      { id: 'l1', level: 3, title: '命题与条件句', sub: 'p→q 何时为假、necessary / sufficient、逆否命题' },
      { id: 'l2', level: 3, title: '逻辑等价：不画真值表', sub: '等价律三板斧，不等价就给反例' },
      { id: 'l3', level: 3, title: '量词：翻译、否定、判真假', sub: '∀ 配 →，∃ 配 ∧；嵌套量词看先后手' },
      { id: 'l4', level: 3, title: '推理规则：结论能不能推出', sub: '逐行写理由的形式化证明与两大谬误' },
      { id: 'l5', level: 3, title: '证明方法与英文模板', sub: '直接、逆否、反证、分情况、存在唯一、反例' },
    ],
  },
  {
    id: 'relation',
    code: 'R',
    name: 'Set / Function / Relation',
    chapters: 'Ch 2.1–2.3, 9.1–9.6',
    exam: '考证明 + 画图',
    signal: '期末提示写明 Proof + Drawing：性质证明、有向图、矩阵、Hasse 图都要会画会写。',
    cards: [
      { id: 'r1', level: 2, title: '集合：记号、运算与恒等式证明', sub: '∈ 与 ⊆、幂集、笛卡尔积、双向包含证明' },
      { id: 'r2', level: 3, title: '函数：单射、满射、双射', sub: '复合、值域、限制定义域改造成双射' },
      { id: 'r3', level: 3, title: '关系的表示与运算', sub: '有向图、0-1 矩阵、逆、补、复合、幂' },
      { id: 'r4', level: 3, title: '关系的六种性质', sub: '列表、文字、公式、矩阵、图五种给法怎么判' },
      { id: 'r5', level: 3, title: '闭包', sub: '自反、对称、传递闭包与 Warshall 算法' },
      { id: 'r6', level: 3, title: '关系证明题', sub: 'Prove or disprove 的固定写法' },
      { id: 'r7', level: 3, title: '等价关系、等价类、划分', sub: '三步证明，类与划分互相转换' },
      { id: 'r8', level: 3, title: '偏序与 Hasse 图', sub: '画图、极大极小、上下界、全序、格、字典序' },
    ],
  },
  {
    id: 'counting',
    code: 'C',
    name: 'Counting 计数',
    chapters: 'Ch 6.1–6.3, 6.5, 8.1',
    exam: '考隔板法 + 递推关系',
    signal: '期末提示写明 Bar + Object 与 Recurrence Relation：老师点名的两类题，隔板法与递推建模要练到能直接写。',
    cards: [
      { id: 'c1', level: 2, title: '计数基本原理', sub: '乘法、加法、容斥、除法与补集法' },
      { id: 'c2', level: 2, title: '排列、组合与恒等式证明', sub: 'P(n,r)、C(n,r)、组合证明与代数证明' },
      { id: 'c3', level: 3, title: '隔板法 Bar + Object', sub: '可重复选取、方程整数解、带约束变形、重复元素排列' },
      { id: 'c4', level: 2, title: '物体放进盒子', sub: '物体与盒子是否可区分的四种情形' },
      { id: 'c5', level: 2, title: '鸽巢原理', sub: '至少取几个才能保证、存在性说明' },
      { id: 'c6', level: 3, title: '递推关系建模', sub: '按开头分类，写递推式、初值、算到指定项' },
    ],
  },
  {
    id: 'graph',
    code: 'G',
    name: 'Graph 图论',
    chapters: 'Ch 10.1–10.5, 10.7, 10.8',
    exam: '不考证明',
    signal: '期末提示写明 No proof：考判断、计算、画图、构造，理由一两句话说清即可。',
    cards: [
      { id: 'g1', level: 3, title: '图的类型、度数与握手定理', sub: '五类图、度序列、能不能画出来' },
      { id: 'g2', level: 3, title: '特殊图与二部图', sub: 'Kₙ、Cₙ、Wₙ、Qₙ、K_{m,n}、补图、树' },
      { id: 'g3', level: 2, title: '路径、回路与连通性', sub: 'path、simple、circuit、连通分量、强弱连通' },
      { id: 'g4', level: 3, title: '图同构', sub: '不同构找不变量，同构写出对应 f' },
      { id: 'g5', level: 3, title: '欧拉通路与欧拉回路', sub: '数奇度顶点，再把回路走出来' },
      { id: 'g6', level: 3, title: '哈密顿通路与哈密顿回路', sub: 'Dirac、Ore 与「不存在」的四种理由' },
      { id: 'g7', level: 3, title: '平面图', sub: '欧拉公式 r = e − v + 2、K₅ 与 K₃,₃、同胚' },
      { id: 'g8', level: 3, title: '图着色', sub: '色数的上下界夹逼、排考试时间表' },
    ],
  },
  {
    id: 'kit',
    code: 'K',
    name: '考前速查',
    chapters: '全卷',
    exam: '考场直接用',
    signal: '把全课压成两页：英文答题句式与公式结论。考前一晚只看这里。',
    cards: [
      { id: 'k1', level: 3, title: '英文答题句式库', sub: '证明、判断、说明理由的现成句子' },
      { id: 'k2', level: 3, title: '公式与结论一页纸', sub: '四个模块所有要背的东西' },
    ],
  },
];

export const ALL_CARDS = MODULES.flatMap((m) => m.cards.map((c) => ({ ...c, moduleId: m.id, moduleName: m.name, code: m.code })));

export const STORAGE_KEY = 'dismath.final.v1';
