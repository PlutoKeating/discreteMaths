import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { glossaryFor } from '../Final/src/glossary.js';
import { preprocess } from '../src/components/markdownPreprocess.js';
import { MODULES, ALL_CARDS, LEVELS } from '../Final/src/manifest.js';
import { parseGraphSpec, layoutGraph } from '../src/components/graphSpec.js';

const CARDS_DIR = path.join(process.cwd(), 'Final/cards');
const SECTIONS = ['## 1. 这是什么', '## 2. 怎么考', '## 3. 解法模板', '## 4. 例题', '## 5. 扣分点'];
const BANNED = ['底线是', '深入探讨', '值得注意的是', '真正地', '简而言之'];

const read = (id) => fs.readFileSync(path.join(CARDS_DIR, `${id}.md`), 'utf8');

test('manifest lists unique card ids with valid levels, and every card has exactly one Markdown file', () => {
  const ids = ALL_CARDS.map((c) => c.id);
  assert.equal(new Set(ids).size, ids.length, 'card ids must be unique');
  for (const c of ALL_CARDS) {
    assert.ok(LEVELS[c.level], `${c.id} has unknown level ${c.level}`);
    assert.ok(fs.existsSync(path.join(CARDS_DIR, `${c.id}.md`)), `Missing Final/cards/${c.id}.md`);
  }
  const files = fs.readdirSync(CARDS_DIR).filter((f) => f.endsWith('.md')).map((f) => f.replace(/\.md$/, ''));
  assert.deepEqual(files.sort(), [...ids].sort(), 'Final/cards must contain exactly the cards in the manifest');
});

test('every exam-point card opens with the one-line summary and follows the five fixed sections in order', () => {
  for (const m of MODULES.filter((mod) => mod.id !== 'kit')) {
    for (const c of m.cards) {
      const raw = read(c.id);
      assert.match(raw, /^> \*\*一句话\*\*：/, `${c.id} must open with the 一句话 blockquote`);
      assert.equal(/^# /m.test(raw), false, `${c.id} must not contain an H1 (the reader renders the title)`);
      const headings = raw.split('\n').filter((l) => l.startsWith('## '));
      assert.deepEqual(headings, SECTIONS, `${c.id} must have exactly the five fixed H2 sections`);
      const examples = raw.split('\n').filter((l) => l.startsWith('### 例 '));
      assert.ok(examples.length >= 4, `${c.id} needs at least 4 worked examples, found ${examples.length}`);
      assert.equal((raw.match(/<details>/g) || []).length, examples.length, `${c.id}: one folded answer per example`);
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

test('every ```anim block names an existing scene, and every scene is used by a card', () => {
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
    assert.ok(used.has(f), `scene ${f} is not used by any card`);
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
  assert.equal(glossaryFor('l1').lookup('inverse').zh, '否命题');
  assert.match(glossaryFor('r3').lookup('inverse').zh, /逆关系/);
  assert.match(glossaryFor('c1').lookup('adjacent').def, /位置/);
  assert.match(glossaryFor('g1').lookup('adjacent').def, /边/);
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
