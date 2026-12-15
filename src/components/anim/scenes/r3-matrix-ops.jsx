// R3 第 1 节的例子 R = {(1,2),(2,3),(3,1),(3,3)}：
// 每个有序对亮起时，图上画出箭头、矩阵对应格滚出 1。求逆时箭头原地掉头，矩阵沿对角线翻折（转置）；
// 翻回来后求补：一条扫描带逐行扫过，每格 0 与 1 滚动互换，原有箭头褪去、缺的箭头长出来。
import React from 'react';
import { Arrow, Box, C, Loop, Node, Roll, Stage, Txt, blend, glide, lin, pop, prog, timeline, useTime } from '../kit.jsx';

const N = 3;
const R = [[1, 2], [2, 3], [3, 1], [3, 3]].map(([a, b]) => [a - 1, b - 1]);
const M = Array.from({ length: N }, (_, i) => Array.from({ length: N }, (__, j) => (R.some(([a, b]) => a === i && b === j) ? 1 : 0)));
const COMP = [];
M.forEach((row, i) => row.forEach((v, j) => !v && COMP.push([i, j])));
const fmt = (ps) => ps.map(([a, b]) => `(${a + 1},${b + 1})`);

const P = [[80, 120], [250, 120], [165, 250]];
const NR = 24;
const LOOP_ANG = [-135, -45, 90];
const MX = 400;
const MY = 110;
const CELL = 56;
const cellC = (i, j) => [MX + j * CELL + CELL / 2, MY + i * CELL + CELL / 2];

const BUILD = 0.5;
const STEP = 0.75;
const builtAt = R.map((_, k) => BUILD + k * STEP);
const CAPTIONS = [
  { dur: BUILD + R.length * STEP + 1.6, text: `有序对 (a, b) 在图上是箭头 a → b，在矩阵里是第 a 行第 b 列的 1。${R.length} 个有序对，${R.length} 条箭头，${R.length} 个 1。` },
  { dur: 4.8, text: '求逆 R⁻¹：每个有序对左右互换。图上箭头原地掉头，矩阵沿对角线翻折，第 i 行变成第 i 列。' },
  { dur: 2.4, text: '翻回来，回到 R。' },
  { dur: 5.6, text: `求补：0 与 1 全部互换，对角线也换。原来的箭头消失，缺的 ${COMP.length} 条长出来。` },
];
const T = timeline(CAPTIONS).steps;
const FOLD = T[1].start + 0.6;
const UNFOLD = T[2].start + 0.1;
const FOLD_DUR = 1.4;
const SWEEP = T[3].start + 0.4;
const ROW_DUR = 0.9;
const flipCell = (i, j) => SWEEP + i * ROW_DUR + j * 0.18 + 0.15;

// 沿二次曲线的箭头，箭头尖可以沿曲线滑到另一端并转过 180°（f = 1 时指向起点）。
function FlipArrow({ a, b, bend, f, p, color = C.text, width = 2, opacity = 1 }) {
  if (p <= 0) return null;
  const [x1, y1] = P[a];
  const [x2, y2] = P[b];
  const len = Math.hypot(x2 - x1, y2 - y1);
  const cx = (x1 + x2) / 2 + (-(y2 - y1) / len) * bend;
  const cy = (y1 + y2) / 2 + ((x2 - x1) / len) * bend;
  const u1 = Math.hypot(cx - x1, cy - y1);
  const u2 = Math.hypot(x2 - cx, y2 - cy);
  const s = [x1 + ((cx - x1) / u1) * NR, y1 + ((cy - y1) / u1) * NR];
  const e = [x2 - ((x2 - cx) / u2) * NR, y2 - ((y2 - cy) / u2) * NR];
  const at = (q) => [(1 - q) ** 2 * s[0] + 2 * q * (1 - q) * cx + q * q * e[0], (1 - q) ** 2 * s[1] + 2 * q * (1 - q) * cy + q * q * e[1]];
  const tan = (q) => [2 * (1 - q) * (cx - s[0]) + 2 * q * (e[0] - cx), 2 * (1 - q) * (cy - s[1]) + 2 * q * (e[1] - cy)];
  const q = (1 - f) * p;
  const tip = at(q);
  const d = tan(q);
  const ang = Math.atan2(d[1], d[0]) + Math.PI * f;
  const ux = Math.cos(ang);
  const uy = Math.sin(ang);
  const L = 12;
  const W = 6;
  return (
    <g style={{ opacity }}>
      <path d={`M${s[0]} ${s[1]} Q${cx} ${cy} ${e[0]} ${e[1]}`} pathLength={1} style={{ fill: 'none', stroke: color, strokeWidth: width, strokeLinecap: 'round', strokeDasharray: `${p} 1` }} />
      <polygon points={`${tip[0]},${tip[1]} ${tip[0] - ux * L - uy * W},${tip[1] - uy * L + ux * W} ${tip[0] - ux * L + uy * W},${tip[1] - uy * L - ux * W}`} style={{ fill: color, opacity: prog(p, 0.85, 0.15) }} />
    </g>
  );
}

function Scene() {
  const t = useTime();
  const f = glide(t, FOLD, FOLD_DUR) - glide(t, UNFOLD, FOLD_DUR);
  const comp = prog(t, T[3].start + 0.2, 0.5);
  const fade = (i, j) => prog(t, flipCell(i, j), 0.5);
  const band = SWEEP <= t ? Math.min(N - 1, (t - SWEEP) / ROW_DUR) : 0;
  const bandOn = prog(t, SWEEP - 0.2, 0.3) * (1 - prog(t, SWEEP + N * ROW_DUR, 0.4));

  // 标题：R → R⁻¹ → R → R 的补
  const titles = [[-1, 'R'], [FOLD + 0.7, 'R⁻¹'], [UNFOLD + 0.7, 'R'], [T[3].start + 0.3, 'R 的补']];
  let ti = 0;
  while (ti + 1 < titles.length && t >= titles[ti + 1][0]) ti += 1;
  const tp = ti === 0 ? 1 : prog(t, titles[ti][0], 0.4);

  // 有序对列表：逆时每对内部滚动互换
  const listR = fmt(R);
  const listInv = R.map(([a, b]) => `(${b + 1},${a + 1})`);
  const swapP = glide(t, FOLD + 0.3, 0.8) - glide(t, UNFOLD + 0.3, 0.8);

  return (
    <Stage width={620} height={360}>
      {/* 有序对列表 */}
      <g style={{ opacity: 1 - comp }}>
        {listR.map((s, k) => {
          const x = 60 + k * 72;
          const lit = prog(t, builtAt[k], 0.3);
          return (
            <g key={k}>
              <Box x={x - 32} y={12} w={64} h={36} r={18} fill={blend(C.surface, C.blue, lit)} stroke="none" scale={pop(t, builtAt[k] - 0.1)} />
              <Roll x={x} y={31} from={swapP > 0.5 ? s : listInv[k]} to={swapP > 0.5 ? listInv[k] : s} p={swapP > 0.5 ? (swapP - 0.5) * 2 : 1 - swapP * 2} size={22} opacity={prog(t, builtAt[k] - 0.2, 0.3)} />
            </g>
          );
        })}
      </g>
      <g style={{ opacity: comp }}>
        {fmt(COMP).map((s, k) => {
          const x = 46 + k * 66;
          const lit = prog(t, flipCell(...COMP[k]), 0.4);
          return (
            <g key={k} style={{ opacity: lit }}>
              <Box x={x - 30} y={12} w={60} h={36} r={18} fill={C.peach} stroke="none" />
              <Txt x={x} y={31 + (1 - lit) * 8} size={22}>
                {s}
              </Txt>
            </g>
          );
        })}
      </g>

      {/* 图：R 的箭头（逆时掉头，补时褪去） */}
      {R.map(([a, b], k) => {
        const p = glide(t, builtAt[k], 0.6);
        const op = 1 - fade(a, b) * 0.85;
        if (a === b) return <g key={k} style={{ opacity: op }}><Loop x={P[a][0]} y={P[a][1]} r={NR} angle={LOOP_ANG[a]} p={p} width={2} /></g>;
        return <FlipArrow key={k} a={a} b={b} bend={14} f={f} p={p} opacity={op} />;
      })}
      {/* 补集里新长出的箭头 */}
      {COMP.map(([a, b], k) => {
        const p = glide(t, flipCell(a, b), 0.6);
        if (a === b) return <Loop key={`c${k}`} x={P[a][0]} y={P[a][1]} r={NR} angle={LOOP_ANG[a]} p={p} color={C.alert} width={2.4} />;
        return <Arrow key={`c${k}`} x1={P[a][0]} y1={P[a][1]} x2={P[b][0]} y2={P[b][1]} r1={NR} r2={NR} bend={14} p={p} color={C.alert} width={2.4} />;
      })}
      {P.map(([x, y], n) => (
        <Node key={n} x={x} y={y} r={NR} label={n + 1} size={24} scale={pop(t, 0.05 + n * 0.08)} />
      ))}

      {/* 矩阵 */}
      <Roll x={MX + CELL * 1.5} y={MY - 54} from={ti === 0 ? titles[0][1] : titles[ti - 1][1]} to={titles[ti][1]} p={tp} size={24} weight={500} />
      {[0, 1, 2].map((k) => (
        <g key={k}>
          <Txt x={MX + k * CELL + CELL / 2} y={MY - 20} size={22} color={C.gray}>
            {k + 1}
          </Txt>
          <Txt x={MX - 20} y={MY + k * CELL + CELL / 2} size={22} color={C.gray}>
            {k + 1}
          </Txt>
        </g>
      ))}
      <Box x={MX} y={MY} w={CELL * N} h={CELL * N} r={12} />
      <rect x={MX + 3} y={MY + band * CELL + 3} width={CELL * N - 6} height={CELL - 6} rx={10} style={{ fill: C.yellow, opacity: bandOn * 0.8 }} />
      <line x1={MX + 6} y1={MY + 6} x2={MX + CELL * N - 6} y2={MY + CELL * N - 6} style={{ stroke: C.inkBlue, strokeWidth: 2, strokeDasharray: '6 6', opacity: Math.sin(Math.PI * Math.min(1, Math.max(0, f))) * 0.9 + 0.0001 }} />
      {M.map((row, i) =>
        row.map((v, j) => {
          // 沿对角线翻折：到对角线的垂直分量按 cos 收缩再反向
          const [x0, y0] = cellC(i, j);
          const [x1, y1] = cellC(j, i);
          const mx = (x0 + x1) / 2;
          const my = (y0 + y1) / 2;
          const k = Math.cos(Math.PI * f);
          const x = mx + (x0 - mx) * k;
          const y = my + (y0 - my) * k;
          const s = i === j ? 1 : Math.max(0.2, Math.abs(k));
          const born = v ? prog(t, builtAt[R.findIndex(([a, b]) => a === i && b === j)] + 0.3, 0.4) : 1;
          const fp = fade(i, j);
          const from = v ? (born < 1 ? '0' : '1') : '0';
          const to = v ? (fp > 0 ? '0' : '1') : fp > 0 ? '1' : '0';
          const rp = v && born < 1 ? born : fp > 0 ? fp : 1;
          const one = to === '1' ? rp : from === '1' ? 1 - rp : 0;
          const lit = v ? born * (1 - fp) : fp;
          return (
            <g key={`${i}${j}`} style={{ translate: `${x}px ${y}px`, scale: `${s}` }}>
              <Box x={-CELL / 2 + 5} y={-CELL / 2 + 5} w={CELL - 10} h={CELL - 10} r={10} fill={v ? C.blue : C.peach} stroke="none" opacity={lit} />
              <Roll x={0} y={1} from={from} to={to} p={rp} size={26} weight={one > 0.5 ? 500 : 400} color={blend(C.gray, C.text, one)} />
            </g>
          );
        })
      )}
    </Stage>
  );
}

export default { width: 620, height: 360, captions: CAPTIONS, Scene };
