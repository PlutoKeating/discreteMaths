// G8 例 4：七门课排考试。K₄ 的六条边逐条点亮给出下界 4 → 标出度数，先排 K₄ 的四门、再排 7、6、5（与点拨和标准答案一致）→
// 颜色圆片从调色板飞到顶点上方，撞上邻居的颜色就闪一下那条边、就地换成下一种，最后落进顶点；调色板旁记下每个时段的课。
import React from 'react';
import { Arrow, C, Node, Stage, Txt, blend, glide, mix, pop, prog, timeline, useTime } from '../kit.jsx';

const V = ['1', '2', '3', '4', '5', '6', '7'];
const RAW = { 1: [100, 10], 2: [170, 44], 3: [188, 120], 4: [139, 181], 5: [61, 181], 6: [12, 120], 7: [30, 44] };
const P = Object.fromEntries(V.map((v) => [v, [72 + RAW[v][0] * 1.7, 44 + RAW[v][1] * 1.58]]));
const CENTER = [V.reduce((s, v) => s + P[v][0], 0) / 7, V.reduce((s, v) => s + P[v][1], 0) / 7];
// 题目：Course 1: 2, 3, 4, 7. Course 2: 3, 4, 5, 7. Course 3: 4, 6, 7. Course 4: 5, 6. Course 5: 6, 7. Course 6: 7.
const LIST = { 1: '2347', 2: '3457', 3: '467', 4: '56', 5: '67', 6: '7' };
const EDGES = Object.entries(LIST).flatMap(([u, vs]) => vs.split('').map((v) => [u, v]));
const CLIQUE = ['1', '2', '3', '4'];
const COLORS = [C.blue, C.yellow, C.peach, C.purple];
const NR = 24;
const adj = (u, v) => EDGES.some(([x, y]) => (x === u && y === v) || (x === v && y === u));
const DEG = Object.fromEntries(V.map((v) => [v, EDGES.filter((e) => e.includes(v)).length]));
// 着色顺序照例 4 点拨：先把 K₄ 的 1、2、3、4 涂成四种颜色，再看 7、6、5。这样得到的正是标准答案的排法。
const ORDER = ['1', '2', '3', '4', '7', '6', '5'];
const PAL = (c) => [500, 112 + c * 62];
const STEP = 0.8;

const PLAN = [];
{
  const color = {};
  let s = 0;
  ORDER.forEach((v) => {
    const tries = [];
    for (let c = 0; ; c += 1) {
      const hit = ORDER.find((u) => color[u] === c && adj(u, v));
      tries.push({ c, hit });
      if (!hit) break;
    }
    color[v] = tries[tries.length - 1].c;
    const dur = 0.7 + (tries.length - 1) * STEP + 0.55;
    PLAN.push({ v, tries, at: s, color: color[v], dur });
    s += dur;
  });
}
const USED = Math.max(...PLAN.map((q) => q.color)) + 1;
const SLOTS = Array.from({ length: USED }, (_, c) => PLAN.filter((q) => q.color === c).map((q) => q.v));
const NEW = PLAN.find((q) => q.color === USED - 1);
const SPLIT = 3;
const sumDur = (list) => list.reduce((s, q) => s + q.dur, 0);

const CAPTIONS = [
  { dur: 4.2, text: '七门课是顶点，有共同学生的两门课连一条边。' },
  { dur: 4.6, text: `课程 ${CLIQUE.join('、')} 两两冲突，是一个 K₄，所以至少要 ${CLIQUE.length} 个时段。` },
  { dur: 4.6, text: `排队顺序：先排 K₄ 里互相冲突的 ${CLIQUE.join('、')}，再排剩下的 ${ORDER.slice(4).join('、')}。` },
  { dur: 0.4 + sumDur(PLAN.slice(0, SPLIT)), text: '每门课拿编号最小、邻居没用过的时段。撞上邻居的颜色就换下一种。' },
  { dur: sumDur(PLAN.slice(SPLIT)) + 0.8, text: `课程 ${NEW.v} 的邻居已经占了时段 ${NEW.tries.slice(0, -1).map((q) => q.c + 1).join('、')}，只好开时段 ${USED}。之后的 ${ORDER.slice(4).join('、')} 都能用已有的时段。` },
  { dur: 6, text: `共 ${USED} 个时段：${SLOTS.map((s, c) => `时段 ${c + 1} 考 ${s.join('、')}`).join('；')}。下界 ${CLIQUE.length}、上界 ${USED}，最少 ${USED} 个时段。` },
];
const T = timeline(CAPTIONS).steps;
const COLOR_AT = T[3].start + 0.4;
const landAt = (q) => COLOR_AT + q.at + 0.7 + (q.tries.length - 1) * STEP;

function hoverOf(v) {
  const [x, y] = P[v];
  const d = Math.hypot(CENTER[0] - x, CENTER[1] - y);
  return [x + ((CENTER[0] - x) / d) * 60, y + ((CENTER[1] - y) / d) * 60];
}

function Chip({ t, q }) {
  const s = COLOR_AT + q.at;
  const fly = glide(t, s, 0.7);
  const land = glide(t, landAt(q), 0.45);
  if (fly <= 0 || land >= 1) return null;
  const [vx, vy] = P[q.v];
  const hover = hoverOf(q.v);
  const [px, py] = PAL(q.tries[0].c);
  let fill = COLORS[q.tries[0].c];
  q.tries.slice(1).forEach(({ c }, k) => {
    fill = blend(fill, COLORS[c], prog(t, s + 0.7 + k * STEP + 0.45, 0.3));
  });
  const x = mix(mix(px, hover[0], fly), vx, land);
  const y = mix(mix(py, hover[1], fly) - Math.sin(Math.PI * fly) * 40, vy, land);
  return <circle cx={x} cy={y} r={mix(17, NR, land)} style={{ fill, stroke: C.text, strokeWidth: 1.5 }} />;
}

function Scene() {
  const t = useTime();
  const clique = (k) => prog(t, T[1].start + 0.3 + k * 0.25, 0.3) * (1 - prog(t, T[2].start + 0.3, 0.8));
  const cliquePairs = CLIQUE.flatMap((u, i) => CLIQUE.slice(i + 1).map((v) => [u, v]));
  const flashOf = (u, v) => {
    let f = 0;
    PLAN.forEach((q) =>
      q.tries.forEach(({ hit }, n) => {
        if (!hit || !((q.v === u && hit === v) || (q.v === v && hit === u))) return;
        const s = COLOR_AT + q.at + 0.7 + n * STEP;
        f = Math.max(f, prog(t, s - 0.1, 0.15) * (1 - prog(t, s + 0.45, 0.3)));
      })
    );
    return f;
  };
  const bound = prog(t, T[1].start + 1.6, 0.5);
  const done = prog(t, T[5].start + 0.3, 0.6);

  return (
    <Stage width={620} height={390}>
      {EDGES.map(([u, v], n) => {
        const f = flashOf(u, v);
        const k = cliquePairs.findIndex(([x, y]) => (x === u && y === v) || (x === v && y === u));
        const g = k >= 0 ? clique(k) : 0;
        return (
          <Arrow key={u + v} x1={P[u][0]} y1={P[u][1]} x2={P[v][0]} y2={P[v][1]} r1={NR} r2={NR} head={false} p={prog(t, 0.6 + n * 0.12, 0.5)} color={blend(blend(C.text, C.alert, g * 0.8), C.alert, f)} width={2 + g * 2.5 + f * 3} />
        );
      })}
      {V.map((v, n) => {
        const q = PLAN.find((p) => p.v === v);
        const [x, y] = P[v];
        const d = Math.hypot(x - CENTER[0], y - CENTER[1]);
        const off = 40 + (Math.abs(x - CENTER[0]) / d) * 16; // 横向多让出半个字宽
        const badge = prog(t, T[2].start + 0.3 + ORDER.indexOf(v) * 0.3, 0.4);
        const inClique = CLIQUE.includes(v) ? prog(t, T[1].start + 0.2, 0.5) * (1 - prog(t, T[2].start + 0.3, 0.8)) : 0;
        return (
          <g key={v}>
            <Node x={x} y={y} r={NR} label={v} size={22} fill={blend(blend(C.surface, C.neutral, inClique), COLORS[q.color], prog(t, landAt(q) + 0.35, 0.2))} scale={pop(t, 0.1 + n * 0.08)} />
            <g style={{ opacity: badge, translate: `${x + ((x - CENTER[0]) / d) * off}px ${y + ((y - CENTER[1]) / d) * off}px`, scale: String(0.7 + 0.3 * badge) }}>
              <Txt x={0} y={0} size={22} color={C.inkBlue} weight={500}>{`度${DEG[v]}`}</Txt>
            </g>
          </g>
        );
      })}

      <Txt x={500} y={66} size={22} color={C.gray} opacity={prog(t, T[3].start, 0.5)}>
        时段
      </Txt>
      {COLORS.map((fill, c) => (
        <g key={c}>
          <g style={{ translate: `${PAL(c)[0]}px ${PAL(c)[1]}px`, scale: String(pop(t, T[3].start + c * 0.1)) }}>
            <circle r={20} style={{ fill, stroke: C.text, strokeWidth: 1.5 }} />
            <Txt x={0} y={1} size={22}>
              {c + 1}
            </Txt>
          </g>
          {PLAN.filter((q) => q.color === c).map((q, i) => {
            const p = prog(t, landAt(q) + 0.3, 0.4);
            return (
              <Txt key={q.v} x={534 + i * 30 + (1 - p) * 10} y={PAL(c)[1]} size={22} anchor="start" opacity={p}>
                {q.v}
              </Txt>
            );
          })}
        </g>
      ))}
      {PLAN.map((q) => (
        <Chip key={q.v} t={t} q={q} />
      ))}

      <Txt x={500} y={362 + (1 - bound) * 8} size={24} weight={500} color={C.alert} opacity={bound * (1 - done)}>
        {`χ ≥ ${CLIQUE.length}`}
      </Txt>
      <Txt x={500} y={362 + (1 - done) * 8} size={24} weight={500} color={C.alert} opacity={done}>
        {`χ = ${USED}`}
      </Txt>
    </Stage>
  );
}

export default { width: 620, height: 390, captions: CAPTIONS, Scene };
