import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { glossaryFor } from '../Final/src/glossary.js';
import { preprocess } from '../src/components/markdownPreprocess.js';
import { MODULES, ALL_CARDS, minutesOf } from '../Final/src/manifest.js';
import { parseGraphSpec, layoutGraph } from '../src/components/graphSpec.js';

const CARDS_DIR = path.join(process.cwd(), 'Final/cards');
const BANNED = ['底线是', '深入探讨', '值得注意的是', '真正地', '简而言之'];

const read = (id) => fs.readFileSync(path.join(CARDS_DIR, `${id}.md`), 'utf8');

test('manifest lists unique card ids with positive minute budgets, and every card has exactly one Markdown file', () => {
  const ids = ALL_CARDS.map((c) => c.id);
  assert.equal(new Set(ids).size, ids.length, 'card ids must be unique');
  for (const c of ALL_CARDS) {
    assert.ok(Number.isInteger(c.minutes) && c.minutes > 0, c.id);
    assert.ok(fs.existsSync(path.join(CARDS_DIR, `${c.id}.md`)), `Missing Final/cards/${c.id}.md`);
  }
  const files = fs.readdirSync(CARDS_DIR).filter((f) => f.endsWith('.md')).map((f) => f.replace(/\.md$/, ''));
  assert.deepEqual(files.sort(), [...ids].sort(), 'Final/cards must contain exactly the cards in the manifest');
});

test('100 minutes cover both tests and Tutorials 07–09, followed by 20 minutes of recall', () => {
  assert.equal(minutesOf(ALL_CARDS), 120);
  assert.equal(ALL_CARDS.at(-1).id, 'k1');
  assert.equal(ALL_CARDS.at(-1).minutes, 20);
  const covered = new Set();
  for (const c of ALL_CARDS.slice(0, -1)) {
    const raw = read(c.id);
    assert.match(raw, /^> \*\*一句话\*\*：/, c.id);
    assert.match(raw, /^\*\*自查\*\* /m, c.id);
    const [lesson, practice] = raw.split('## 动笔练习');
    assert.match(lesson, /^## 先懂概念\n[\s\S]+^\*\*换个问法\*\* .+/m, c.id);
    assert.doesNotMatch(lesson, /^### 例 /m, c.id);
    assert.match(practice, /^\s*### 例 1 · /, c.id);
    const examples = raw.match(/^### .+$/gm) || [];
    assert.ok(examples.length >= 1 && examples.length <= 3, c.id);
    assert.equal((raw.match(/<details>/g) || []).length, examples.length, c.id);
    for (const title of examples) {
      const source = title.match(/^### 例 \d+ · (Test 0[12]|Tutorial 0[789]) Q\d+/);
      assert.ok(source, title);
      for (const [, n] of title.matchAll(/Q(\d+)/g)) covered.add(source[1] + ' Q' + n);
    }
  }
  const expected = {
    'Test 01': [1, 2, 4, 5, 6], // 原卷从 Q2 跳至 Q4
    'Test 02': [1, 2, 3, 4, 5],
    'Tutorial 07': [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13],
    'Tutorial 08': [1, 2, 3, 4, 5, 6, 7, 8, 9],
    'Tutorial 09': [1, 2, 3, 4, 5, 6, 7, 8, 9],
  };
  assert.deepEqual(covered, new Set(Object.entries(expected).flatMap(([src, ns]) => ns.map(n => src + ' Q' + n))));
});

test('introductions cover related rules before practice, including all graph models and degree laws', () => {
  const concepts = {
    l1: ['充分条件', '必要条件', '逆否命题'],
    l3: ['论域', '否定', '量词'],
    r4: ['反对称', '传递', '等价类', '划分'],
    r5: ['自反闭包', '对称闭包', '传递闭包'],
    c2: ['不可重复', '可重复', '排列', '组合'],
    c3: ['下限', '上限', '编号'],
    g1: ['Simple graph', 'Multigraph', 'Pseudograph', 'Simple directed graph', 'Directed multigraph',
      'Mixed graph', '握手定理 1', '握手定理 2', '握手定理 3', '奇度点', '出度', '入度'],
  };
  for (const [id, terms] of Object.entries(concepts)) {
    const intro = read(id).split('## 动笔练习')[0].toLowerCase();
    for (const term of terms) assert.ok(intro.includes(term.toLowerCase()), id + ' ' + term);
  }
  assert.match(glossaryFor('g3').lookup('simple').def, /Tutorial 08/);
  assert.match(glossaryFor('g5').lookup('Eulerian').def, /欧拉通路/);
});

test('ten English prompts keep hints and links to the relevant lesson inside answers', () => {
  const questions = read('k1').split(/^### \d+$/m).slice(1);
  assert.equal(questions.length, 10);
  for (const question of questions) {
    const [prompt, answer] = question.split('<details>');
    assert.match(prompt, /[A-Za-z]/);
    assert.doesNotMatch(prompt, /\p{Script=Han}/u);
    const target = answer.match(/\(#\/(\w+)\)\s*<\/details>/)?.[1];
    assert.ok(ALL_CARDS.some(c => c.id === target && c.id !== 'k1'), question);
  }
});

test('relation matrix answers agree with entrywise operations and Boolean composition', () => {
  const matrices = [...read('r3').matchAll(/\\begin\{bmatrix\}([\s\S]*?)\\end\{bmatrix\}/g)]
    .map(([, body]) => body.split('\\\\').map(row => row.split('&').map(Number)));
  const [a, b, transpose, complement, xor, product] = matrices;
  for (const [i, row] of a.entries()) {
    for (const [j, value] of row.entries()) {
      assert.equal(transpose[j][i], value);
      assert.equal(complement[i][j], 1 - value);
      assert.equal(xor[i][j], value ^ b[i][j]);
      assert.equal(product[i][j], Number(row.some((edge, k) => edge && b[k][j])));
    }
  }
});

test('folded answers leave blank lines around their Markdown body, and banned filler phrases are absent', () => {
  for (const c of ALL_CARDS) {
    const lines = read(c.id).split('\n');
    lines.forEach((line, i) => {
      if (line.startsWith('<summary>')) assert.equal(lines[i + 1], '', `${c.id}:${i + 1} needs a blank line after <summary>`);
      if (line === '</details>') assert.equal(lines[i - 1], '', `${c.id}:${i + 1} needs a blank line before </details>`);
      if (line === '<details>') assert.match(lines[i + 1], /^<summary>.+<\/summary>$/, `${c.id}:${i + 1} <details> must be followed by <summary>`);
      for (const phrase of BANNED) assert.equal(line.includes(phrase), false, `${c.id}:${i + 1} contains banned phrase ${phrase}`);
    });
  }
});

test('every ```graph figure in the cards parses and lays out', () => {
  let count = 0;
  for (const c of ALL_CARDS) {
    for (const [, body] of read(c.id).matchAll(/```graph\n([\s\S]*?)```/g)) {
      let spec;
      assert.doesNotThrow(() => { spec = parseGraphSpec(body); }, `${c.id} has an invalid graph block:\n${body}`);
      const { viewBox } = layoutGraph(spec);
      assert.ok(viewBox[2] > 0 && viewBox[3] > 0 && viewBox[2] <= 720, `${c.id} graph is ${viewBox[2]} wide; keep figures within 720`);
      count += 1;
    }
  }
  assert.ok(count > 0, 'graph cards should contain figures');
});

test('graph DSL parses nodes, labels, colors, edge kinds, loops, and rejects dangling edges', () => {
  const spec = parseGraphSpec('nodes: a(0,0) ab(60,0)[{a, b}] c(30,50)#2\nedges: a-ab ab>c a=c c..a:e1 a@\ntext: 30,80 G\ncaption: demo');
  assert.deepEqual(spec.nodes.map((n) => n.label), ['a', '{a, b}', 'c']);
  assert.equal(spec.nodes[2].color, 2);
  assert.deepEqual(spec.edges.map((e) => [e.directed, e.style]), [[false, 'plain'], [true, 'plain'], [false, 'bold'], [false, 'dashed']]);
  assert.equal(spec.edges[3].label, 'e1');
  assert.deepEqual(spec.loops, [{ at: 'a' }]);
  assert.equal(spec.caption, 'demo');
  assert.throws(() => parseGraphSpec('nodes: a(0,0)\nedges: a-b'), /未定义的顶点/);
  assert.throws(() => parseGraphSpec('nodes: a(0,0) a(1,1)'), /重复定义/);

  const both = layoutGraph(parseGraphSpec('nodes: a(0,0) b(60,0)\nedges: a>b b>a'));
  assert.ok(both.edges.every((e) => e.bend !== 0), 'opposite directed edges must bend apart');
});

test('every ```anim block names an existing scene, and scenes export the player contract', () => {
  const SCENES = path.join(process.cwd(), 'src/components/anim/scenes');
  const files = fs.readdirSync(SCENES).filter((f) => f.endsWith('.jsx')).map((f) => f.replace(/\.jsx$/, ''));
  const used = new Set();
  for (const c of ALL_CARDS) {
    for (const [, body] of read(c.id).matchAll(/```anim\n([\s\S]*?)```/g)) {
      const id = body.trim().split('\n')[0].trim();
      assert.ok(files.includes(id), `${c.id} uses unknown animation ${id}`);
      used.add(id);
    }
  }
  for (const f of files) {
    const src = fs.readFileSync(path.join(SCENES, `${f}.jsx`), 'utf8');
    assert.match(src, /export default \{[^}]*captions[^}]*Scene[^}]*\}/, `${f} must export { width, height, captions, Scene }`);
  }
  assert.ok(used.size > 0, 'cards should contain animations');
});

test('each worked example gives Chinese meaning and reasoning before the answer', () => {
  for (const { id } of ALL_CARDS) {
    for (const example of read(id).split(/^### 例 /m).slice(1)) {
      const prompt = example.split('<details>')[0];
      assert.match(prompt, /\n\n\*\*题意\*\* [^\n]*\p{Script=Han}[^\n]*\n\n\*\*思路\*\* [^\n]*\p{Script=Han}[^\n]*\n\n$/u,
        id + ' ' + example.split('\n')[0]);
    }
  }
});

test('Final uses subject-specific definitions and matches full phrases outside math and diagrams', () => {
  assert.equal(glossaryFor('l3').lookup('inverse').zh, '否命题');
  assert.match(glossaryFor('r3').lookup('inverse').zh, /逆关系/);
  assert.match(glossaryFor('c1').lookup('adjacent').def, /位置/);
  assert.match(glossaryFor('g1').lookup('adjacent').def, /边/);
  const order = glossaryFor('r8');
  assert.equal(order.lookup('incomparable').zh, '不可比的');
  assert.match(order.lookup('join').def, /最小上界/);
  assert.match(order.lookup('meet').def, /最大下界/);
  assert.equal(glossaryFor('g6').lookup('join').zh, '连接');
  const graph = glossaryFor('g5');
  const raw = '$graph$\n\n```graph\nnodes: a(0,0)\n```';
  const text = preprocess('Find an Euler circuit.\n' + raw, graph.patterns);
  assert.ok(text.includes('>Euler circuit</abbr>'));
  assert.ok(text.endsWith(raw));
  for (const { id } of ALL_CARDS) {
    const glossary = glossaryFor(id);
    const rendered = preprocess(read(id), glossary.patterns);
    assert.match(rendered, /<abbr data-term=/, id);
    for (const [, key] of rendered.matchAll(/<abbr data-term="([^"]+)"/g)) {
      const term = glossary.lookup(key);
      assert.ok(term?.zh && term.def, id + ' ' + key);
    }
  }
});

test('each relation operation opens a distinct playable matrix scene', async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ configFile: false, optimizeDeps: { noDiscovery: true }, server: { middlewareMode: true, hmr: false, watch: null } });
  try {
    for (const [card, scene, expected] of [
      ['r3', 'r3-matrix', ['inverse', 'complement', 'union', 'intersection', 'difference', 'xor']],
      ['r5', 'r5-closure', ['reflexive', 'symmetric', 'transitive']],
    ]) {
      const { variants } = await vite.ssrLoadModule(`/src/components/anim/scenes/${scene}.jsx`);
      const rows = Array.from(read(card).matchAll(/data-anim="([^"]+)" data-variant="(\w+)"/g));
      assert.deepEqual(rows.map(m => m[2]), expected);
      for (const [, id, name] of rows) {
        assert.equal(id, scene);
        assert.equal(typeof variants[name].Scene, 'function');
        assert.ok(variants[name].captions.length > 0);
      }
    }
    for (const { id } of MODULES.find(m => m.id === 'relation').cards) {
      const source = preprocess(read(id), glossaryFor(id).patterns);
      const demos = [...source.matchAll(/data-(?:anim|demo)="([^"]+)"(?: data-variant="([^"]+)")?>(.*?)<\//g)];
      assert.ok(demos.length > 0, id);
      for (const [, scene, variant, label] of demos) {
        assert.ok(!label.includes('<abbr'), 'Demo labels cannot contain glossary buttons');
        const mod = await vite.ssrLoadModule(`/src/components/anim/scenes/${scene}.jsx`);
        const animation = variant ? mod.variants[variant] : mod.default;
        assert.equal(typeof animation?.Scene, 'function', `${id}: ${scene} ${variant}`);
        assert.ok(animation.captions.every(s => s.text && s.dur > 0));
      }
    }
    const { variants } = await vite.ssrLoadModule('/src/components/anim/scenes/r5-methods.jsx');
    const rows = step => step.right.map(r => r.join(''));
    const closure = ['0111', '0011', '0001', '0000'];
    assert.deepEqual(variants.warshall.captions.map(rows), [
      ['0100', '0010', '0001', '0000'],
      ['0110', '0010', '0001', '0000'],
      closure, closure,
    ]);
    assert.deepEqual(rows(variants.powers.captions.at(-1)), closure);
    assert.deepEqual(rows(variants.exam.captions.at(-1)), ['111', '111', '111']);
    assert.deepEqual(rows(variants.symmetric.captions.at(-1)), ['111', '101', '111']);
    assert.deepEqual(rows(variants.equivalence.captions.at(-1)), ['1110', '1110', '1110', '0001']);
  } finally {
    await vite.close();
  }
});

test('G2 Q4 joins two cubes with all eight matching edges', async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ configFile: false, optimizeDeps: { noDiscovery: true }, server: { middlewareMode: true, hmr: false, watch: null } });
  try {
    const { EDGES } = await vite.ssrLoadModule('/src/components/anim/scenes/g2-qn.jsx');
    assert.equal(EDGES.length, 32);
    for (let v = 0; v < 16; v++) {
      const neighbors = EDGES.flatMap(([a,b]) => a === v ? [b] : b === v ? [a] : []);
      assert.deepEqual(new Set(neighbors), new Set([v ^ 1, v ^ 2, v ^ 4, v ^ 8]));
    }
  } finally {
    await vite.close();
  }
});
