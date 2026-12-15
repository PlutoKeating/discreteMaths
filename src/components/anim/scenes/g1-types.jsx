// G1 三问定类型：一张三城公路图逐步「开闸」——一条边分裂成两条重边，一个顶点长出自环，
// 所有边长出箭头。右侧三问的答案随之滚动，类型名跟着改写。
import React from 'react';
import { Arrow, C, Loop, Node, Roll, Stage, Txt, blend, glide, prog, timeline, useTime } from '../kit.jsx';

const P = { A: [90, 90], B: [330, 90], C: [210, 280] };
const NR = 26;
const CAPTIONS = [
  { dur: 4.2, text: '三问：边有方向吗？有重边吗？有自环吗？if there is a highway：有就连一条，三问都答「无」，是 simple graph。' },
  { dur: 4.2, text: 'for each highway：A、B 之间有两条公路就画两条边。出现重边，类型变成 multigraph。' },
  { dur: 4.2, text: 'a highway that circles C：从 C 绕回 C，画成自环。重边、自环都允许，是 pseudograph。' },
  { dur: 4.8, text: '若边是 from … to …，比如单行道，每条边长出箭头。三问全是「有」，课件表里叫 mixed graph。' },
];
const T = timeline(CAPTIONS).steps;
const SPLIT = T[1].start + 0.3;
const LOOP = T[2].start + 0.3;
const HEADS = T[3].start + 0.3;
const NAMES = ['simple graph', 'multigraph', 'pseudograph', 'mixed graph'];
// 第 k 问在第几段变成「有」
const QS = [['有方向？', 3], ['有重边？', 1], ['有自环？', 2]];

function Scene() {
  const t = useTime();
  const split = glide(t, SPLIT, 0.9);
  const loopP = glide(t, LOOP, 0.8);
  const heads = prog(t, HEADS, 0.7);
  const stage = T.filter((s) => t >= s.start + 0.6).length - 1;
  const nameP = stage > 0 ? prog(t, T[stage].start + 0.6, 0.5) : 1;
  const intro = (k) => prog(t, 0.2 + k * 0.25, 0.5);

  // 第二条 A-B 边：从原边位置弯出去
  const edges = [
    ['A', 'B', -24 * split, 1, false],
    ['A', 'B', 24 * split, split > 0 ? 1 : 0, true],
    ['B', 'C', 0, 1, false],
    ['C', 'A', 0, 1, false],
  ];
  return (
    <Stage width={620} height={350}>
      {edges.map(([u, v, bend, op, fresh], i) => {
        const draw = prog(t, 0.2 + i * 0.2, 0.6);
        const color = fresh ? blend(C.alert, C.text, prog(t, SPLIT + 1, 0.8)) : C.text;
        return (
          <g key={i} style={{ opacity: op }}>
            <Arrow x1={P[u][0]} y1={P[u][1]} x2={P[v][0]} y2={P[v][1]} r1={NR} r2={NR} bend={bend} p={i === 1 ? 1 : draw} head={false} color={color} width={2.2} />
            <Arrow x1={P[u][0]} y1={P[u][1]} x2={P[v][0]} y2={P[v][1]} r1={NR} r2={NR} bend={bend} p={1} color={color} width={2.2} opacity={heads} />
          </g>
        );
      })}
      <Loop x={P.C[0]} y={P.C[1]} r={NR} angle={90} p={loopP} color={blend(C.alert, C.text, prog(t, LOOP + 1, 0.8))} width={2.4} />
      {Object.entries(P).map(([v, [x, y]], i) => (
        <Node key={v} x={x} y={y} r={NR} label={v} size={24} scale={prog(t, i * 0.12, 0.4)} />
      ))}

      {QS.map(([q, when], k) => {
        const p = prog(t, T[when].start + 0.3, 0.5);
        const y = 70 + k * 56;
        return (
          <g key={q} style={{ opacity: intro(k) }}>
            <Txt x={440} y={y} size={22} anchor="start" color={C.gray}>{q}</Txt>
            <rect x={540} y={y - 17} width={46} height={34} rx={17} style={{ fill: blend(C.neutral, C.peach, p) }} />
            <Roll x={563} y={y + 1} from="无" to={p > 0 ? '有' : '无'} p={p} size={22} weight={500} />
          </g>
        );
      })}
      <line x1={440} y1={232} x2={590} y2={232} style={{ stroke: C.border, strokeWidth: 1.5, opacity: intro(3) }} />
      <Roll x={515} y={270} from={NAMES[Math.max(0, stage - 1)]} to={NAMES[Math.max(0, stage)]} p={nameP} size={26} weight={500} opacity={intro(3)} />
    </Stage>
  );
}

export default { width: 620, height: 350, captions: CAPTIONS, Scene };
