// R8：({1,2,3,4,6,8,12}, |) 从整除有向图变成 Hasse 图，按卡片上的四步连续变形：
// 顶点从一圈按层级浮到上下排好（箭头全部朝上）→ 自环收缩消失 → 光点沿 1 → 2 → 4 走过，1 → 4 淡出，
// 其余能由传递推出的边依次淡出 → 箭头头部淡去，只剩覆盖关系的线。全部有序对与覆盖关系由代码算出。
import React from 'react';
import { C, Loop, Node, Stage, Txt, along, blend, glide, lin, mix, pop, prog, timeline, useTime } from '../kit.jsx';

const S = [1, 2, 3, 4, 6, 8, 12];
const divides = (a, b) => b % a === 0;
const PAIRS = S.flatMap((a) => S.filter((b) => b !== a && divides(a, b)).map((b) => [a, b]));
const isCover = ([a, b]) => !S.some((z) => z !== a && z !== b && divides(a, z) && divides(z, b));
const COVERS = PAIRS.filter(isCover);
const TRANS = PAIRS.filter((p) => !isCover(p));
const witness = ([a, b]) => S.find((z) => z !== a && z !== b && divides(a, z) && divides(z, b) && isCover([a, z]) && isCover([z, b]));
const EX = TRANS.find((p) => witness(p) !== undefined);
const EXZ = witness(EX);
const level = (n) => {
  let k = 0;
  for (let d = 2, m = n; m > 1; ) {
    if (m % d === 0) {
      m /= d;
      k += 1;
    } else d += 1;
  }
  return k;
};

const CAPTIONS = [
  { dur: 5, text: `整除关系的有向图：a 整除 b 就画 a → b。7 个点之间 ${PAIRS.length} 条箭头，外加每个点上的自环。` },
  { dur: 4.6, text: '第一步：让箭头都朝上。顶点按层级浮上去排好：1 在最下，往上依次是 2、3，再是 4、6，最上是 8、12。' },
  { dur: 3.2, text: '第二步：自环收缩消失。每个点都整除自己，不用画。' },
  { dur: 5.8, text: `第三步：能由传递推出的边淡出。${EX[0]} → ${EX[1]} 不要，因为 ${EX[0]} → ${EXZ} → ${EX[1]} 已经能走到。一共去掉 ${TRANS.length} 条。` },
  { dur: 4.8, text: `第四步：去掉箭头，上下位置已经说明方向。剩下 ${COVERS.length} 条线都是覆盖关系，这就是 Hasse 图。` },
];
const T = timeline(CAPTIONS).steps;

// 起点：一圈；终点：卡片里的 Hasse 图坐标
const RING = [1, 8, 3, 6, 12, 4, 2];
const START = Object.fromEntries(RING.map((v, k) => {
  const a = -Math.PI / 2 + (2 * Math.PI * k) / RING.length;
  return [v, [320 + 132 * Math.cos(a), 182 + 132 * Math.sin(a)]];
}));
const GRID = { 8: [0, 0], 12: [120, 0], 4: [0, 70], 6: [120, 70], 2: [0, 140], 3: [120, 140], 1: [60, 210] };
const END = Object.fromEntries(S.map((v) => [v, [240 + GRID[v][0] * 1.3, 46 + GRID[v][1] * 1.3]]));
// 终点版式里传递边绕开中间的顶点（只是排版）
const BEND = { '1,4': 14, '1,6': -14, '1,8': -50, '1,12': 50, '2,8': -40, '2,12': 0, '3,12': 40 };
const NR = 22;

const DRAW = 0.5;
const DRAW_GAP = 0.15;
const LOOPS = DRAW + PAIRS.length * DRAW_GAP + 0.3;
const RISE = T[1].start + 0.3;
const RISE_DUR = 1.6;
const SHRINK = T[2].start + 0.3;
const RUN = T[3].start + 0.5;
const LEG = 0.7;
const FADE_EX = RUN + LEG * 2;
const fadeAt = (p) => (p === EX ? FADE_EX : FADE_EX + 0.9 + TRANS.filter((q) => q !== EX).indexOf(p) * 0.3);
const HEADS = T[4].start + 0.3;

function Edge({ x1, y1, x2, y2, bend, p, color, width, headOp, opacity }) {
  if (p <= 0 || opacity <= 0) return null;
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  const cx = (x1 + x2) / 2 + (-(y2 - y1) / len) * bend;
  const cy = (y1 + y2) / 2 + ((x2 - x1) / len) * bend;
  const u = (dx, dy) => {
    const l = Math.hypot(dx, dy) || 1;
    return [dx / l, dy / l];
  };
  const s = u(cx - x1, cy - y1);
  const e = u(x2 - cx, y2 - cy);
  const ax = x1 + s[0] * NR;
  const ay = y1 + s[1] * NR;
  const bx = x2 - e[0] * NR;
  const by = y2 - e[1] * NR;
  const L = 11;
  const W = 5.5;
  const ho = headOp * prog(p, 0.85, 0.15);
  return (
    <g style={{ opacity }}>
      <path d={`M${ax} ${ay} Q${cx} ${cy} ${bx} ${by}`} pathLength={1} style={{ fill: 'none', stroke: color, strokeWidth: width, strokeLinecap: 'round', strokeDasharray: `${p} 1` }} />
      {ho > 0 && (
        <polygon
          points={`${bx},${by} ${bx - e[0] * L + e[1] * W},${by - e[1] * L - e[0] * W} ${bx - e[0] * L - e[1] * W},${by - e[1] * L + e[0] * W}`}
          style={{ fill: color, opacity: ho }}
        />
      )}
    </g>
  );
}

function Scene() {
  const t = useTime();
  const rise = (v) => glide(t, RISE + level(v) * 0.22, RISE_DUR);
  const pos = (v) => [mix(START[v][0], END[v][0], rise(v)), mix(START[v][1], END[v][1], rise(v))];
  const center = [mix(320, 318, rise(1)), mix(182, 180, rise(1))];
  const headOp = 1 - prog(t, HEADS, 1);
  const run = lin(t, RUN, LEG * 2);
  const [ra, rb] = run < 0.5 ? [EX[0], EXZ] : [EXZ, EX[1]];
  const [rx, ry] = along(...pos(ra), ...pos(rb), run < 0.5 ? run * 2 : run * 2 - 1);
  const steps = ['箭头朝上', '去掉自环', '去传递边', '去掉箭头'];
  const stepAt = [RISE, SHRINK, RUN, HEADS];

  return (
    <Stage width={640} height={360}>
      {PAIRS.map((pr, n) => {
        const [a, b] = pr;
        const cover = isCover(pr);
        const bendP = glide(t, RISE + 0.3, RISE_DUR);
        const fade = cover ? 0 : prog(t, fadeAt(pr), 0.7);
        const flash = pr === EX ? prog(t, RUN + LEG, 0.5) : 0;
        const settle = prog(t, HEADS, 1);
        const color = cover ? blend(C.gray, C.text, settle) : blend(C.gray, C.alert, flash);
        return (
          <Edge
            key={`${a}-${b}`}
            x1={pos(a)[0]}
            y1={pos(a)[1]}
            x2={pos(b)[0]}
            y2={pos(b)[1]}
            bend={cover ? 0 : BEND[`${a},${b}`] * bendP}
            p={prog(t, DRAW + n * DRAW_GAP, 0.6)}
            color={color}
            width={cover ? mix(1.8, 2.6, settle) : 1.8 + flash}
            headOp={headOp}
            opacity={1 - fade}
          />
        );
      })}
      {S.map((v, k) => {
        const [x, y] = pos(v);
        const ang = (Math.atan2(y - center[1], x - center[0]) * 180) / Math.PI;
        const p = prog(t, LOOPS + k * 0.08, 0.6) * (1 - prog(t, SHRINK + k * 0.12, 0.7));
        return <Loop key={`l${v}`} x={x} y={y} r={NR} angle={ang} p={p} color={C.gray} width={1.8} />;
      })}
      <circle cx={rx} cy={ry} r={7} style={{ fill: C.alert, opacity: run > 0 && run < 1 ? 1 : 0 }} />
      {S.map((v, k) => {
        const [x, y] = pos(v);
        return <Node key={v} x={x} y={y} r={NR} label={v} size={22} scale={pop(t, 0.05 + k * 0.06)} />;
      })}

      {steps.map((s, k) => {
        const on = prog(t, stepAt[k] - 0.2, 0.5);
        return (
          <g key={s} style={{ opacity: on, translate: `${(1 - on) * 12}px 0px` }}>
            <circle cx={504} cy={110 + k * 44} r={15} style={{ fill: C.peach }} />
            <Txt x={504} y={111 + k * 44} size={22} weight={500}>{k + 1}</Txt>
            <Txt x={528} y={110 + k * 44} anchor="start" size={22}>{s}</Txt>
          </g>
        );
      })}
    </Stage>
  );
}

export default { width: 640, height: 360, captions: CAPTIONS, Scene };
