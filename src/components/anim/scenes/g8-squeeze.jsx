// G8 例 8：轮图 W₅ 的上下界夹逼。右侧数轴上「下界」「上界」两个游标：三角形把下界推到 3；
// 轮辋交替着色到 R5 被迫用第 3 色，中心 X 被迫用第 4 色，下界推到 4；这套 4-着色把上界从 6 拉到 4，两者合拢。
import React from 'react';
import { Arrow, C, Node, Roll, Stage, Txt, blend, glide, mix, pop, prog, timeline, useTime } from '../kit.jsx';

const RAW = { X: [90, 90], R1: [90, 10], R2: [166, 65], R3: [137, 155], R4: [43, 155], R5: [14, 65] };
const V = Object.keys(RAW);
const P = Object.fromEntries(V.map((v) => [v, [40 + RAW[v][0] * 1.9, 50 + RAW[v][1] * 1.75]]));
const RIM = ['R1', 'R2', 'R3', 'R4', 'R5'];
const EDGES = [...RIM.map((v, k) => [v, RIM[(k + 1) % 5]]), ...RIM.map((v) => ['X', v])];
const TRI = ['X', 'R1', 'R2'];
const ORDER = [...RIM, 'X'];
const COLORS = [C.blue, C.yellow, C.peach, C.purple];
const NR = 27;
const STEP = 0.8;
const adj = (u, v) => EDGES.some(([x, y]) => (x === u && y === v) || (x === v && y === u));
const PAL = (c) => [446 + c * 48, 70];
const AXIS_Y = 250;
const ax = (n) => 400 + (n - 1) * 36;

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
    const dur = 0.6 + (tries.length - 1) * STEP + 0.5;
    PLAN.push({ v, tries, at: s, color: color[v], dur });
    s += dur;
  });
}
const USED = Math.max(...PLAN.map((q) => q.color)) + 1;
const RIM_PLAN = PLAN.filter((q) => q.v !== 'X');
const X_PLAN = PLAN.find((q) => q.v === 'X');
const R5 = PLAN.find((q) => q.v === 'R5');
const sumDur = (list) => list.reduce((s, q) => s + q.dur, 0);

const CAPTIONS = [
  { dur: 4.6, text: `${V.length} 个顶点每个一种颜色一定够，上界先放在 ${V.length}。图里有边，下界至少 2。` },
  { dur: 4, text: `${TRI.join('、')} 是三角形，三个顶点颜色互不相同：下界推到 3。` },
  { dur: 0.5 + sumDur(RIM_PLAN), text: `轮辋是 5 个顶点的奇圈。两种颜色交替涂，到 R5 时两边的 ${R5.tries.filter((q) => q.hit).map((q) => q.hit).join('、')} 已占了 1、2，只能用第 3 种。` },
  { dur: 0.5 + X_PLAN.dur + 1.6, text: '奇圈至少要 3 种；X 与轮辋上五个顶点都相邻，不能和其中任何一个同色，所以至少 4 种。' },
  { dur: 6, text: `刚才这套着色只用了 ${USED} 种，上界落到 ${USED}。两边夹住：χ = ${USED}。图里最大的团只是三角形，色数却是 4。` },
];
const T = timeline(CAPTIONS).steps;
const COLOR_AT = T[2].start + 0.4;
const landAt = (q) => COLOR_AT + q.at + (q.v === 'X' ? 0.5 : 0) + 0.6 + (q.tries.length - 1) * STEP;
const startOf = (q) => COLOR_AT + q.at + (q.v === 'X' ? 0.5 : 0);

function Chip({ t, q }) {
  const s = startOf(q);
  const fly = glide(t, s, 0.6);
  const land = glide(t, landAt(q), 0.4);
  if (fly <= 0 || land >= 1) return null;
  const [vx, vy] = P[q.v];
  const hover = q.v === 'X' ? [vx + 62, vy - 40] : [mix(vx, P.X[0], 0.42), mix(vy, P.X[1], 0.42)];
  const [px, py] = PAL(q.tries[0].c);
  let fill = COLORS[q.tries[0].c];
  q.tries.slice(1).forEach(({ c }, k) => {
    fill = blend(fill, COLORS[c], prog(t, s + 0.6 + k * STEP + 0.45, 0.3));
  });
  const x = mix(mix(px, hover[0], fly), vx, land);
  const y = mix(mix(py, hover[1], fly) - Math.sin(Math.PI * fly) * 36, vy, land);
  return <circle cx={x} cy={y} r={mix(16, NR, land)} style={{ fill, stroke: C.text, strokeWidth: 1.5 }} />;
}

function Marker({ value, up, label, on }) {
  const x = ax(value);
  const y = up ? AXIS_Y - 12 : AXIS_Y + 38;
  const dir = up ? -1 : 1;
  return (
    <g style={{ opacity: on }}>
      <polygon points={`${x},${y} ${x - 8},${y + dir * 14} ${x + 8},${y + dir * 14}`} style={{ fill: up ? C.inkYellow : C.inkBlue }} />
      <Txt x={x} y={y + dir * 32} size={22} color={up ? C.inkYellow : C.inkBlue} weight={500}>
        {label}
      </Txt>
    </g>
  );
}

function Scene() {
  const t = useTime();
  const flashOf = (u, v) => {
    let f = 0;
    PLAN.forEach((q) =>
      q.tries.forEach(({ hit }, n) => {
        if (!hit || !((q.v === u && hit === v) || (q.v === v && hit === u))) return;
        const s = startOf(q) + 0.6 + n * STEP;
        f = Math.max(f, prog(t, s - 0.1, 0.15) * (1 - prog(t, s + 0.45, 0.3)));
      })
    );
    return f;
  };
  const tri = prog(t, T[1].start + 0.3, 0.6) * (1 - prog(t, T[2].start + 0.2, 0.8));
  const lower = 2 + glide(t, T[1].start + 1.2, 0.9) + glide(t, landAt(X_PLAN) + 0.3, 0.9);
  const upper = V.length - (V.length - USED) * glide(t, T[4].start + 0.4, 1.4);
  const meet = prog(t, T[4].start + 1.9, 0.5);
  const axisOn = prog(t, 0.6, 0.6);

  return (
    <Stage width={620} height={390}>
      {EDGES.map(([u, v], n) => {
        const f = flashOf(u, v);
        const g = TRI.includes(u) && TRI.includes(v) ? tri : 0;
        return <Arrow key={u + v} x1={P[u][0]} y1={P[u][1]} x2={P[v][0]} y2={P[v][1]} r1={NR} r2={NR} head={false} p={prog(t, 0.1 + n * 0.1, 0.5)} color={blend(blend(C.text, C.alert, g), C.alert, f)} width={2 + g * 2.5 + f * 3} />;
      })}
      {V.map((v, n) => {
        const q = PLAN.find((p) => p.v === v);
        return <Node key={v} x={P[v][0]} y={P[v][1]} r={NR} label={v} size={22} fill={blend(C.surface, COLORS[q.color], prog(t, landAt(q) + 0.3, 0.2))} scale={pop(t, n * 0.08)} />;
      })}

      <Txt x={518} y={30} size={22} color={C.gray} opacity={prog(t, T[2].start, 0.5)}>
        颜色
      </Txt>
      {COLORS.map((fill, c) => (
        <g key={c} style={{ translate: `${PAL(c)[0]}px ${PAL(c)[1]}px`, scale: String(pop(t, T[2].start + c * 0.1)) }}>
          <circle r={18} style={{ fill, stroke: C.text, strokeWidth: 1.5 }} />
          <Txt x={0} y={1} size={22}>
            {c + 1}
          </Txt>
        </g>
      ))}
      {PLAN.map((q) => (
        <Chip key={q.v} t={t} q={q} />
      ))}

      {/* 数轴与两个游标 */}
      <g style={{ opacity: axisOn }}>
        <line x1={ax(1) - 12} y1={AXIS_Y} x2={ax(6) + 12} y2={AXIS_Y} style={{ stroke: C.gray, strokeWidth: 1.5 }} />
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <g key={n}>
            <line x1={ax(n)} y1={AXIS_Y - 5} x2={ax(n)} y2={AXIS_Y + 5} style={{ stroke: C.gray, strokeWidth: 1.5 }} />
          </g>
        ))}
      </g>
      <Marker value={lower} up={false} label="下界" on={prog(t, 0.9, 0.5)} />
      <Marker value={upper} up label="上界" on={prog(t, 1.2, 0.5)} />
      {[1, 2, 3, 4, 5, 6].map((n) => {
        const near = Math.max(0, 1 - Math.min(Math.abs(n - lower), Math.abs(n - upper)) * 2);
        return (
          <Txt key={n} x={ax(n)} y={AXIS_Y + 22} size={22} color={blend(C.gray, C.text, near)} opacity={axisOn}>
            {n}
          </Txt>
        );
      })}
      <g style={{ opacity: meet }}>
        <Txt x={ax(4) - 8} y={370} size={26} weight={500} color={C.alert} anchor="end">
          χ =
        </Txt>
        <Roll x={ax(4) + 2} y={370} anchor="start" from="?" to={String(USED)} p={meet} size={26} weight={500} color={C.alert} />
      </g>
    </Stage>
  );
}

export default { width: 620, height: 390, captions: CAPTIONS, Scene };
