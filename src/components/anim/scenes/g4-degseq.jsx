// G4 例 2：用度序列判不同构。每个顶点的度数牌子由 0 滚到度数，再飞到下方排成一行，
// 接着沿弧线换位排成从大到小的度序列；一个对齐框逐列扫过，两行对不上的列渐变成警示色。度数与排序由代码算出。
import React from 'react';
import { Arrow, Box, C, Node, Roll, Stage, Txt, blend, glide, mix, prog, timeline, useTime } from '../kit.jsx';

const S = 1.5;
const NR = 22;
function build(raw, edges, ox) {
  const minX = Math.min(...Object.values(raw).map(([x]) => x));
  const P = Object.fromEntries(Object.entries(raw).map(([k, [x, y]]) => [k, [ox + (x - minX) * S, 40 + y * S]]));
  const E = edges.split(' ').map((s) => s.split('-'));
  const names = Object.keys(raw).sort();
  const deg = Object.fromEntries(names.map((v) => [v, E.filter((e) => e.includes(v)).length]));
  const sorted = [...names].sort((x, y) => deg[y] - deg[x] || names.indexOf(x) - names.indexOf(y));
  return { P, E, names, deg, sorted, seq: sorted.map((v) => deg[v]) };
}
const G = build({ u1: [0, 0], u2: [90, 0], u3: [135, 60], u4: [90, 120], u5: [0, 120], u6: [45, 60] }, 'u1-u2 u1-u5 u1-u6 u2-u6 u2-u3 u3-u4 u4-u5 u5-u6', 60);
const H = build({ v1: [280, 0], v2: [370, 0], v6: [280, 60], v3: [370, 60], v5: [280, 120], v4: [370, 120] }, 'v1-v2 v1-v6 v2-v6 v2-v3 v6-v3 v6-v5 v3-v4 v5-v4', 380);
const SUBS = { 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆' };
const pretty = (v) => v[0] + SUBS[v[1]];
const COLS = G.seq.map((d, i) => d === H.seq[i]);
const FIRST_BAD = COLS.indexOf(false);
const ODD = H.sorted.find((v) => !G.seq.includes(H.deg[v])); // H 独有的度数所在的顶点

const CAPTIONS = [
  { dur: 3.8, text: `先比便宜的：两个图都是 ${G.names.length} 个顶点、${G.E.length} 条边，对得上。` },
  { dur: 4.4, text: '再数每个顶点的度数：数它连着几条边。' },
  { dur: 5, text: '把度数按顶点顺序排进一行，再从大到小排好，得到两个度序列。' },
  {
    dur: 6.2,
    text: `逐列对齐比较：G 是 ${G.seq.join(', ')}，H 是 ${H.seq.join(', ')}，第 ${FIRST_BAD + 1} 列就对不上。H 有度 ${H.deg[ODD]} 的顶点 ${pretty(ODD)}，G 没有，所以不同构。`,
  },
];
const T = timeline(CAPTIONS).steps;
const SLOT_X = (i) => 200 + i * 58;
const ROW = { G: 300, H: 360 };
const FLY = T[2].start + 0.2;
const SORT = T[2].start + 2.2;
const SCAN = T[3].start + 0.3;
const SCAN_STEP = 0.45;

function GraphView({ g, t }) {
  return (
    <g>
      {g.E.map(([u, v]) => (
        <Arrow key={u + v} x1={g.P[u][0]} y1={g.P[u][1]} x2={g.P[v][0]} y2={g.P[v][1]} r1={NR} r2={NR} head={false} color={C.text} width={2} />
      ))}
      {g.names.map((v) => {
        const isOdd = v === ODD;
        const hl = isOdd ? prog(t, SCAN + FIRST_BAD * SCAN_STEP + 0.6, 0.6) : 0;
        return <Node key={v} x={g.P[v][0]} y={g.P[v][1]} r={NR} label={pretty(v)} size={22} fill={blend(C.surface, C.peach, hl)} />;
      })}
    </g>
  );
}

function Badges({ g, row, t, k0 }) {
  return g.names.map((v, k) => {
    const born = T[1].start + 0.3 + (k0 + k) * 0.25;
    const on = prog(t, born, 0.4);
    const roll = prog(t, born + 0.1, 0.5);
    const order = k;
    const rank = g.sorted.indexOf(v);
    const fly = glide(t, FLY + k * 0.1, 1.1);
    const sort = glide(t, SORT, 1.2);
    const [vx, vy] = g.P[v];
    const bx0 = vx + 26;
    const by0 = vy - 24;
    const x = mix(mix(bx0, SLOT_X(order), fly), SLOT_X(rank), sort);
    // 换位时走弧线：G 行向上拱，H 行向下拱，避免互相穿过
    const lift = Math.sin(Math.PI * sort) * (rank === order ? 0 : 26) * (row === 'G' ? -1 : 1);
    const y = mix(by0, ROW[row], fly) + lift - Math.sin(Math.PI * fly) * 30;
    const col = sort >= 1 ? rank : -1;
    const scanned = col >= 0 ? prog(t, SCAN + col * SCAN_STEP + 0.2, 0.4) : 0;
    const fill = col >= 0 ? blend(C.blue, COLS[col] ? C.blue : C.peach, scanned) : C.blue;
    const s = mix(0.8, 1, fly);
    return (
      <g key={v} style={{ opacity: on, translate: `${x}px ${y}px`, scale: String(s) }}>
        <rect x={-19} y={-17} width={38} height={34} rx={17} style={{ fill }} />
        <Roll x={0} y={1} from="0" to={roll > 0 ? String(g.deg[v]) : '0'} p={roll} size={22} weight={500}
          color={col >= 0 && !COLS[col] ? blend(C.text, C.alert, scanned) : C.text} />
      </g>
    );
  });
}

function Scene() {
  const t = useTime();
  const rowOn = prog(t, FLY - 0.2, 0.6);
  const scanP = glide(t, SCAN, (G.seq.length - 1) * SCAN_STEP);
  const scanOn = prog(t, SCAN - 0.3, 0.3);
  const fx = mix(SLOT_X(0), SLOT_X(G.seq.length - 1), scanP);
  const count = prog(t, 0.4, 0.6);
  return (
    <Stage width={600} height={400}>
      <GraphView g={G} t={t} />
      <GraphView g={H} t={t} />
      {[[G, 'G', 161], [H, 'H', 447]].map(([g, name, x]) => (
        <g key={name} style={{ opacity: count }}>
          <Txt x={x} y={262} size={22} color={C.gray}>{`${name}：${g.names.length} 点 ${g.E.length} 边`}</Txt>
        </g>
      ))}
      <g style={{ opacity: rowOn }}>
        <Txt x={150} y={ROW.G} size={24} weight={500} anchor="end">G</Txt>
        <Txt x={150} y={ROW.H} size={24} weight={500} anchor="end">H</Txt>
      </g>
      <Box x={fx - 26} y={ROW.G - 26} w={52} h={ROW.H - ROW.G + 52} r={14} fill="none" stroke={C.text} strokeWidth={2} opacity={scanOn} />
      <Badges g={G} row="G" t={t} k0={0} />
      <Badges g={H} row="H" t={t} k0={G.names.length} />
      <Txt x={SLOT_X(FIRST_BAD)} y={(ROW.G + ROW.H) / 2} size={24} color={C.alert} weight={500} opacity={prog(t, SCAN + FIRST_BAD * SCAN_STEP + 0.4, 0.5)}>
        ≠
      </Txt>
    </Stage>
  );
}

export default { width: 600, height: 400, captions: CAPTIONS, Scene };
