// R5 例 6：Warshall 算法。每一轮新增的 1 由下面的算法实时算出，图与矩阵同步运动：
// 开场每画一条边，矩阵里对应的 1 同时长出来；每一轮蓝列、黄行滑到中转点 k，
// 两个小点分别沿行、沿列走到交叉格，图上一个点沿 i → k → j 走过并拖出新的直达边。
import React from 'react';
import { Arrow, Box, C, Loop, Node, Roll, Stage, Txt, along, blend, glide, lin, pop, prog, useTime } from '../kit.jsx';

const V = ['a', 'b', 'c', 'd'];
const R = [['a', 'd'], ['b', 'a'], ['b', 'c'], ['c', 'a'], ['c', 'd'], ['d', 'c']].map(([x, y]) => [V.indexOf(x), V.indexOf(y)]);
const SUB = ['₀', '₁', '₂', '₃', '₄'];

const W0 = V.map((_, i) => V.map((__, j) => (R.some(([x, y]) => x === i && y === j) ? 1 : 0)));
const rounds = [];
{
  let W = W0.map((r) => [...r]);
  for (let k = 0; k < V.length; k += 1) {
    const col = V.map((_, i) => i).filter((i) => W[i][k]);
    const row = V.map((_, j) => j).filter((j) => W[k][j]);
    const cross = col.flatMap((i) => row.map((j) => [i, j]));
    rounds.push({ col, row, cross, added: cross.filter(([i, j]) => !W[i][j]) });
    W = W.map((r, i) => r.map((v, j) => (v || (W[i][k] && W[k][j]) ? 1 : 0)));
  }
}

// —— 时间轴（秒）——
const INTRO = 0.4 + R.length * 0.32 + 1.6;
const GLIDE_DUR = 0.9;
const TRAVEL = 0.75;
const stagger = (r) => Math.min(0.42, 2.6 / Math.max(1, r.cross.length));
const roundDur = (r) => Math.max(4.4, GLIDE_DUR + 0.2 + r.cross.length * stagger(r) + TRAVEL + 1.4);
const roundAt = [];
{
  let s = INTRO;
  rounds.forEach((r) => {
    roundAt.push(s);
    s += roundDur(r);
  });
  roundAt.push(s);
}
const OUTRO = 4.4;

const pairs = (list) => list.map(([i, j]) => `(${V[i]},${V[j]})`).join('、');
const CAPTIONS = [
  { dur: INTRO, text: '有向图里每画一条箭头 i → j，矩阵第 i 行第 j 列就写一个 1。这就是 W₀ = M_R。' },
  ...rounds.map((r, k) => ({
    dur: roundDur(r),
    text: !r.cross.length
      ? `第 ${k + 1} 轮经 ${V[k]} 中转：第 ${k + 1} ${r.col.length ? '行' : '列'}全是 0，没有路能借 ${V[k]} 中转，W${SUB[k + 1]} = W${SUB[k]}。`
      : `第 ${k + 1} 轮经 ${V[k]} 中转：蓝列是「谁能到 ${V[k]}」，黄行是「${V[k]} 能到谁」，交叉处置 1。${
          r.added.length ? `新增 ${pairs(r.added)}。` : '交叉处原来都是 1，没有变化。'
        }`,
  })),
  { dur: OUTRO, text: 'W₄ 就是传递闭包的矩阵。b 那一列全 0：没有任何箭头指向 b，谁也到不了 b。' },
];

// —— 版式 ——
const P = [[70, 92], [250, 92], [250, 272], [70, 272]];
const NR = 26;
const CELL = 54;
const MX = 382;
const MY = 104;
const cellC = (i, j) => [MX + j * CELL + CELL / 2, MY + i * CELL + CELL / 2];

// 每个交叉格的出发时刻；新增格在小点汇合时长出 1。
const crossAt = rounds.map((r, k) => r.cross.map((_, n) => roundAt[k] + GLIDE_DUR + 0.2 + n * stagger(r)));
const bornAt = new Map(); // "i,j" → 变成 1 的时刻
R.forEach(([i, j], n) => bornAt.set(`${i},${j}`, 0.4 + n * 0.32 + 0.3));
rounds.forEach((r, k) =>
  r.cross.forEach(([i, j], n) => {
    if (r.added.some(([x, y]) => x === i && y === j)) bornAt.set(`${i},${j}`, crossAt[k][n] + TRAVEL);
  })
);
const viaOf = new Map(); // 新增有序对 → [中转点, 出发时刻]
rounds.forEach((r, k) =>
  r.cross.forEach(([i, j], n) => {
    if (r.added.some(([x, y]) => x === i && y === j)) viaOf.set(`${i},${j}`, [k, crossAt[k][n]]);
  })
);
const finalHas = (i, j) => bornAt.has(`${i},${j}`);

// 连续的中转位置 kk（0..3 之间平滑滑动）与行列带的显隐
function pivotAt(t) {
  let kk = 0;
  for (let k = 1; k < V.length; k += 1) kk += glide(t, roundAt[k], GLIDE_DUR);
  return kk;
}
// 顶点在第 k 轮的身份色
function roleFill(k, n) {
  const r = rounds[k];
  if (n === k) return C.neutral;
  const inCol = r.col.includes(n);
  const inRow = r.row.includes(n);
  return inCol && inRow ? C.purple : inCol ? C.blue : inRow ? C.yellow : C.surface;
}

function GraphEdge({ i, j, t }) {
  const born = bornAt.get(`${i},${j}`);
  const via = viaOf.get(`${i},${j}`);
  const isNew = !!via;
  const p = isNew ? lin(t, via[1], TRAVEL) : prog(t, born - 0.3, 0.55);
  if (p <= 0) return null;
  const color = isNew ? C.alert : C.text;
  if (i === j) {
    const ang = (Math.atan2(P[i][1] - 182, P[i][0] - 160) * 180) / Math.PI;
    return <Loop x={P[i][0]} y={P[i][1]} r={NR} angle={ang} p={p} color={color} width={2.4} />;
  }
  return (
    <Arrow x1={P[i][0]} y1={P[i][1]} x2={P[j][0]} y2={P[j][1]} r1={NR} r2={NR} bend={finalHas(j, i) ? 16 : 0} p={p} color={color} width={isNew ? 2.6 : 1.8} />
  );
}

// 新边生成时，图上一个点沿 i → k → j 走一遍
function Runner({ i, j, k, start, t }) {
  const p = lin(t, start, TRAVEL);
  if (p <= 0 || p >= 1) return null;
  const [x, y] = p < 0.5 ? along(...P[i], ...P[k], p * 2) : along(...P[k], ...P[j], p * 2 - 1);
  return <circle cx={x} cy={y} r={7} style={{ fill: C.alert }} />;
}

function Cell({ i, j, t }) {
  const [cx, cy] = cellC(i, j);
  const born = bornAt.get(`${i},${j}`);
  const p = born === undefined ? 0 : prog(t, born, 0.35);
  const isAdded = viaOf.has(`${i},${j}`);
  return (
    <g>
      {isAdded && <Box x={cx - CELL / 2 + 4} y={cy - CELL / 2 + 4} w={CELL - 8} h={CELL - 8} r={10} fill={C.peach} stroke="none" scale={pop(t, born)} />}
      <Roll x={cx} y={cy + 1} from="0" to={p > 0 ? '1' : '0'} p={p} size={27} weight={p > 0.5 ? 500 : 400} color={blend(C.gray, C.text, p)} opacity={0.5 + 0.5 * p} />
    </g>
  );
}

// 交叉格上两个汇合的小点：蓝点从 (i,k) 横走，黄点从 (k,j) 竖走
function Tracers({ k, t }) {
  return rounds[k].cross.map(([i, j], n) => {
    const s = crossAt[k][n];
    const p = glide(t, s, TRAVEL);
    const fade = 1 - prog(t, s + TRAVEL, 0.3);
    if (p <= 0 || fade <= 0) return null;
    const [ax, ay] = cellC(i, k);
    const [bx, by] = cellC(k, j);
    const [tx, ty] = cellC(i, j);
    const ring = prog(t, s + TRAVEL - 0.05, 0.5);
    return (
      <g key={`${i}${j}`} style={{ opacity: fade }}>
        <circle cx={ax + (tx - ax) * p} cy={ay} r={6} style={{ fill: C.inkBlue }} />
        <circle cx={bx} cy={by + (ty - by) * p} r={6} style={{ fill: C.inkYellow }} />
        <circle cx={tx} cy={ty} r={14 + ring * 12} style={{ fill: 'none', stroke: C.alert, strokeWidth: 2, opacity: ring > 0 ? 1 - ring : 0 }} />
      </g>
    );
  });
}

function Scene() {
  const t = useTime();
  const kk = pivotAt(t);
  const k = Math.round(kk);
  const bandsOn = prog(t, roundAt[0] - 0.2, 0.6) * (1 - prog(t, roundAt[V.length] + 0.2, 0.6));
  // 行列带从画面外滑入：列带从左，行带从上
  const enter = glide(t, roundAt[0] - 0.2, 0.9);
  const colX = MX + kk * CELL + (1 - enter) * -90;
  const rowY = MY + kk * CELL + (1 - enter) * -90;
  const finished = rounds.filter((_, n) => t >= roundAt[n + 1] - 0.6).length;
  const titleP = finished > 0 ? prog(t, roundAt[finished] - 0.6, 0.4) : 0;
  const outline = lin(t, roundAt[V.length] + 0.6, 1.1);

  // 中转高亮圈在图上从上一个中转点滑到下一个
  const lo = Math.floor(kk);
  const hi = Math.min(V.length - 1, lo + 1);
  const f = kk - lo;
  const ringX = P[lo][0] + (P[hi][0] - P[lo][0]) * f;
  const ringY = P[lo][1] + (P[hi][1] - P[lo][1]) * f;
  // 顶点颜色在两轮之间渐变
  const fillOf = (n) => {
    if (bandsOn <= 0) return C.surface;
    const a = roleFill(lo, n);
    const b = roleFill(hi, n);
    return blend(C.surface, blend(a, b, f), bandsOn);
  };

  return (
    <Stage width={640} height={360}>
      <Txt x={MX + CELL * 2 + 6} y={42} anchor="end" size={26} weight={500}>
        W
      </Txt>
      <Roll x={MX + CELL * 2 + 6} y={42} anchor="start" from={SUB[Math.max(0, finished - 1)]} to={SUB[finished]} p={titleP} size={26} weight={500} />
      {V.map((v, j) => (
        <Txt key={`h${v}`} x={MX + j * CELL + CELL / 2} y={MY - 22} size={22} color={C.gray}>
          {v}
        </Txt>
      ))}
      {V.map((v, i) => (
        <Txt key={`r${v}`} x={MX - 22} y={MY + i * CELL + CELL / 2} size={22} color={C.gray}>
          {v}
        </Txt>
      ))}
      <Box x={MX} y={MY} w={CELL * 4} h={CELL * 4} r={14} fill={C.surface} stroke={C.border} />

      <g style={{ opacity: bandsOn }}>
        <clipPath id="w-clip">
          <rect x={MX} y={MY} width={CELL * 4} height={CELL * 4} rx={14} />
        </clipPath>
        <g clipPath="url(#w-clip)">
          <Box x={colX + 3} y={MY + 3} w={CELL - 6} h={CELL * 4 - 6} r={12} fill={C.blue} stroke="none" opacity={0.9} />
          <Box x={MX + 3} y={rowY + 3} w={CELL * 4 - 6} h={CELL - 6} r={12} fill={C.yellow} stroke="none" opacity={0.75} />
        </g>
      </g>

      {V.map((_, i) => V.map((__, j) => <Cell key={`${i}${j}`} i={i} j={j} t={t} />))}
      {rounds.map((_, n) => (
        <Tracers key={n} k={n} t={t} />
      ))}

      {/* 结尾：b 列的虚线框沿边描出来 */}
      <rect
        x={MX + CELL + 3}
        y={MY + 3}
        width={CELL - 6}
        height={CELL * 4 - 6}
        rx={12}
        pathLength={1}
        style={{ fill: 'none', stroke: C.alert, strokeWidth: 2.2, strokeDasharray: `${outline} 1`, opacity: outline > 0 ? 1 : 0 }}
      />

      {V.map((_, i) => V.map((__, j) => (finalHas(i, j) ? <GraphEdge key={`e${i}${j}`} i={i} j={j} t={t} /> : null)))}
      {[...viaOf.entries()].map(([key, [kv, start]]) => {
        const [i, j] = key.split(',').map(Number);
        return <Runner key={`run${key}`} i={i} j={j} k={kv} start={start} t={t} />;
      })}

      <circle cx={ringX} cy={ringY} r={NR + 8} style={{ fill: 'none', stroke: C.text, strokeWidth: 2.4, opacity: bandsOn }} />
      {V.map((v, n) => (
        <Node key={v} x={P[n][0]} y={P[n][1]} r={NR} size={24} label={v} fill={fillOf(n)} />
      ))}
      <Txt x={160} y={340} size={22} color={C.gray} opacity={bandsOn}>
        {`经 ${V[k]} 中转：蓝 → ${V[k]} → 黄`}
      </Txt>
    </Stage>
  );
}

export default { width: 640, height: 360, captions: CAPTIONS, Scene };
