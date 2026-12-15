// G1 例 7(a)：照度序列 4,3,3,2,2 画 simple graph。每个点挂一个「缺 k」牌子，
// 度最大的 a 先连满，每长出一条边两端的牌子各滚动 −1；再补 bc、bd、ce，全部滚到 0 变成蓝色。
import React from 'react';
import { Arrow, C, Node, Roll, Stage, Txt, along, blend, glide, prog, timeline, useTime } from '../kit.jsx';

const S = 2;
const RAW = { b: [0, 0], c: [160, 0], a: [80, 45], d: [0, 90], e: [160, 90] };
const P = Object.fromEntries(Object.entries(RAW).map(([k, [x, y]]) => [k, [100 + x * S, 70 + y * S]]));
const NR = 25;
const TARGET = { a: 4, b: 3, c: 3, d: 2, e: 2 };
const EDGES = [['a', 'b'], ['a', 'c'], ['a', 'd'], ['a', 'e'], ['b', 'c'], ['b', 'd'], ['c', 'e']];
const SUM = Object.values(TARGET).reduce((s, d) => s + d, 0);
const BADGE = { a: [0, -52], b: [-60, 0], c: [60, 0], d: [-60, 0], e: [60, 0] };

const STEP = 0.75;
const DRAW = 0.55;
const CAPTIONS = [
  { dur: 3.6, text: `先给每个点挂上还缺几度：a 缺 4，b、c 缺 3，d、e 缺 2。度数和 ${SUM} 是偶数，边数 ${SUM} ÷ 2 = ${SUM / 2}。` },
  { dur: 0.3 + 4 * STEP + 1.4, text: '度最大的 a 先连满其余 4 个点。每连一条边，两端的牌子各少 1。' },
  { dur: 0.3 + 3 * STEP + 1.6, text: '剩下 b、c 各缺 2，d、e 各缺 1：连 bc，再连 bd、ce，全部补到 0。' },
  { dur: 5, text: `${EDGES.length} 条边、没有重边和自环，每个点的度数都对上：这个 simple graph 存在。` },
];
const T = timeline(CAPTIONS).steps;
const startAt = EDGES.map((_, i) => (i < 4 ? T[1].start + 0.3 + i * STEP : T[2].start + 0.3 + (i - 4) * STEP));

// 核对：这 7 条边恰好把每个点补到目标度数
{
  const left = { ...TARGET };
  EDGES.forEach(([u, v]) => {
    left[u] -= 1;
    left[v] -= 1;
  });
  if (Object.values(left).some((x) => x !== 0)) throw new Error('g1-construct: edges do not realise the degree sequence');
}

function Scene() {
  const t = useTime();
  const done = prog(t, T[3].start + 0.2, 0.8);
  return (
    <Stage width={560} height={340}>
      {EDGES.map(([u, v], i) => {
        const p = glide(t, startAt[i], DRAW);
        const fresh = 1 - prog(t, startAt[i] + DRAW, 0.7);
        return (
          <Arrow key={i} x1={P[u][0]} y1={P[u][1]} x2={P[v][0]} y2={P[v][1]} r1={NR} r2={NR} p={p} head={false}
            color={blend(C.text, C.alert, p > 0 ? fresh : 0)} width={2.2 + done * 0.6} />
        );
      })}
      {EDGES.map(([u, v], i) => {
        const p = glide(t, startAt[i], DRAW);
        if (p <= 0 || p >= 1) return null;
        const [x, y] = along(...P[u], ...P[v], p);
        return <circle key={`pen${i}`} cx={x} cy={y} r={7} style={{ fill: C.alert }} />;
      })}
      {Object.entries(P).map(([v, [x, y]], k) => {
        const hits = EDGES.map((e, i) => (e.includes(v) ? startAt[i] + DRAW : null)).filter((s) => s !== null);
        const n = hits.filter((s) => t >= s).length;
        const left = TARGET[v] - n;
        const p = n > 0 ? prog(t, hits[n - 1], 0.3) : 1;
        const zero = left === 0 ? prog(t, hits[hits.length - 1] + 0.1, 0.5) : 0;
        const on = prog(t, 0.3 + k * 0.18, 0.5);
        const [bx, by] = BADGE[v];
        return (
          <g key={v}>
            <Node x={x} y={y} r={NR} label={v} size={24} />
            <g style={{ opacity: on, translate: `${x + bx}px ${y + by + (1 - on) * 10}px` }}>
              <rect x={-34} y={-17} width={68} height={34} rx={17} style={{ fill: blend(C.peach, C.blue, zero) }} />
              <Txt x={-11} y={1} size={22} color={C.gray}>缺</Txt>
              <Roll x={15} y={1} from={String(left + 1)} to={String(left)} p={n > 0 ? p : 1} size={22} weight={500} />
            </g>
          </g>
        );
      })}
      <Txt x={260} y={318 + (1 - done) * 10} size={22} color={C.gray} opacity={done}>
        {`|E| = ${SUM} ÷ 2 = ${EDGES.length}`}
      </Txt>
    </Stage>
  );
}

export default { width: 560, height: 340, captions: CAPTIONS, Scene };
