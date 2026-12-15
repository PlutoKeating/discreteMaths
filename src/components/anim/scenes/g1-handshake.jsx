// G1 例 2 的伪图：边一条条画出来，每画一条，两个端点的度数各滚动 +1，度数和 +2；
// 自环两头接在同一个顶点上，那个点一次 +2。最后奇度顶点渐变染色，对账 Σdeg = 2|E|。
import React from 'react';
import { Arrow, C, Loop, Node, Roll, Stage, Txt, along, blend, glide, prog, timeline, useTime } from '../kit.jsx';

const S = 2.2;
const RAW = { a: [0, 0], b: [100, 0], e: [0, 90], d: [100, 90], c: [200, 90] };
const P = Object.fromEntries(Object.entries(RAW).map(([k, [x, y]]) => [k, [80 + x * S, 78 + y * S]]));
const NR = 24;
// [端点, 端点, 弯曲]；重边用不同弯曲分开
const NORMAL = [
  ['a', 'b', -26], ['a', 'b', 0], ['a', 'b', 26], ['a', 'e', 0], ['b', 'e', 0], ['b', 'd', 0],
  ['b', 'c', 0], ['e', 'd', 0], ['d', 'c', -26], ['d', 'c', 0], ['d', 'c', 26],
];
const LOOPS = [['a', 180], ['c', 0]];
const BADGE = { a: [0, -50], b: [0, -50], c: [0, -50], d: [0, 50], e: [0, 50] };

const STEP = 0.55;
const DRAW = 0.42;
const LOOP_STEP = 1.1;

// 先按时间算出每条边画完的时刻，再由此推出度数事件
const normalAt = NORMAL.map((_, i) => 0.6 + i * STEP);
const DEG = Object.fromEntries(Object.keys(P).map((v) => [v, 0]));
NORMAL.forEach(([u, v]) => { DEG[u] += 1; DEG[v] += 1; });
LOOPS.forEach(([v]) => { DEG[v] += 2; });
const E = NORMAL.length + LOOPS.length;
const SUM = Object.values(DEG).reduce((s, d) => s + d, 0);
const ODD = Object.keys(DEG).filter((v) => DEG[v] % 2);

const CAPTIONS = [
  { dur: 0.6 + NORMAL.length * STEP + 1.4, text: '每画一条边，它的两个端点度数各 +1，度数和 +2。a、b 之间的三条重边各算一条，各加一次。' },
  { dur: 0.4 + LOOPS.length * LOOP_STEP + 2.2, text: '自环的两头接在同一个顶点上：画一个自环，这个点的度数一次 +2，度数和同样 +2。' },
  {
    dur: 6,
    text: `对账：${E} 条边，度数和 ${SUM} = 2 × ${E}。和一定是偶数，所以奇度顶点成对出现：这里是 ${ODD.map((v) => `${v}（${DEG[v]}）`).join(' 和 ')}。`,
  },
];
const T = timeline(CAPTIONS).steps;
const loopAt = LOOPS.map((_, j) => T[1].start + 0.4 + j * LOOP_STEP);

// 度数事件：[时刻, 顶点, 增量]
const EVENTS = [
  ...NORMAL.flatMap(([u, v], i) => [[normalAt[i] + DRAW, u, 1], [normalAt[i] + DRAW, v, 1]]),
  ...LOOPS.map(([v], j) => [loopAt[j] + DRAW + 0.2, v, 2]),
];
const EDGE_DONE = [...normalAt.map((s) => s + DRAW), ...loopAt.map((s) => s + DRAW + 0.2)];

// 计数器：返回 Roll 需要的 from、to、p
function tally(events, t, dur = 0.3) {
  let to = 0;
  let last = null;
  events.forEach(([at, d]) => {
    if (t >= at) {
      to += d;
      last = [at, d];
    }
  });
  if (!last) return { from: '0', to: '0', p: 1 };
  return { from: String(to - last[1]), to: String(to), p: prog(t, last[0], dur) };
}

function Scene() {
  const t = useTime();
  const sum = tally(EDGE_DONE.map((at) => [at, 2]), t);
  const cnt = tally(EDGE_DONE.map((at) => [at, 1]), t);
  const panel = prog(t, 0.1, 0.5);
  const oddP = prog(t, T[2].start + 0.6, 0.8);
  const eqP = prog(t, T[2].start + 0.3, 0.6);

  // 正在画的边上有一支笔
  const pens = NORMAL.map(([u, v, bend], i) => {
    const p = glide(t, normalAt[i], DRAW);
    if (p <= 0 || p >= 1) return null;
    const [x, y] = along(...P[u], ...P[v], p, bend);
    return <circle key={`pen${i}`} cx={x} cy={y} r={7} style={{ fill: C.alert }} />;
  });

  return (
    <Stage width={640} height={370}>
      {NORMAL.map(([u, v, bend], i) => {
        const p = glide(t, normalAt[i], DRAW);
        const fresh = 1 - prog(t, normalAt[i] + DRAW, 0.6);
        return (
          <Arrow
            key={i}
            x1={P[u][0]} y1={P[u][1]} x2={P[v][0]} y2={P[v][1]}
            r1={NR} r2={NR} bend={bend} p={p} head={false}
            color={blend(C.text, C.alert, p > 0 ? fresh : 0)} width={2.2}
          />
        );
      })}
      {LOOPS.map(([v, ang], j) => {
        const p = glide(t, loopAt[j], DRAW + 0.2);
        const fresh = 1 - prog(t, loopAt[j] + DRAW + 0.2, 0.8);
        return <Loop key={v} x={P[v][0]} y={P[v][1]} r={NR} angle={ang} p={p} color={blend(C.text, C.alert, fresh)} width={2.4} />;
      })}
      {pens}

      {Object.entries(P).map(([v, [x, y]]) => {
        const d = tally(EVENTS.filter((ev) => ev[1] === v).map(([at, , k]) => [at, k]), t);
        const isOdd = ODD.includes(v);
        const [bx, by] = BADGE[v];
        const bp = prog(t, 0.2, 0.5);
        return (
          <g key={v}>
            <Node x={x} y={y} r={NR} label={v} size={24} fill={isOdd ? blend(C.surface, C.peach, oddP) : C.surface} />
            <g style={{ opacity: bp, translate: `${x + bx}px ${y + by}px`, scale: String(0.7 + 0.3 * bp) }}>
              <rect x={-21} y={-16} width={42} height={32} rx={16} style={{ fill: isOdd ? blend(C.blue, C.peach, oddP) : C.blue }} />
              <Roll x={0} y={1} from={d.from} to={d.to} p={d.p} size={22} weight={500} />
            </g>
          </g>
        );
      })}

      <g style={{ opacity: panel }}>
        <Txt x={520} y={46} size={22} color={C.gray} anchor="end">边数 |E| =</Txt>
        <Roll x={532} y={46} from={cnt.from} to={cnt.to} p={cnt.p} size={24} weight={500} anchor="start" />
        <Txt x={520} y={92} size={22} color={C.gray} anchor="end">度数和 =</Txt>
        <Roll x={532} y={92} from={sum.from} to={sum.to} p={sum.p} size={24} weight={500} anchor="start" color={C.inkBlue} />
      </g>
      <Txt x={532 + (1 - eqP) * 12} y={138} size={24} weight={500} anchor="start" color={C.alert} opacity={eqP}>
        {`= 2 × ${E}`}
      </Txt>
    </Stage>
  );
}

export default { width: 640, height: 370, captions: CAPTIONS, Scene };
