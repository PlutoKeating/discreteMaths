// G6 例 1(a)：找 Hamilton circuit 的模板。度 2 顶点的两条边从顶点向外描粗 → 用满两条边的 b 把多余的边划掉 →
// 补上 de 闭合 → 一个点沿粗边走一圈，踩到的顶点逐个变色。
import React from 'react';
import { Arrow, C, Node, Roll, Stage, Txt, along, blend, glide, lin, pop, prog, timeline, useTime } from '../kit.jsx';

const P = { a: [100, 60], b: [316, 60], c: [436, 180], d: [316, 300], e: [100, 300] };
const V = ['a', 'b', 'c', 'd', 'e'];
const EDGES = [['a', 'b'], ['a', 'e'], ['b', 'e'], ['b', 'd'], ['b', 'c'], ['c', 'd'], ['d', 'e']];
const CIRCUIT = ['a', 'b', 'c', 'd', 'e', 'a'];
const NR = 25;
const BADGE = { a: [-58, 0], b: [0, -44], c: [56, 0], d: [52, 32], e: [-58, 0] };
const same = (e, u, v) => (e[0] === u && e[1] === v) || (e[0] === v && e[1] === u);
const DEG = Object.fromEntries(V.map((v) => [v, EDGES.filter((e) => e.includes(v)).length]));
const TWO = V.filter((v) => DEG[v] === 2);
// 度 2 顶点强制选中的边：[顶点, 边]，从顶点向外描
const FORCED = TWO.flatMap((v) => EDGES.filter((e) => e.includes(v)).map((e) => [v, e]));
const inForced = (e) => FORCED.some(([, f]) => f === e);
// 被强制边用满两条的顶点
const FULL = V.filter((v) => !TWO.includes(v) && FORCED.filter(([, e]) => e.includes(v)).length === 2);
const PRUNED = EDGES.filter((e) => !inForced(e) && e.some((v) => FULL.includes(v)));
const CLOSE = EDGES.filter((e) => !inForced(e) && !PRUNED.includes(e));
const LEGS = CIRCUIT.slice(1).map((v, n) => [CIRCUIT[n], v]);
const LEG = 0.75;
const name = (e) => e.join('');

const CAPTIONS = [
  { dur: 3.6, text: `先列度数：${V.map((v) => `${v} 是 ${DEG[v]}`).join('，')}。` },
  { dur: 5.2, text: `${TWO.join('、')} 的度是 2。回路在每个顶点恰好用两条边，所以它们的边全部要选：${FORCED.map(([, e]) => name(e)).join('、')}。` },
  { dur: 4.8, text: `${FULL.join('、')} 已经用满两条边，${PRUNED.map(name).join('、')} 不能再选。剩下只差 ${CLOSE.map(name).join('、')}，补上就闭合成一个圈。` },
  { dur: 0.6 + LEGS.length * LEG + 2.2, text: `沿粗边走一圈：${CIRCUIT.join(', ')}。每个顶点恰好踩一次，最后回到起点。` },
];
const T = timeline(CAPTIONS).steps;
const forcedAt = (k) => T[1].start + 0.5 + k * 0.45;
const WALK_AT = T[3].start + 0.5;

function Scene() {
  const t = useTime();
  const prune = prog(t, T[2].start + 0.5, 0.6);
  const close = glide(t, T[2].start + 1.6, 0.8);
  const walkP = lin(t, WALK_AT, LEGS.length * LEG);
  const n = Math.min(LEGS.length - 1, Math.floor(walkP * LEGS.length));
  const [dx, dy] = along(...P[LEGS[n][0]], ...P[LEGS[n][1]], walkP * LEGS.length - n);
  const dotOn = prog(t, WALK_AT - 0.3, 0.3);
  const visitAt = (v) => (v === 'a' ? WALK_AT - 0.1 : WALK_AT + (CIRCUIT.indexOf(v) - 0.1) * LEG);
  const visited = V.filter((v) => t >= visitAt(v)).length;
  const back = pop(t, WALK_AT + LEGS.length * LEG);

  return (
    <Stage width={600} height={350}>
      {EDGES.map((e) => {
        const [x, y] = e;
        const pr = PRUNED.includes(e) ? prune : 0;
        return (
          <Arrow key={name(e)} x1={P[x][0]} y1={P[x][1]} x2={P[y][0]} y2={P[y][1]} r1={NR} r2={NR} head={false} color={blend(C.text, C.gray, pr)} width={2} dashed={pr > 0.5} opacity={1 - pr * 0.5} />
        );
      })}
      {/* 被划掉的边中点打一个红叉 */}
      {PRUNED.map((e) => {
        const [mx, my] = [(P[e[0]][0] + P[e[1]][0]) / 2, (P[e[0]][1] + P[e[1]][1]) / 2];
        const s = pop(t, T[2].start + 0.7);
        return (
          <g key={`x${name(e)}`} style={{ translate: `${mx}px ${my}px`, scale: String(s) }}>
            <line x1={-9} y1={-9} x2={9} y2={9} style={{ stroke: C.alert, strokeWidth: 3, strokeLinecap: 'round' }} />
            <line x1={9} y1={-9} x2={-9} y2={9} style={{ stroke: C.alert, strokeWidth: 3, strokeLinecap: 'round' }} />
          </g>
        );
      })}
      {FORCED.map(([v, e], k) => {
        const u = e[0] === v ? e[1] : e[0];
        return <Arrow key={`f${k}`} x1={P[v][0]} y1={P[v][1]} x2={P[u][0]} y2={P[u][1]} r1={NR} r2={NR} head={false} p={glide(t, forcedAt(k), 0.6)} color={C.inkBlue} width={6} />;
      })}
      {CLOSE.map((e) => (
        <Arrow key={`c${name(e)}`} x1={P[e[0]][0]} y1={P[e[0]][1]} x2={P[e[1]][0]} y2={P[e[1]][1]} r1={NR} r2={NR} head={false} p={close} color={C.alert} width={6} />
      ))}

      {V.map((v) => {
        const [x, y] = P[v];
        const two = TWO.includes(v) ? prog(t, T[1].start + 0.2, 0.5) : 0;
        const seen = prog(t, visitAt(v), 0.4);
        const badge = prog(t, 0.4 + V.indexOf(v) * 0.4, 0.4);
        return (
          <g key={v}>
            <Node x={x} y={y} r={NR} label={v} size={24} fill={blend(blend(C.surface, C.peach, two), C.purple, seen)} scale={1 + 0.12 * Math.sin(Math.PI * seen)} />
            <g style={{ opacity: badge, translate: `${x + BADGE[v][0]}px ${y + BADGE[v][1]}px`, scale: String(0.7 + 0.3 * badge) }}>
              <rect x={-18} y={-15} width={36} height={30} rx={15} style={{ fill: C.blue }} />
              <Txt x={0} y={1} size={20} weight={500}>
                {DEG[v]}
              </Txt>
            </g>
          </g>
        );
      })}

      <circle cx={dx} cy={dy} r={9} style={{ fill: C.alert, opacity: dotOn }} />
      <circle cx={P.a[0]} cy={P.a[1]} r={NR + 6 + back * 4} style={{ fill: 'none', stroke: C.alert, strokeWidth: 2.2, opacity: back > 0 ? 1 - prog(t, WALK_AT + LEGS.length * LEG + 0.6, 0.6) : 0 }} />

      <g style={{ opacity: dotOn }}>
        <Txt x={560} y={56} size={22} color={C.gray} anchor="end">
          已访问
        </Txt>
        <Roll x={512} y={92} from={String(Math.max(0, visited - 1))} to={String(visited)} p={visited ? prog(t, visitAt(CIRCUIT[visited - 1]), 0.3) : 1} size={26} weight={500} />
        <Txt x={532} y={92} size={22} color={C.gray} anchor="start">
          {`/ ${V.length}`}
        </Txt>
      </g>
    </Stage>
  );
}

export default { width: 600, height: 350, captions: CAPTIONS, Scene };
