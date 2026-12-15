// G3 例 6：强连通与弱连通。G₃ 里一个点顺着箭头走完一条经过所有顶点的回路；
// 然后两条箭头缩回、反向重新长出，图变成 G₄，a 的入度、c 的出度滚到 0；最后箭头头部淡去，沿无向路径走遍所有顶点。
import React from 'react';
import { Arrow, C, Node, Roll, Stage, Txt, along, blend, glide, lin, prog, timeline, useTime } from '../kit.jsx';

const S = 3;
const RAW = { a: [0, 0], d: [90, 0], c: [45, 40], b: [0, 80], e: [90, 80] };
const P = Object.fromEntries(Object.entries(RAW).map(([k, [x, y]]) => [k, [60 + x * S, 50 + y * S]]));
const NR = 25;
const G3 = 'b>a a>c c>b d>c b>e e>d'.split(' ').map((s) => s.split('>'));
const G4 = 'a>b a>c b>c d>c b>e e>d'.split(' ').map((s) => s.split('>'));
const same = (x, y) => (x[0] === y[0] && x[1] === y[1]);
const FLIP = G3.filter((e) => !G4.some((f) => same(e, f)));
const WALK = 'acbedcba'.split('');
const UWALK = 'acdeb'.split('');
// 核对：回路每一步都顺着 G₃ 的箭头，无向路径每一步都是 G₄ 的边
if (!WALK.slice(1).every((v, i) => G3.some((e) => same(e, [WALK[i], v])))) throw new Error('g3-strong-weak: walk');
if (!UWALK.slice(1).every((v, i) => G4.some((e) => same(e, [UWALK[i], v]) || same(e, [v, UWALK[i]])))) throw new Error('g3-strong-weak: uwalk');
const indeg = (G, v) => G.filter((e) => e[1] === v).length;
const outdeg = (G, v) => G.filter((e) => e[0] === v).length;
const SRC = Object.keys(P).find((v) => indeg(G4, v) === 0);
const SINK = Object.keys(P).find((v) => outdeg(G4, v) === 0);

const LEG = 0.62;
const CAPTIONS = [
  { dur: 0.6 + (WALK.length - 1) * LEG + 1.6, text: `G₃：顺着箭头走 ${WALK.join(', ')}，回到 a，所有顶点都经过。任意两点都能互达：强连通。` },
  { dur: 4.4, text: `G₄ 只把 ${FLIP.map(([u, v]) => `${u} → ${v}`).join('、')} 两个箭头反过来。` },
  { dur: 5.2, text: `${SRC} 的入度变成 0：没有箭头指进 ${SRC}，别的点都到不了 ${SRC}，G₄ 不强连通。${SINK} 的出度是 0，也一样。` },
  { dur: 0.8 + (UWALK.length - 1) * LEG + 3.4, text: `擦掉箭头，剩下的无向图沿 ${UWALK.join(', ')} 走遍所有顶点，是连通的：G₄ 弱连通。` },
];
const T = timeline(CAPTIONS).steps;
const WALK_AT = T[0].start + 0.6;
const FLIP_AT = T[1].start + 0.4;
const ERASE_AT = T[3].start + 0.2;
const UWALK_AT = T[3].start + 0.9;

function walker(t, path, start) {
  const n = path.length - 1;
  const p = lin(t, start, n * LEG);
  if (p <= 0 || p >= 1) return null;
  const k = Math.min(n - 1, Math.floor(p * n));
  return along(...P[path[k]], ...P[path[k + 1]], p * n - k);
}
const firstVisit = (path, start, v) => start + path.indexOf(v) * LEG;

function Scene() {
  const t = useTime();
  const flipOut = glide(t, FLIP_AT, 0.6);
  const flipIn = glide(t, FLIP_AT + 0.6, 0.7);
  const heads = 1 - prog(t, ERASE_AT, 0.7);
  const strongOn = prog(t, WALK_AT + (WALK.length - 1) * LEG, 0.5);
  const strongNo = prog(t, T[2].start + 0.6, 0.5);
  const weakOn = prog(t, UWALK_AT + (UWALK.length - 1) * LEG, 0.5);
  const fadeWalk = 1 - prog(t, T[1].start, 0.6);
  const pill = prog(t, T[2].start + 0.1, 0.5);
  const degP = prog(t, FLIP_AT + 1.2, 0.4);
  const dot1 = walker(t, WALK, WALK_AT);
  const dot2 = walker(t, UWALK, UWALK_AT);
  const title = prog(t, FLIP_AT + 1.1, 0.5);

  const edge = ([u, v], k, p, color) => (
    <g key={k}>
      <Arrow x1={P[u][0]} y1={P[u][1]} x2={P[v][0]} y2={P[v][1]} r1={NR} r2={NR} p={p} head={false} color={color} width={2.2} />
      {p >= 1 && <Arrow x1={P[u][0]} y1={P[u][1]} x2={P[v][0]} y2={P[v][1]} r1={NR} r2={NR} color={color} width={2.2} opacity={heads} />}
    </g>
  );

  return (
    <Stage width={620} height={360}>
      {G3.map((e, k) => {
        if (FLIP.some((f) => same(f, e))) return flipOut < 1 ? edge(e, `o${k}`, 1 - flipOut, C.text) : null;
        return edge(e, `s${k}`, 1, C.text);
      })}
      {G4.filter((e) => !G3.some((f) => same(f, e))).map((e, k) => edge(e, `n${k}`, flipIn, blend(C.alert, C.text, prog(t, T[3].start, 0.8))))}

      {Object.entries(P).map(([v, [x, y]]) => {
        const f1 = prog(t, firstVisit(WALK, WALK_AT, v), 0.4) * fadeWalk;
        const f2 = prog(t, firstVisit(UWALK, UWALK_AT, v), 0.4);
        const fill = blend(blend(C.surface, C.blue, f1), C.purple, f2);
        return <Node key={v} x={x} y={y} r={NR} label={v} size={24} fill={fill} />;
      })}
      {dot1 && <circle cx={dot1[0]} cy={dot1[1]} r={8} style={{ fill: C.inkBlue }} />}
      {dot2 && <circle cx={dot2[0]} cy={dot2[1]} r={8} style={{ fill: C.alert }} />}

      {[[SRC, '入', indeg], [SINK, '出', outdeg]].map(([v, label, fn]) => (
        <g key={v} style={{ opacity: pill * (1 - prog(t, T[3].start + 0.2, 0.5)) }}>
          <rect x={P[v][0] + 34} y={P[v][1] - 16} width={86} height={32} rx={16} style={{ fill: C.peach }} />
          <Txt x={P[v][0] + 64} y={P[v][1] + 1} size={22} color={C.gray}>{`${label}度`}</Txt>
          <Roll x={P[v][0] + 102} y={P[v][1] + 1} from={String(fn(G3, v))} to={String(fn(G4, v))} p={degP} size={22} weight={500} color={C.alert} />
        </g>
      ))}

      <Roll x={540} y={54} from="G₃" to={title > 0 ? 'G₄' : 'G₃'} p={title} size={28} weight={500} />
      <Txt x={510} y={140} size={22} color={C.gray} anchor="end">强连通</Txt>
      <Roll x={540} y={140} from="✓" to={strongNo > 0 ? '✗' : '✓'} p={strongNo} size={26} weight={500}
        color={blend(C.inkBlue, C.alert, strongNo)} opacity={strongOn} />
      <Txt x={510} y={196} size={22} color={C.gray} anchor="end" opacity={prog(t, T[3].start, 0.5)}>弱连通</Txt>
      <Txt x={540} y={196} size={26} weight={500} color={C.inkBlue} opacity={weakOn}>✓</Txt>
    </Stage>
  );
}

export default { width: 620, height: 360, captions: CAPTIONS, Scene };
