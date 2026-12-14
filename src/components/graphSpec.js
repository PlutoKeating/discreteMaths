// ```graph 代码块的小型描述语言：把「顶点坐标 + 边」写成几行文本，渲染成 SVG。
// 用于图论、关系有向图、Hasse 图与函数箭头图。
//
//   nodes: a(40,40) b(120,40) ab(80,110)[{a,b}] c(160,110)#2
//   edges: a-b  b>c  a=ab  ab..c  a@  a-b:e1
//   text: 80,150 G₁
//   caption: 图注
//
// 顶点：id(x,y)，可选 [显示文字]，可选 #1–#5 着色。
// 边：- 无向，> 有向，= 加粗高亮，=> 加粗有向，.. 虚线，id@ 自环，:后接边标签。

const NODE_RE = /([^\s()[\]#]+)\((-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)\)(?:\[([^\]]*)\])?(?:#([1-5]))?/g;
const EDGE_RE = /^([^\s\-=>.@:]+)(=>|\.\.|-|=|>)([^\s\-=>.@:]+)(?::(\S+))?$/;
const LOOP_RE = /^([^\s\-=>.@:]+)@$/;
const EDGE_KIND = {
  '-': { directed: false, style: 'plain' },
  '>': { directed: true, style: 'plain' },
  '=': { directed: false, style: 'bold' },
  '=>': { directed: true, style: 'bold' },
  '..': { directed: false, style: 'dashed' },
};

export function parseGraphSpec(source) {
  const spec = { nodes: [], edges: [], loops: [], texts: [], caption: '' };
  const ids = new Set();

  for (const rawLine of source.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    const m = /^(nodes|edges|text|caption):\s*(.*)$/.exec(line);
    if (!m) throw new Error(`graph: 无法识别的行 "${line}"`);
    const [, key, rest] = m;

    if (key === 'nodes') {
      const leftover = rest.replace(NODE_RE, (all, id, x, y, label, color) => {
        if (ids.has(id)) throw new Error(`graph: 顶点 "${id}" 重复定义`);
        ids.add(id);
        spec.nodes.push({ id, x: Number(x), y: Number(y), label: label ?? id, color: color ? Number(color) : 0 });
        return '';
      });
      if (leftover.trim()) throw new Error(`graph: 顶点写法有误 "${leftover.trim()}"`);
    } else if (key === 'edges') {
      for (const token of rest.split(/\s+/).filter(Boolean)) {
        const loop = LOOP_RE.exec(token);
        if (loop) {
          spec.loops.push({ at: loop[1] });
          continue;
        }
        const e = EDGE_RE.exec(token);
        if (!e) throw new Error(`graph: 边写法有误 "${token}"`);
        spec.edges.push({ from: e[1], to: e[3], label: e[4] || '', ...EDGE_KIND[e[2]] });
      }
    } else if (key === 'text') {
      const t = /^(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)\s+(.+)$/.exec(rest);
      if (!t) throw new Error(`graph: text 写法应为 "x,y 文字"，收到 "${rest}"`);
      spec.texts.push({ x: Number(t[1]), y: Number(t[2]), value: t[3] });
    } else {
      spec.caption = rest;
    }
  }

  if (spec.nodes.length === 0) throw new Error('graph: 至少需要一个顶点');
  for (const e of spec.edges) {
    for (const end of [e.from, e.to]) {
      if (!ids.has(end)) throw new Error(`graph: 边引用了未定义的顶点 "${end}"`);
    }
    if (e.from === e.to) throw new Error(`graph: 自环请写成 "${e.from}@"`);
  }
  for (const l of spec.loops) {
    if (!ids.has(l.at)) throw new Error(`graph: 自环引用了未定义的顶点 "${l.at}"`);
  }
  return spec;
}

export const nodeHalfWidth = (label) => Math.max(13, label.length * 4.4 + 7);

// 同一对顶点之间有多条边（重边，或 a>b 与 b>a 并存）时，给每条边分配一个弯曲偏移量。
export function layoutGraph(spec) {
  const byId = new Map(spec.nodes.map((n) => [n.id, n]));
  const groups = new Map();
  spec.edges.forEach((e, i) => {
    const key = [e.from, e.to].sort().join('\u0000');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(i);
  });
  const edges = spec.edges.map((e) => ({ ...e, bend: 0 }));
  for (const idxs of groups.values()) {
    if (idxs.length < 2) continue;
    idxs.forEach((i, k) => {
      const e = edges[i];
      const sign = e.from < e.to ? 1 : -1;
      edges[i].bend = (k - (idxs.length - 1) / 2) * 22 * sign || 0;
      if (idxs.length === 2 && e.directed) edges[i].bend = 11;
    });
  }

  const pad = spec.loops.length ? 44 : 30;
  const xs = [...spec.nodes.map((n) => n.x), ...spec.texts.map((t) => t.x)];
  const ys = [...spec.nodes.map((n) => n.y), ...spec.texts.map((t) => t.y)];
  const maxHalf = Math.max(...spec.nodes.map((n) => nodeHalfWidth(n.label)));
  const minX = Math.min(...xs) - pad - maxHalf + 13;
  const maxX = Math.max(...xs) + pad + maxHalf - 13;
  const minY = Math.min(...ys) - pad;
  const maxY = Math.max(...ys) + pad;
  return { byId, edges, viewBox: [minX, minY, maxX - minX, maxY - minY] };
}
