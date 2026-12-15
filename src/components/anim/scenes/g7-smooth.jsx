// G7 例 5(c)：同胚于 K₃,₃。数度数 → 度 2 的顶点逐个滑到两个邻居连线的中点并缩没，两条边被「熨平」成一条 →
// 剩下的 6 个顶点按二部图分成蓝黄两组 → 顶点滑成两排，露出 K₃,₃ 的标准画法。
import React from 'react';
import { Arrow, C, Node, Stage, Txt, blend, glide, mix, pop, prog, timeline, useTime } from '../kit.jsx';

const V = 'abcdefghijkl'.split('');
const CX = 300;
const CY = 195;
const R = 140;
const ang = (k) => ((-90 + 30 * k) * Math.PI) / 180;
const RINGP = Object.fromEntries(V.map((v, k) => [v, [CX + R * Math.cos(ang(k)), CY + R * Math.sin(ang(k))]]));
const EDGES = [...V.map((v, k) => [v, V[(k + 1) % 12]]), ['a', 'g'], ['c', 'i'], ['k', 'e']];
const nbrs = (v) => EDGES.filter((e) => e.includes(v)).map((e) => (e[0] === v ? e[1] : e[0]));
const DEG = Object.fromEntries(V.map((v) => [v, nbrs(v).length]));
const TWO = V.filter((v) => DEG[v] === 2);
const KEEP = V.filter((v) => DEG[v] !== 2);
// 熨平后的边：沿度 2 顶点一路走到下一个保留顶点
const SMOOTH = [];
KEEP.forEach((u) =>
  nbrs(u).forEach((w) => {
    let [prev, cur] = [u, w];
    while (TWO.includes(cur)) [prev, cur] = [cur, nbrs(cur).find((x) => x !== prev)];
    if (u < cur) SMOOTH.push([u, cur]);
  })
);
// 二部图染色
const SIDE = { [KEEP[0]]: 0 };
{
  const queue = [KEEP[0]];
  while (queue.length) {
    const u = queue.shift();
    SMOOTH.filter((e) => e.includes(u)).forEach((e) => {
      const w = e[0] === u ? e[1] : e[0];
      if (SIDE[w] === undefined) {
        SIDE[w] = 1 - SIDE[u];
        queue.push(w);
      }
    });
  }
}
const PART = [0, 1].map((s) => KEEP.filter((v) => SIDE[v] === s));
const ROWP = Object.fromEntries(PART.flatMap((part, s) => part.map((v, k) => [v, [170 + k * 130, s ? 310 : 80]])));
const NR = 22;

const CAPTIONS = [
  { dur: 4.4, text: `12 个顶点：${KEEP.join('、')} 度为 3，其余 ${TWO.length} 个度为 2。` },
  { dur: 0.6 + TWO.length * 0.55 + 1.6, text: '把度 2 的顶点逐个熨平：顶点收进边里，它两侧的两条边合成一条。' },
  { dur: 4.8, text: `剩下 ${KEEP.length} 个顶点、${SMOOTH.length} 条边。蓝 {${PART[0].join(', ')}}、黄 {${PART[1].join(', ')}}，每条边都连一蓝一黄。` },
  { dur: 5.4, text: '把两组拉成上下两排：正是 K₃,₃。所以这个图同胚于 K₃,₃。' },
];
const T = timeline(CAPTIONS).steps;
const ironAt = (k) => T[1].start + 0.4 + k * 0.55;
const SPLIT_AT = T[3].start + 0.3;

function Scene() {
  const t = useTime();
  const split = glide(t, SPLIT_AT, 1.6);
  const side = prog(t, T[2].start + 0.5, 0.8);
  const P = {};
  KEEP.forEach((v) => {
    P[v] = [mix(RINGP[v][0], ROWP[v][0], split), mix(RINGP[v][1], ROWP[v][1], split)];
  });
  TWO.forEach((v, k) => {
    const [x, y] = nbrs(v);
    // 邻居都是保留顶点：熨平后就停在它们连线的中点
    const g = glide(t, ironAt(k), 0.7);
    const mid = [(P[x][0] + P[y][0]) / 2, (P[x][1] + P[y][1]) / 2];
    P[v] = [mix(RINGP[v][0], mid[0], g), mix(RINGP[v][1], mid[1], g)];
  });

  return (
    <Stage width={620} height={390}>
      {EDGES.map(([u, v], k) => (
        <Arrow key={u + v} x1={P[u][0]} y1={P[u][1]} x2={P[v][0]} y2={P[v][1]} head={false} p={prog(t, 0.1 + k * 0.06, 0.5)} color={C.text} width={2} />
      ))}
      {V.map((v, k) => {
        const two = TWO.indexOf(v);
        const g = two >= 0 ? glide(t, ironAt(two), 0.7) : 0;
        const fill = two >= 0 ? blend(C.surface, C.neutral, prog(t, 1.2, 0.6)) : blend(C.surface, SIDE[v] ? C.yellow : C.blue, side);
        const [x, y] = P[v];
        const badge = prog(t, 0.8 + k * 0.1, 0.4) * (1 - (two >= 0 ? g : prog(t, T[2].start, 0.5)));
        const out = [Math.cos(ang(k)), Math.sin(ang(k))];
        return (
          <g key={v}>
            <Node x={x} y={y} r={NR * (1 - g)} label={g < 0.6 ? v : undefined} size={22} fill={fill} opacity={1 - g * g} scale={pop(t, 0.05 + k * 0.04)} />
            <Txt x={RINGP[v][0] + out[0] * 42} y={RINGP[v][1] + out[1] * 42} size={22} color={DEG[v] === 2 ? C.gray : C.inkBlue} weight={500} opacity={badge}>
              {DEG[v]}
            </Txt>
          </g>
        );
      })}
    </Stage>
  );
}

export default { width: 620, height: 390, captions: CAPTIONS, Scene };
