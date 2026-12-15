// G6 第 3 节 B 的两条理由：度 1 的顶点、割点。左图（例 3 的 G₄）和右图（例 5）各让一个点走遍所有顶点，
// 再试着回到起点：左边被逼进只有一条边的 a，右边回程必须再穿过已踩过的割点 c，都撞回来。
import React from 'react';
import { Arrow, C, Node, Stage, Txt, along, blend, lin, pop, prog, timeline, useTime } from '../kit.jsx';

const NR = 24;
const LEG = 0.6;
const LEFT = {
  P: { a: [90, 70], b: [261, 70], c: [90, 172], d: [261, 172], e: [90, 274], f: [261, 274] },
  EDGES: [['a', 'b'], ['b', 'd'], ['d', 'f'], ['c', 'f'], ['d', 'e'], ['e', 'f']],
  WALK: ['c', 'f', 'e', 'd', 'b', 'a'],
  BLOCK: ['a', 'b'],
};
const RIGHT = {
  P: { a: [372, 110], b: [372, 250], c: [480, 180], d: [590, 110], e: [590, 250] },
  EDGES: [['a', 'b'], ['a', 'c'], ['b', 'c'], ['c', 'd'], ['c', 'e'], ['d', 'e']],
  WALK: ['a', 'b', 'c', 'd', 'e'],
  BLOCK: ['e', 'c'],
};
const deg = (g, v) => g.EDGES.filter((e) => e.includes(v)).length;
const ONE = Object.keys(LEFT.P).find((v) => deg(LEFT, v) === 1);
const walkDur = (g) => (g.WALK.length - 1) * LEG;

const CAPTIONS = [
  { dur: 0.6 + walkDur(LEFT) + 1.4, text: `左图：从 ${LEFT.WALK[0]} 出发走遍 ${LEFT.WALK.length} 个顶点，${LEFT.WALK.join(', ')}，停在 ${ONE}。` },
  { dur: 5.2, text: `要回起点得从 ${ONE} 出去，可 ${ONE} 只有一条边，通向已经踩过的 ${LEFT.BLOCK[1]}。度 1 的顶点进得来、出不去。` },
  { dur: 0.6 + walkDur(RIGHT) + 1.2, text: `右图：${RIGHT.WALK.join(', ')}，走遍 ${RIGHT.WALK.length} 个顶点。` },
  { dur: 5.6, text: '回到 a 必须再穿过 c，可 c 已经踩过。c 是割点：左右两块只靠它相连，回路一去一回要过它两次。' },
  { dur: 4.6, text: '两张图都有 Hamilton path，只是没有 Hamilton circuit：度 1 和割点只挡回路。' },
];
const T = timeline(CAPTIONS).steps;
LEFT.at = T[0].start + 0.5;
LEFT.bounce = T[1].start + 0.3;
RIGHT.at = T[2].start + 0.5;
RIGHT.bounce = T[3].start + 0.3;
const BOUNCE = 1.3;

function Panel({ g, t, mark, dim }) {
  const { P, EDGES, WALK, BLOCK } = g;
  const legs = WALK.slice(1).map((v, n) => [WALK[n], v]);
  const p = lin(t, g.at, legs.length * LEG);
  const n = Math.min(legs.length - 1, Math.floor(p * legs.length));
  let [x, y] = along(...P[legs[n][0]], ...P[legs[n][1]], p * legs.length - n);
  // 撞回来：沿 BLOCK 边冲出去 55%，再退回
  const b = lin(t, g.bounce, BOUNCE);
  if (b > 0) [x, y] = along(...P[BLOCK[0]], ...P[BLOCK[1]], 0.55 * Math.sin(Math.PI * b));
  const hit = prog(t, g.bounce + BOUNCE * 0.4, 0.2) * (1 - prog(t, g.bounce + BOUNCE + 0.6, 0.6));
  const dotOn = prog(t, g.at - 0.3, 0.3);
  const visitAt = (v) => g.at + (WALK.indexOf(v) - 0.1) * LEG;

  return (
    <g style={{ opacity: 1 - dim * 0.55 }}>
      {EDGES.map(([u, v]) => {
        const onWalk = legs.findIndex(([s, e]) => (s === u && e === v) || (s === v && e === u));
        const blocked = (BLOCK[0] === u && BLOCK[1] === v) || (BLOCK[0] === v && BLOCK[1] === u);
        const [s, e] = onWalk >= 0 ? legs[onWalk] : [u, v];
        return (
          <g key={u + v}>
            <Arrow x1={P[u][0]} y1={P[u][1]} x2={P[v][0]} y2={P[v][1]} r1={NR} r2={NR} head={false} color={blend(C.line, C.alert, blocked ? hit : 0)} width={2 + (blocked ? hit * 2 : 0)} />
            {onWalk >= 0 && <Arrow x1={P[s][0]} y1={P[s][1]} x2={P[e][0]} y2={P[e][1]} r1={NR} r2={NR} p={lin(t, g.at + onWalk * LEG, LEG)} color={C.text} width={2.4} />}
          </g>
        );
      })}
      {Object.entries(P).map(([v, [vx, vy]]) => {
        const seen = prog(t, visitAt(v), 0.35);
        return <Node key={v} x={vx} y={vy} r={NR} label={v} size={24} fill={blend(C.surface, C.purple, seen)} scale={1 + 0.12 * Math.sin(Math.PI * seen)} />;
      })}
      <circle cx={P[BLOCK[1]][0]} cy={P[BLOCK[1]][1]} r={NR + 6 + hit * 4} style={{ fill: 'none', stroke: C.alert, strokeWidth: 2.4, opacity: hit }} />
      <circle cx={x} cy={y} r={9} style={{ fill: C.alert, opacity: dotOn * (1 - dim) }} />
      {mark}
    </g>
  );
}

function Scene() {
  const t = useTime();
  const leftDim = prog(t, T[2].start, 0.6) * (1 - prog(t, T[4].start, 0.6));
  const rightIn = prog(t, T[2].start - 0.2, 0.6);
  const oneTag = prog(t, LEFT.bounce + BOUNCE * 0.5, 0.5);
  const cutTag = prog(t, RIGHT.bounce + BOUNCE * 0.5, 0.5);
  const cut = prog(t, RIGHT.bounce + BOUNCE, 0.8);
  const [cx, cy] = RIGHT.P.c;
  const pathTag = prog(t, T[4].start + 0.3, 0.5);

  return (
    <Stage width={640} height={360}>
      <Panel
        g={LEFT}
        t={t}
        dim={leftDim}
        mark={
          <Txt x={LEFT.P[ONE][0] + 6} y={LEFT.P[ONE][1] - 46 + (1 - oneTag) * 8} size={22} color={C.alert} anchor="start" opacity={oneTag}>
            {`度 ${deg(LEFT, ONE)}`}
          </Txt>
        }
      />
      <g style={{ opacity: rightIn, translate: `${(1 - rightIn) * 20}px 0px` }}>
        {/* 割线：竖直穿过 c，把图切成左右两块 */}
        <line x1={cx} y1={cy - 120 * cut} x2={cx} y2={cy + 120 * cut} style={{ stroke: C.alert, strokeWidth: 2, strokeDasharray: '7 6', opacity: cut > 0 ? 0.8 : 0 }} />
        <Panel
          g={RIGHT}
          t={t}
          dim={0}
          mark={
            <Txt x={cx + 10} y={cy + 62 + (1 - cutTag) * 8} size={22} color={C.alert} anchor="start" opacity={cutTag}>
              割点
            </Txt>
          }
        />
      </g>
      <Txt x={175} y={330 + (1 - pathTag) * 8} size={22} color={C.gray} opacity={pathTag}>
        {`通路：${LEFT.WALK.join(', ')}`}
      </Txt>
      <Txt x={480} y={330 + (1 - pathTag) * 8} size={22} color={C.gray} opacity={pathTag}>
        {`通路：${RIGHT.WALK.join(', ')}`}
      </Txt>
    </Stage>
  );
}

export default { width: 640, height: 360, captions: CAPTIONS, Scene };
