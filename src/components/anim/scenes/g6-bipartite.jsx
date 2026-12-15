// G6 例 4：K₂,₃ 的二部图理由。点沿边走，每踩一个顶点就有一枚同色圆片飞到下方的序列里，
// 序列只能黄蓝交替；走到 r 还想回 p，必须先经过一个蓝点，两个蓝点都用掉了，撞回来。
import React from 'react';
import { Arrow, C, Node, Stage, Txt, along, blend, glide, lin, mix, pop, prog, timeline, useTime } from '../kit.jsx';

const TOP = ['u', 'v'];
const BOT = ['p', 'q', 'r'];
const P = { u: [220, 86], v: [380, 86], p: [140, 236], q: [300, 236], r: [460, 236] };
const EDGES = TOP.flatMap((a) => BOT.map((b) => [a, b]));
const WALK = ['p', 'u', 'q', 'v', 'r'];
const SIDE = (v) => (TOP.includes(v) ? C.blue : C.yellow);
const NR = 24;
const LEG = 0.8;
const slotX = (k) => 130 + k * 68;
const SLOT_Y = 322;
const BLOCK = ['r', 'u'];

const CAPTIONS = [
  { dur: 4.2, text: `K₂,₃：蓝组 {${TOP.join(', ')}}，黄组 {${BOT.join(', ')}}。每条边都连一蓝一黄，同组之间没有边。` },
  { dur: 0.6 + (WALK.length - 1) * LEG + 1.4, text: `回路沿边走，颜色只能黄、蓝、黄、蓝交替。从 p 出发：${WALK.join(', ')}。` },
  { dur: 5, text: `${WALK.length} 个顶点都踩过了。回 p 之前得先到一个蓝点，可两个蓝点都已经用掉。` },
  { dur: 5.6, text: `回路一黄配一蓝，两组顶点必须一样多。这里黄 ${BOT.length} 蓝 ${TOP.length}，没有 Hamilton circuit；${WALK.join(', ')} 是一条 Hamilton path。` },
];
const T = timeline(CAPTIONS).steps;
const WALK_AT = T[1].start + 0.5;
const visitAt = (k) => WALK_AT + (k - 0.1) * LEG;
const BOUNCE_AT = T[2].start + 0.8;

function Scene() {
  const t = useTime();
  const legs = WALK.slice(1).map((v, n) => [WALK[n], v]);
  const wp = lin(t, WALK_AT, legs.length * LEG);
  const n = Math.min(legs.length - 1, Math.floor(wp * legs.length));
  let [dx, dy] = along(...P[legs[n][0]], ...P[legs[n][1]], wp * legs.length - n);
  const b = lin(t, BOUNCE_AT, 1.3);
  if (b > 0) [dx, dy] = along(...P[BLOCK[0]], ...P[BLOCK[1]], 0.5 * Math.sin(Math.PI * b));
  const hit = prog(t, BOUNCE_AT + 0.5, 0.2) * (1 - prog(t, T[3].start + 0.2, 0.6));
  const dotOn = prog(t, WALK_AT - 0.3, 0.3) * (1 - prog(t, T[3].start, 0.4));
  const slotOn = prog(t, T[1].start + 0.1, 0.5);
  const ask = pop(t, T[2].start + 0.3);
  const pairs = prog(t, T[3].start + 0.3, 0.6);
  const extra = prog(t, T[3].start + 1.2, 0.5);

  return (
    <Stage width={600} height={370}>
      {EDGES.map(([x, y], k) => {
        const blocked = (x === BLOCK[1] && y === BLOCK[0]) || (x === BLOCK[0] && y === BLOCK[1]);
        const leg = legs.findIndex(([s, e]) => (s === x && e === y) || (s === y && e === x));
        const [s, e] = leg >= 0 ? legs[leg] : [x, y];
        return (
          <g key={x + y}>
            <Arrow x1={P[x][0]} y1={P[x][1]} x2={P[y][0]} y2={P[y][1]} r1={NR} r2={NR} head={false} p={prog(t, 0.6 + k * 0.15, 0.6)} color={blend(C.line, C.alert, blocked ? hit : 0)} width={2 + (blocked ? hit * 2 : 0)} />
            {leg >= 0 && <Arrow x1={P[s][0]} y1={P[s][1]} x2={P[e][0]} y2={P[e][1]} r1={NR} r2={NR} p={lin(t, WALK_AT + leg * LEG, LEG)} color={C.text} width={2.4} />}
          </g>
        );
      })}
      {Object.entries(P).map(([v, [x, y]], k) => (
        <Node key={v} x={x} y={y} r={NR} label={v} size={24} fill={SIDE(v)} scale={pop(t, 0.1 + k * 0.1)} />
      ))}
      <circle cx={P[BLOCK[1]][0]} cy={P[BLOCK[1]][1]} r={NR + 6 + hit * 4} style={{ fill: 'none', stroke: C.alert, strokeWidth: 2.4, opacity: hit }} />
      <circle cx={dx} cy={dy} r={9} style={{ fill: C.alert, opacity: dotOn }} />

      {/* 序列的槽位 */}
      {Array.from({ length: WALK.length + 1 }, (_, k) => (
        <circle key={k} cx={slotX(k)} cy={SLOT_Y} r={21} style={{ fill: 'none', stroke: C.border, strokeWidth: 1.5, strokeDasharray: '5 4', opacity: slotOn }} />
      ))}
      {/* 每踩一个顶点，一枚同色圆片沿弧线飞进序列 */}
      {WALK.map((v, k) => {
        const p = glide(t, visitAt(k), 0.7);
        if (p <= 0) return null;
        const x = mix(P[v][0], slotX(k), p);
        const y = mix(P[v][1], SLOT_Y, p) - Math.sin(Math.PI * p) * 30;
        const lone = k === WALK.length - 1 ? extra : 0;
        return (
          <g key={v} style={{ translate: `${x}px ${y}px`, scale: String(mix(1, 0.86, p)) }}>
            <circle r={NR} style={{ fill: SIDE(v), stroke: blend(C.text, C.alert, lone), strokeWidth: 1.8 + lone }} />
            <Txt x={0} y={1} size={22}>
              {v}
            </Txt>
          </g>
        );
      })}
      {/* 第 6 格应当是蓝色，但蓝点已用完 */}
      <g style={{ translate: `${slotX(WALK.length)}px ${SLOT_Y}px`, scale: String(ask) }}>
        <circle r={21} style={{ fill: C.blue, stroke: C.alert, strokeWidth: 2, strokeDasharray: '5 4' }} />
        <Txt x={0} y={1} size={24} weight={500} color={C.alert}>
          ?
        </Txt>
      </g>
      {/* 一黄一蓝成对的括线 */}
      {[0, 1].map((k) => (
        <line key={k} x1={slotX(2 * k) - 18} y1={SLOT_Y + 32} x2={slotX(2 * k) - 18 + (68 + 36) * pairs} y2={SLOT_Y + 32} style={{ stroke: C.inkBlue, strokeWidth: 3, strokeLinecap: 'round', opacity: pairs > 0 ? 1 : 0 }} />
      ))}
      <Txt x={slotX(WALK.length) + 40} y={SLOT_Y} size={22} color={C.alert} anchor="start" opacity={extra}>
        蓝不够
      </Txt>
    </Stage>
  );
}

export default { width: 600, height: 370, captions: CAPTIONS, Scene };
