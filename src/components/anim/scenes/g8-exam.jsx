// G8 第 1 节：排考试时间。冲突图连边 → 三角形 A、C、D 沿边描出，给出下界 3 →
// 颜色圆片从右侧调色板飞向顶点；J 先拿时段 1，撞上 A 就地变成 2，又撞上 C 再变成 3，落下。
import React from 'react';
import { Arrow, C, Node, Roll, Stage, Txt, blend, glide, mix, pop, prog, timeline, useTime } from '../kit.jsx';

const V = ['A', 'C', 'D', 'J'];
const P = { A: [140, 80], C: [370, 80], D: [140, 300], J: [370, 300] };
const NAME = { A: ['AI', -40, 'end'], C: ['C++', 40, 'start'], D: ['DisMaths', -40, 'end'], J: ['Java', 40, 'start'] };
const EDGES = [['A', 'C'], ['A', 'D'], ['A', 'J'], ['C', 'D'], ['C', 'J']];
const TRI = ['A', 'C', 'D'];
const COLORS = [C.blue, C.yellow, C.peach];
const NR = 26;
const adj = (u, v) => EDGES.some(([x, y]) => (x === u && y === v) || (x === v && y === u));
const PAL = (c) => [540, 120 + c * 66];

// 贪心：每个顶点从 1 号色开始试，撞上已着色的邻居就换下一种
const PLAN = [];
{
  const color = {};
  let s = 0;
  V.forEach((v) => {
    const tries = [];
    for (let c = 0; ; c += 1) {
      const hit = V.find((u) => color[u] === c && adj(u, v));
      tries.push({ c, hit });
      if (!hit) break;
    }
    color[v] = tries[tries.length - 1].c;
    PLAN.push({ v, tries, at: s, color: color[v] });
    s += 0.7 + (tries.length - 1) * 0.8 + 0.5;
  });
}
const COLOR_OF = Object.fromEntries(PLAN.map((q) => [q.v, q.color]));
const USED = Math.max(...PLAN.map((q) => q.color)) + 1;
const COLOR_DUR = PLAN[PLAN.length - 1].at + 0.7 + (PLAN[PLAN.length - 1].tries.length - 1) * 0.8 + 0.5;
const LAST = PLAN[PLAN.length - 1];
const mates = V.filter((u) => u !== LAST.v && COLOR_OF[u] === LAST.color);
const tryText = PLAN.map(({ v, tries, color }) => {
  const hits = tries.filter((q) => q.hit).map((q) => q.hit);
  return hits.length ? `${v} 撞上 ${hits.join('、')}，换到时段 ${color + 1}` : `${v} 拿时段 ${color + 1}`;
}).join('；');

const CAPTIONS = [
  { dur: 4.4, text: '四门课是顶点，有共同学生的两门课连一条边：连着的两门不能排在同一时段。' },
  { dur: 4.4, text: `${TRI.join('、')} 两两相连，互相冲突，所以至少要 ${TRI.length} 个时段。` },
  { dur: COLOR_DUR + 1.4, text: `每门课从时段 1 试起：${tryText}。${LAST.v} 和 ${mates.join('、')} 同一时段。` },
  { dur: 4.4, text: `${USED} 种够用，又至少要 ${TRI.length} 种：χ = ${USED}，排 ${USED} 个时段。` },
];
const T = timeline(CAPTIONS).steps;
const COLOR_AT = T[2].start + 0.4;

function Chip({ t, q }) {
  const s = COLOR_AT + q.at;
  const fly = glide(t, s, 0.7);
  if (fly <= 0) return null;
  const [vx, vy] = P[q.v];
  const hover = [vx, vy - 58];
  const [px, py] = PAL(q.tries[0].c);
  // 每次撞色后就地换成下一种颜色
  let fill = COLORS[q.tries[0].c];
  q.tries.slice(1).forEach(({ c }, k) => {
    fill = blend(fill, COLORS[c], prog(t, s + 0.7 + k * 0.8 + 0.45, 0.35));
  });
  const landAt = s + 0.7 + (q.tries.length - 1) * 0.8;
  const land = glide(t, landAt, 0.45);
  const x = mix(mix(px, hover[0], fly), vx, land);
  const y = mix(mix(py, hover[1], fly) - Math.sin(Math.PI * fly) * 40, vy, land);
  const r = mix(18, NR, land);
  return land >= 1 ? null : <circle cx={x} cy={y} r={r} style={{ fill, stroke: C.text, strokeWidth: 1.5 }} />;
}

function Scene() {
  const t = useTime();
  const tri = glide(t, T[1].start + 0.3, 1.4);
  const triPts = [...TRI, TRI[0]].map((v) => P[v]);
  const seg = tri * 3;
  const k = Math.min(2, Math.floor(seg));
  const tip = [mix(triPts[k][0], triPts[k + 1][0], seg - k), mix(triPts[k][1], triPts[k + 1][1], seg - k)];
  const triPath = `M${triPts.slice(0, k + 1).map((p) => p.join(' ')).join(' L')} L${tip.join(' ')}`;
  const triFade = 1 - prog(t, T[2].start + 0.2, 0.8);
  const bound = prog(t, T[1].start + 1.6, 0.5);
  const done = prog(t, T[3].start + 0.3, 0.6);

  // 冲突闪烁：某次尝试撞上的那条边
  const flashOf = (u, v) => {
    let f = 0;
    PLAN.forEach((q) =>
      q.tries.forEach(({ hit }, n) => {
        if (!hit) return;
        if (!((q.v === u && hit === v) || (q.v === v && hit === u))) return;
        const s = COLOR_AT + q.at + 0.7 + n * 0.8;
        f = Math.max(f, prog(t, s - 0.1, 0.15) * (1 - prog(t, s + 0.45, 0.3)));
      })
    );
    return f;
  };

  return (
    <Stage width={620} height={380}>
      {EDGES.map(([u, v], n) => {
        const f = flashOf(u, v);
        return <Arrow key={u + v} x1={P[u][0]} y1={P[u][1]} x2={P[v][0]} y2={P[v][1]} r1={NR} r2={NR} head={false} p={prog(t, 0.8 + n * 0.3, 0.6)} color={blend(C.text, C.alert, f)} width={2 + f * 3} />;
      })}
      {tri > 0 && <path d={triPath} style={{ fill: 'none', stroke: C.alert, strokeWidth: 5, strokeLinejoin: 'round', opacity: triFade * 0.75 }} />}

      {V.map((v, n) => {
        const q = PLAN.find((p) => p.v === v);
        const landAt = COLOR_AT + q.at + 0.7 + (q.tries.length - 1) * 0.8 + 0.4;
        const [label, dx, anchor] = NAME[v];
        return (
          <g key={v}>
            <Node x={P[v][0]} y={P[v][1]} r={NR} label={v} size={24} fill={blend(C.surface, COLORS[q.color], prog(t, landAt, 0.2))} scale={pop(t, 0.1 + n * 0.15)} />
            <Txt x={P[v][0] + dx} y={P[v][1]} size={22} color={C.gray} anchor={anchor} opacity={prog(t, 0.3 + n * 0.15, 0.4)}>
              {label}
            </Txt>
          </g>
        );
      })}

      {/* 调色板：时段 1、2、3 */}
      <Txt x={540} y={64} size={22} color={C.gray} opacity={prog(t, T[2].start, 0.5)}>
        时段
      </Txt>
      {COLORS.map((fill, c) => (
        <g key={c} style={{ translate: `${PAL(c)[0]}px ${PAL(c)[1]}px`, scale: String(pop(t, T[2].start + c * 0.1)) }}>
          <circle r={20} style={{ fill, stroke: C.text, strokeWidth: 1.5 }} />
          <Txt x={0} y={1} size={22}>
            {c + 1}
          </Txt>
        </g>
      ))}
      {PLAN.map((q) => (
        <Chip key={q.v} t={t} q={q} />
      ))}

      <Txt x={540} y={340 + (1 - bound) * 8} size={24} weight={500} color={C.alert} opacity={bound * (1 - done)}>
        {`χ ≥ ${TRI.length}`}
      </Txt>
      <g style={{ opacity: done }}>
        <Txt x={500} y={340} size={26} weight={500} color={C.alert} anchor="start">
          χ =
        </Txt>
        <Roll x={546} y={340} anchor="start" from="?" to={String(USED)} p={done} size={26} weight={500} color={C.alert} />
      </g>
    </Stage>
  );
}

export default { width: 620, height: 380, captions: CAPTIONS, Scene };
