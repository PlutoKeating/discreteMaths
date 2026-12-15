// G5 例 4：Königsberg 七座桥，4 个奇度顶点。数度数 → 每个顶点处的边两两配成「一进一出」（蓝弧），
// 奇数条边总剩一条（红）→ 「起点」「终点」两块牌子只能认领两个顶点，另外两个剩下的边无处安放。
import React from 'react';
import { Arrow, C, Node, Roll, Stage, Txt, blend, glide, pop, prog, timeline, useTime } from '../kit.jsx';

const P = { C: [150, 62], A: [150, 180], B: [150, 298], D: [400, 180] };
const ORDER = ['A', 'B', 'C', 'D'];
const EDGES = [
  ['A', 'C', 34],
  ['A', 'C', -34],
  ['A', 'B', 34],
  ['A', 'B', -34],
  ['A', 'D', 0],
  ['C', 'D', 0],
  ['B', 'D', 0],
];
const NR = 25;
const ARC = 44;
const BADGE = { A: [-62, 0], B: [-58, 0], C: [-58, 0], D: [58, 0] };

// 边在顶点 v 处的出发方向：二次曲线在端点的切线指向控制点。
function control([x, y, bend]) {
  const [x1, y1] = P[x];
  const [x2, y2] = P[y];
  const len = Math.hypot(x2 - x1, y2 - y1);
  return [(x1 + x2) / 2 + (-(y2 - y1) / len) * bend, (y1 + y2) / 2 + ((x2 - x1) / len) * bend];
}
const ENDS = Object.fromEntries(
  ORDER.map((v) => {
    const list = EDGES.filter((e) => e[0] === v || e[1] === v).map((e) => {
      const [cx, cy] = control(e);
      return Math.atan2(cy - P[v][1], cx - P[v][0]);
    });
    list.sort((a, b) => a - b);
    // 从最大的空隙之后开始绕一圈，相邻两条之间的弧才是短弧
    const gap = (k) => (k === list.length - 1 ? list[0] + 2 * Math.PI : list[k + 1]) - list[k];
    const big = list.reduce((m, _, k) => (gap(k) > gap(m) ? k : m), 0);
    return [v, list.map((_, k) => list[(big + 1 + k) % list.length] + (big + 1 + k >= list.length ? 2 * Math.PI : 0))];
  })
);
const DEG = Object.fromEntries(ORDER.map((v) => [v, ENDS[v].length]));
const ODD = ORDER.filter((v) => DEG[v] % 2);
// 按角度相邻两两配对，最后一个落单
const PAIRS = Object.fromEntries(ORDER.map((v) => [v, Array.from({ length: Math.floor(DEG[v] / 2) }, (_, k) => [ENDS[v][2 * k], ENDS[v][2 * k + 1]])]));
const LONE = Object.fromEntries(ODD.map((v) => [v, ENDS[v][DEG[v] - 1]]));
const CLAIM = [
  { v: 'C', label: '起点', pos: [262, 34] },
  { v: 'B', label: '终点', pos: [262, 326] },
];
const STRAY = ODD.filter((v) => !CLAIM.some((c) => c.v === v));

const COUNT_EACH = 0.22;
const countAt = {};
{
  let s = 0.6;
  ORDER.forEach((v) => {
    countAt[v] = s;
    s += DEG[v] * COUNT_EACH + 0.2;
  });
}
const COUNT_END = countAt.D + DEG.D * COUNT_EACH;
const PAIR_STEP = 0.45;
const CAPTIONS = [
  { dur: COUNT_END + 2, text: `地块是顶点，桥是边。数度数：A 是 ${DEG.A}，B、C、D 都是 ${DEG.B}，${ODD.length} 个奇度顶点。` },
  { dur: 6.4, text: '路线每路过一个顶点，一进一出成对用掉两条边（蓝弧）。奇数条边配完对，总剩一条（红），这个顶点只能当起点或终点。' },
  { dur: 5.4, text: `一条路线只有一个起点、一个终点，最多认领 2 个奇度顶点。这里有 ${ODD.length} 个，${STRAY.join(' 和 ')} 剩下的那条边无处安放。` },
  { dur: 4.4, text: '所以既没有 Euler path，也没有 Euler circuit：七座桥不可能各走一次。' },
];
const T = timeline(CAPTIONS).steps;
const pairAt = {};
{
  let s = T[1].start + 0.4;
  ORDER.forEach((v) => {
    pairAt[v] = s;
    s += PAIRS[v].length * PAIR_STEP + 0.35;
  });
}

const pt = (v, a, r) => [P[v][0] + Math.cos(a) * r, P[v][1] + Math.sin(a) * r];
function arcPath(v, a1, a2) {
  const [x1, y1] = pt(v, a1, ARC);
  const [x2, y2] = pt(v, a2, ARC);
  const large = a2 - a1 > Math.PI ? 1 : 0;
  return `M${x1} ${y1} A${ARC} ${ARC} 0 ${large} 1 ${x2} ${y2}`;
}

function Scene() {
  const t = useTime();
  const counted = (v) => Math.min(DEG[v], Math.max(0, Math.floor((t - countAt[v]) / COUNT_EACH) + 1));
  const oddOn = prog(t, COUNT_END + 0.2, 0.6);
  const endOn = prog(t, T[3].start + 0.2, 0.6);

  return (
    <Stage width={600} height={360}>
      {EDGES.map((e, n) => {
        const [x, y, bend] = e;
        const on = prog(t, 0.1 + n * 0.08, 0.5);
        return <Arrow key={n} x1={P[x][0]} y1={P[x][1]} x2={P[y][0]} y2={P[y][1]} r1={NR} r2={NR} bend={bend} head={false} color={C.text} width={2} p={on} />;
      })}

      {ORDER.map((v) =>
        PAIRS[v].map(([a1, a2], k) => {
          const p = glide(t, pairAt[v] + k * PAIR_STEP, 0.5);
          return p > 0 ? (
            <path key={`${v}${k}`} d={arcPath(v, a1, a2)} pathLength={1} style={{ fill: 'none', stroke: C.inkBlue, strokeWidth: 3.2, strokeLinecap: 'round', strokeDasharray: `${p} 1` }} />
          ) : null;
        })
      )}

      {ODD.map((v) => {
        const at = pairAt[v] + PAIRS[v].length * PAIR_STEP;
        const claim = CLAIM.find((c) => c.v === v);
        const calm = claim ? glide(t, T[2].start + 0.4 + CLAIM.indexOf(claim) * 0.5 + 0.7, 0.4) : 0;
        const pulse = claim ? 0 : prog(t, T[2].start + 2.2, 0.4) * (0.5 + 0.5 * Math.sin((t - T[2].start) * 5));
        const grow = prog(t, at, 0.4);
        const [x1, y1] = pt(v, LONE[v], NR + 2);
        const [x2, y2] = pt(v, LONE[v], NR + 2 + 34 * grow);
        return grow > 0 ? (
          <g key={v}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} style={{ stroke: blend(C.alert, C.inkYellow, calm), strokeWidth: 6 + pulse * 2, strokeLinecap: 'round' }} />
            {!claim && (
              <Txt x={pt(v, LONE[v], NR + 54)[0]} y={pt(v, LONE[v], NR + 54)[1]} size={24} weight={500} color={C.alert} opacity={pop(t, T[2].start + 2.2)}>
                ?
              </Txt>
            )}
          </g>
        ) : null;
      })}

      {ORDER.map((v) => {
        const [x, y] = P[v];
        const c = counted(v);
        const badge = prog(t, countAt[v] - 0.1, 0.3);
        const step = c > 0 ? prog(t, countAt[v] + (c - 1) * COUNT_EACH, 0.2) : 0;
        const odd = DEG[v] % 2 ? oddOn : 0;
        const stray = STRAY.includes(v) ? endOn : 0;
        return (
          <g key={v}>
            <Node x={x} y={y} r={NR} label={v} size={24} fill={blend(blend(C.surface, C.peach, odd), C.alert, stray * 0.35)} />
            <g style={{ opacity: badge, translate: `${x + BADGE[v][0]}px ${y + BADGE[v][1]}px`, scale: String(0.7 + 0.3 * badge) }}>
              <rect x={-18} y={-15} width={36} height={30} rx={15} style={{ fill: blend(C.blue, C.peach, odd) }} />
              <Roll x={0} y={1} from={String(Math.max(0, c - 1))} to={String(c)} p={step} size={20} weight={500} />
            </g>
          </g>
        );
      })}

      {/* 起点、终点两块牌子从右边滑进来，认领两个顶点 */}
      {CLAIM.map((c, k) => {
        const p = glide(t, T[2].start + 0.4 + k * 0.5, 0.9);
        const x = 560 + (c.pos[0] - 560) * p;
        const y = 180 + (c.pos[1] - 180) * p;
        const [sx, sy] = pt(c.v, LONE[c.v], NR + 36);
        const link = glide(t, T[2].start + 0.4 + k * 0.5 + 0.8, 0.5);
        return (
          <g key={c.label} style={{ opacity: prog(t, T[2].start + 0.3 + k * 0.5, 0.3) }}>
            {link > 0 && <line x1={x} y1={y} x2={x + (sx - x) * link} y2={y + (sy - y) * link} style={{ stroke: C.inkYellow, strokeWidth: 1.5, strokeDasharray: '5 4' }} />}
            <rect x={x - 34} y={y - 17} width={68} height={34} rx={17} style={{ fill: C.yellow, stroke: C.inkYellow, strokeWidth: 1.5 }} />
            <Txt x={x} y={y + 1} size={22} weight={500}>
              {c.label}
            </Txt>
          </g>
        );
      })}

      <Txt x={500} y={300 + (1 - endOn) * 10} size={24} weight={500} color={C.alert} opacity={endOn}>
        一笔画不成
      </Txt>
    </Stage>
  );
}

export default { width: 600, height: 360, captions: CAPTIONS, Scene };
