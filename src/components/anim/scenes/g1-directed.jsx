// G1 例 8 的有向图：每条箭头由一个点从起点开到终点。点出发时起点的出度 +1，到站时终点的入度 +1；
// 自环从 d 出发又回到 d，出度、入度各 +1。右侧 Σ入度、Σ出度、|E| 三个计数器一起滚到 6。
import React from 'react';
import { Arrow, C, Loop, Node, Roll, Stage, Txt, along, blend, glide, prog, timeline, useTime } from '../kit.jsx';

const S = 2;
const RAW = { a: [0, 0], b: [100, 0], c: [50, 80], d: [150, 80] };
const P = Object.fromEntries(Object.entries(RAW).map(([k, [x, y]]) => [k, [80 + x * S, 82 + y * S]]));
const NR = 24;
const EDGES = [['a', 'b'], ['a', 'c'], ['b', 'c'], ['c', 'a'], ['c', 'd'], ['d', 'd']];
const has = (u, v) => EDGES.some(([x, y]) => x === u && y === v);
// 入度药丸在左、出度药丸在右；上排顶点放在上方，下排放在下方
const PILL = { a: -52, b: -52, c: 52, d: 52 };

const TRAVEL = 0.8;
const STEP = 1.05;
const LOOP_IDX = EDGES.findIndex(([u, v]) => u === v);
const CAPTIONS = [
  { dur: 0.6 + LOOP_IDX * STEP + 0.6, text: '每条箭头从起点开出：起点的出度 +1；开到终点：终点的入度 +1。a → c 和 c → a 方向相反，是两条边。' },
  { dur: STEP + 1.6, text: '自环 (d, d) 从 d 出发又回到 d：d 的出度、入度各 +1。' },
  { dur: 5.4, text: `每条边恰好贡献一个出度和一个入度，所以 Σ入度 = Σ出度 = |E| = ${EDGES.length}。` },
];
const T = timeline(CAPTIONS).steps;
const startAt = EDGES.map((_, i) => 0.6 + i * STEP);

const OUT = EDGES.map(([u], i) => [startAt[i] + 0.05, u]);
const IN = EDGES.map(([, v], i) => [startAt[i] + TRAVEL, v]);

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

function Pill({ x, y, fill, label, c, op }) {
  return (
    <g style={{ opacity: op }}>
      <rect x={x - 32} y={y - 16} width={64} height={32} rx={16} style={{ fill }} />
      <Txt x={x - 12} y={y + 1} size={22} color={C.gray}>{label}</Txt>
      <Roll x={x + 14} y={y + 1} from={c.from} to={c.to} p={c.p} size={22} weight={500} />
    </g>
  );
}

function Scene() {
  const t = useTime();
  const pillOn = prog(t, 0.15, 0.5);
  const sumIn = tally(IN.map(([at]) => [at, 1]), t);
  const sumOut = tally(OUT.map(([at]) => [at, 1]), t);
  const eq = prog(t, T[2].start + 0.3, 0.6);

  return (
    <Stage width={620} height={360}>
      {EDGES.map(([u, v], i) => {
        const p = glide(t, startAt[i], TRAVEL);
        const fresh = 1 - prog(t, startAt[i] + TRAVEL, 0.7);
        const color = blend(C.text, C.alert, p > 0 ? fresh : 0);
        if (u === v) return <Loop key={i} x={P[u][0]} y={P[u][1]} r={NR} angle={0} p={p} color={color} width={2.4} />;
        const bend = has(v, u) ? 18 : 0;
        return <Arrow key={i} x1={P[u][0]} y1={P[u][1]} x2={P[v][0]} y2={P[v][1]} r1={NR} r2={NR} bend={bend} p={p} color={color} width={2.2} />;
      })}
      {EDGES.map(([u, v], i) => {
        const p = glide(t, startAt[i], TRAVEL);
        if (p <= 0 || p >= 1) return null;
        let x;
        let y;
        if (u === v) {
          // 沿自环外侧绕一圈
          const a = p * Math.PI * 2 + Math.PI;
          x = P[u][0] + NR + 7 + Math.cos(a) * 11;
          y = P[u][1] + Math.sin(a) * 11;
        } else {
          [x, y] = along(...P[u], ...P[v], p, has(v, u) ? 18 : 0);
        }
        return <circle key={`dot${i}`} cx={x} cy={y} r={7} style={{ fill: C.alert }} />;
      })}

      {Object.entries(P).map(([v, [x, y]]) => {
        const din = tally(IN.filter(([, w]) => w === v).map(([at]) => [at, 1]), t);
        const dout = tally(OUT.filter(([, w]) => w === v).map(([at]) => [at, 1]), t);
        const py = y + PILL[v];
        return (
          <g key={v}>
            <Node x={x} y={y} r={NR} label={v} size={24} />
            <Pill x={x - 36} y={py} fill={C.blue} label="入" c={din} op={pillOn} />
            <Pill x={x + 36} y={py} fill={C.yellow} label="出" c={dout} op={pillOn} />
          </g>
        );
      })}

      <g style={{ opacity: pillOn }}>
        <Txt x={560} y={86} size={22} color={C.gray} anchor="end">Σ入度 =</Txt>
        <Roll x={572} y={86} from={sumIn.from} to={sumIn.to} p={sumIn.p} size={24} weight={500} anchor="start" color={C.inkBlue} />
        <Txt x={560} y={136} size={22} color={C.gray} anchor="end">Σ出度 =</Txt>
        <Roll x={572} y={136} from={sumOut.from} to={sumOut.to} p={sumOut.p} size={24} weight={500} anchor="start" color={C.inkYellow} />
      </g>
      <Txt x={560 + (1 - eq) * 12} y={190} size={24} weight={500} color={C.alert} anchor="end" opacity={eq}>
        {`|E| = ${EDGES.length}`}
      </Txt>
    </Stage>
  );
}

export default { width: 620, height: 360, captions: CAPTIONS, Scene };
