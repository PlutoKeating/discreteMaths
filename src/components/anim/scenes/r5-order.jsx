// R5 例 4 b)：同一个 R，左边先对称再传递 t(s(R))，右边先传递再对称 s(t(R))。
// 对称一步：单向箭头旁边从箭头尖长出反向箭头；传递一步：小点沿两步路 i → k → j 走过，拖出直达边。
// 最后一个点在右图沿 2 → 1 → 2 走一圈，2 上找不到自环，虚线自环闪出「缺 (2,2)」。
import React from 'react';
import { Arrow, C, Loop, Node, Stage, Txt, along, glide, lin, pop, prog, timeline, useTime } from '../kit.jsx';

const V = [1, 2, 3, 4];
const R0 = [[1, 2], [1, 4], [3, 3], [4, 1]];
const key = ([a, b]) => `${a},${b}`;
const hasPair = (rel, a, b) => rel.some(([x, y]) => x === a && y === b);

// 对称闭包：补每一对的反向
function symStep(rel) {
  return rel.filter(([a, b]) => !hasPair(rel, b, a)).map(([a, b]) => ({ pair: [b, a] }));
}
// 传递闭包：逐轮在快照上找两步路 a → k → c，记下中转点 k，直到不再变化
function transStep(rel) {
  const cur = rel.map((p) => [...p]);
  const out = [];
  for (;;) {
    const snap = cur.map((p) => [...p]);
    const add = [];
    snap.forEach(([a, k]) =>
      snap.forEach(([k2, c]) => {
        if (k === k2 && !hasPair(snap, a, c) && !add.some((q) => q.pair[0] === a && q.pair[1] === c)) add.push({ pair: [a, c], via: k });
      })
    );
    if (!add.length) return out;
    add.forEach((q) => {
      cur.push(q.pair);
      out.push(q);
    });
  }
}

const L1 = symStep(R0);
const L2 = transStep([...R0, ...L1.map((q) => q.pair)]);
const R1 = transStep(R0);
const R2 = symStep([...R0, ...R1.map((q) => q.pair)]);
const LEFT = [...R0, ...L1.map((q) => q.pair), ...L2.map((q) => q.pair)];
const RIGHT = [...R0, ...R1.map((q) => q.pair), ...R2.map((q) => q.pair)];
const fmt = (list) => list.map((q) => `(${q.pair[0]},${q.pair[1]})`).join('、');
// 右图缺的那个自环：有 (x,y)、(y,x) 却没有 (x,x)
const BROKEN = RIGHT.find(([a, b]) => a !== b && hasPair(RIGHT, b, a) && !hasPair(RIGHT, a, a));
const [BX, BY] = BROKEN;

const CAPTIONS = [
  { dur: 3.8, text: '例 4：R = {(1,2),(1,4),(3,3),(4,1)}，求同时对称、传递的最小关系。左右两边做同样两步，只是顺序相反。' },
  { dur: 4.8, text: `左边先补对称：长出 ${fmt(L1)}。右边先补传递：小点沿两步路走，补出 ${fmt(R1)}。` },
  { dur: 5.4, text: `再做另一步。左边补传递：${fmt(L2)}；右边补对称：${fmt(R2)}。` },
  { dur: 5.6, text: `检查右边：${BX} → ${BY} → ${BX} 走得通，${BX} 上却没有自环，结果不传递。左边的 ${BX} 上有自环。` },
  { dur: 3.6, text: '补对称边会接出新的两步路，所以传递闭包永远放最后。' },
];
const T = timeline(CAPTIONS).steps;

// —— 版式：两张同形的图 ——
const NR = 22;
const OX = [160, 480];
const pos = (side, v) => {
  const ox = OX[side];
  return { 1: [ox - 72, 112], 2: [ox + 72, 112], 4: [ox - 72, 254], 3: [ox + 72, 254] }[v];
};
const center = (side) => [OX[side], 183];

// 每条边的出生时刻与（传递边的）中转点
const STEP_GAP = 0.45;
const TRAVEL = 0.8;
function schedule(first, second, s1, s2) {
  const m = new Map();
  R0.forEach((p, n) => m.set(key(p), { at: 0.5 + n * 0.4, kind: 'base' }));
  first.forEach((q, n) => m.set(key(q.pair), { at: s1 + 0.3 + n * STEP_GAP, kind: q.via ? 'trans' : 'sym', via: q.via }));
  second.forEach((q, n) => m.set(key(q.pair), { at: s2 + 0.3 + n * STEP_GAP, kind: q.via ? 'trans' : 'sym', via: q.via }));
  return m;
}
const SCHED = [schedule(L1, L2, T[1].start, T[2].start), schedule(R1, R2, T[1].start, T[2].start)];
const CHECK = T[3].start + 0.4;

function Edge({ side, a, b, t }) {
  const s = SCHED[side].get(key([a, b]));
  const p = s.kind === 'base' ? prog(t, s.at, 0.6) : lin(t, s.kind === 'trans' ? s.at + TRAVEL * 0.85 : s.at, 0.6);
  const color = s.kind === 'base' ? C.text : C.alert;
  const [x1, y1] = pos(side, a);
  const [x2, y2] = pos(side, b);
  if (a === b) {
    const [cx, cy] = center(side);
    const ang = (Math.atan2(y1 - cy, x1 - cx) * 180) / Math.PI;
    return <Loop x={x1} y={y1} r={NR} angle={ang} p={p} color={color} width={2.2} />;
  }
  const rev = SCHED[side].get(key([b, a]));
  const bend = rev ? 14 * glide(t, Math.max(rev.at, s.at) - 0.2, 0.6) : 0;
  return <Arrow x1={x1} y1={y1} x2={x2} y2={y2} r1={NR} r2={NR} bend={bend} p={p} color={color} width={2.2} />;
}

function Runner({ side, a, k, c, start, t, color = C.alert }) {
  const p = lin(t, start, TRAVEL);
  if (p <= 0 || p >= 1) return null;
  const [x, y] = p < 0.5 ? along(...pos(side, a), ...pos(side, k), p * 2) : along(...pos(side, k), ...pos(side, c), p * 2 - 1);
  return <circle cx={x} cy={y} r={7} style={{ fill: color }} />;
}

function Scene() {
  const t = useTime();
  const ghost = lin(t, CHECK + TRAVEL + 0.1, 0.8);
  const pulse = 0.8 + 0.2 * Math.cos((t - CHECK) * 6);
  const verdict = prog(t, CHECK + TRAVEL + 0.4, 0.5);
  const [gx, gy] = pos(1, BX);
  const [cx, cy] = center(1);
  const gAng = (Math.atan2(gy - cy, gx - cx) * 180) / Math.PI;
  const [lx, ly] = pos(0, BX);
  const headOn = (n) => prog(t, 0.1 + n * 0.1, 0.5);

  return (
    <Stage width={640} height={370}>
      {[['先对称，再传递', 't(s(R))'], ['先传递，再对称', 's(t(R))']].map(([a, b], side) => (
        <g key={side} style={{ opacity: headOn(side), translate: `0px ${(1 - headOn(side)) * 10}px` }}>
          <Txt x={OX[side]} y={28} size={24} weight={500}>{b}</Txt>
          <Txt x={OX[side]} y={318} size={22} color={C.gray}>{a}</Txt>
        </g>
      ))}
      <line x1={320} y1={70} x2={320} y2={300} style={{ stroke: C.line, strokeWidth: 1.5 }} />

      {[LEFT, RIGHT].map((rel, side) => rel.map(([a, b]) => <Edge key={`${side}-${a}${b}`} side={side} a={a} b={b} t={t} />))}
      {[L2, R1].map((list, n) => {
        const side = n === 0 ? 0 : 1;
        return list.map((q) => <Runner key={`run${side}${key(q.pair)}`} side={side} a={q.pair[0]} k={q.via} c={q.pair[1]} start={SCHED[side].get(key(q.pair)).at} t={t} />);
      })}

      {/* 检查：右图沿 BX → BY → BX 走一圈，左图同样走一圈 */}
      <Runner side={1} a={BX} k={BY} c={BX} start={CHECK} t={t} color={C.inkBlue} />
      <Runner side={0} a={BX} k={BY} c={BX} start={CHECK} t={t} color={C.inkBlue} />
      {ghost > 0 && (
        <circle
          cx={gx + Math.cos((gAng * Math.PI) / 180) * (NR + 7)}
          cy={gy + Math.sin((gAng * Math.PI) / 180) * (NR + 7)}
          r={6 + 5 * ghost}
          pathLength={1}
          style={{ fill: 'none', stroke: C.alert, strokeWidth: 2.2, strokeDasharray: '0.09 0.06', opacity: ghost * pulse }}
        />
      )}
      <circle cx={lx} cy={ly} r={NR + 8 + verdict * 4} style={{ fill: 'none', stroke: C.inkBlue, strokeWidth: 2, opacity: verdict * (1 - prog(t, CHECK + TRAVEL + 1.2, 0.8)) }} />

      {V.map((v) => [0, 1].map((side) => {
        const [x, y] = pos(side, v);
        return <Node key={`${side}${v}`} x={x} y={y} r={NR} label={v} size={22} scale={pop(t, 0.05 + v * 0.06)} />;
      }))}

      <Txt x={OX[1]} y={350 + (1 - verdict) * 8} size={22} color={C.alert} opacity={verdict}>{`缺 (${BX},${BX})，不传递`}</Txt>
      <Txt x={OX[0]} y={350 + (1 - verdict) * 8} size={22} color={C.inkBlue} opacity={verdict}>{`有 (${BX},${BX})，传递`}</Txt>
    </Stage>
  );
}

export default { width: 640, height: 370, captions: CAPTIONS, Scene };
