// R5 开头的例子 R = {(1,2),(2,3),(3,4)}：自反闭包与对称闭包，图与矩阵同步运动。
// 自反：一道高亮沿对角线滑下，经过哪格哪格滚成 1，对应顶点同时长出自环；随后自环收回，回到 R。
// 对称：每条单向箭头弯开，旁边从箭头尖处长出反向箭头；矩阵的 1 沿对角线翻折（转置）落到对称位置，与原矩阵取或。
import React from 'react';
import { Arrow, Box, C, Loop, Node, Roll, Stage, Txt, blend, glide, lin, mix, pop, prog, timeline, useTime } from '../kit.jsx';

const V = [1, 2, 3, 4];
const R = [[1, 2], [2, 3], [3, 4]].map(([a, b]) => [V.indexOf(a), V.indexOf(b)]);
const has = (rel, i, j) => rel.some(([x, y]) => x === i && y === j);
const REFL = V.map((_, i) => [i, i]).filter(([i]) => !has(R, i, i));
const SYM = R.map(([i, j]) => [j, i]).filter(([i, j]) => !has(R, i, j));
const pairs = (list) => list.map(([i, j]) => `(${V[i]},${V[j]})`).join('、');

const CAPTIONS = [
  { dur: 3.8, text: 'R = {(1,2),(2,3),(3,4)}：三条单行道。每画一条箭头，矩阵对应的格子就写一个 1。' },
  { dur: 4.8, text: `自反闭包：高亮沿对角线滑下去，对角线全部置 1；图上每个点同时长出自环，补 ${pairs(REFL)}。` },
  { dur: 2.8, text: '自反闭包 r(R) 看完了。自环收回，回到 R，再做对称闭包。' },
  { dur: 4.2, text: `对称闭包：每条单向箭头旁边长出一条反向箭头，有去就有回，补 ${pairs(SYM)}。` },
  { dur: 5.4, text: '矩阵上：把 M_R 沿对角线翻折，得到转置 (M_R)ᵀ，叠回原矩阵逐位取或。' },
  { dur: 4.4, text: '对角线上的格子翻折时原地不动，所以对称闭包不改对角线。s(R) = R ∪ R⁻¹，原有的 1 一个不丢。' },
];
const T = timeline(CAPTIONS).steps;

// —— 版式 ——
const P = [[70, 96], [250, 96], [250, 276], [70, 276]];
const GC = [160, 186];
const NR = 26;
const CELL = 54;
const MX = 382;
const MY = 104;
const cellC = (i, j) => [MX + j * CELL + CELL / 2, MY + i * CELL + CELL / 2];

// —— 时间点 ——
const drawAt = R.map((_, n) => 0.5 + n * 0.55);
const SWEEP = T[1].start + 0.5;
const SWEEP_DUR = 2.4;
const diagAt = (k) => SWEEP + (SWEEP_DUR * k) / (V.length - 1);
const RETRACT = T[2].start + 0.3;
const symAt = SYM.map((_, n) => T[3].start + 0.4 + n * 0.5);
const FOLD = T[4].start + 0.6;
const FOLD_DUR = 2;
const LAND = FOLD + FOLD_DUR;

// 沿主对角线翻折：点到对角线的垂直分量乘 cos(πf)，f = 1 时正好落到对称位置
function fold([x, y], f) {
  const dx = x - MX;
  const dy = y - MY;
  const a = (dx + dy) / 2;
  const c = Math.cos(Math.PI * f);
  return [MX + a + (dx - a) * c, MY + a + (dy - a) * c];
}

// 分段滚动的标题：labels[k] 在 at[k-1] 时刻滚入
function staged(t, labels, at) {
  let k = 0;
  while (k < at.length && t >= at[k]) k += 1;
  if (k === 0) return { from: labels[0], to: labels[0], p: 1 };
  return { from: labels[k - 1], to: labels[k], p: prog(t, at[k - 1], 0.5) };
}

function Scene() {
  const t = useTime();
  const reflOn = (k) => prog(t, diagAt(k), 0.4) * (1 - prog(t, RETRACT + k * 0.12, 0.6));
  const bandOn = prog(t, SWEEP - 0.4, 0.4) * (1 - prog(t, SWEEP + SWEEP_DUR, 0.4));
  const band = lin(t, SWEEP, SWEEP_DUR) * (V.length - 1);
  const f = glide(t, FOLD, FOLD_DUR);
  const sheetOn = prog(t, FOLD - 0.4, 0.4) * (1 - prog(t, LAND, 0.6));
  const title = staged(t, ['R', 'r(R)', 'R', 's(R)'], [T[1].start + 0.2, T[2].start + 0.3, T[3].start + 0.2]);
  const diagRing = lin(t, T[5].start + 0.3, 1.2);

  // 每格的「是 1」程度
  const cellP = (i, j) => {
    if (has(R, i, j)) return prog(t, drawAt[R.findIndex(([x, y]) => x === i && y === j)] + 0.3, 0.4);
    if (i === j) return reflOn(i);
    const n = SYM.findIndex(([x, y]) => x === i && y === j);
    return n >= 0 ? prog(t, LAND - 0.1, 0.45) : 0;
  };
  const sheet = [[MX, MY], [MX + CELL * 4, MY], [MX + CELL * 4, MY + CELL * 4], [MX, MY + CELL * 4]].map((p) => fold(p, f));

  return (
    <Stage width={640} height={360}>
      <Roll x={160} y={30} from={title.from} to={title.to} p={title.p} size={26} weight={500} />
      <Txt x={MX + CELL * 2} y={42} size={24} color={C.gray}>矩阵</Txt>
      {V.map((v, j) => (
        <Txt key={`h${v}`} x={MX + j * CELL + CELL / 2} y={MY - 22} size={22} color={C.gray}>{v}</Txt>
      ))}
      {V.map((v, i) => (
        <Txt key={`r${v}`} x={MX - 22} y={MY + i * CELL + CELL / 2} size={22} color={C.gray}>{v}</Txt>
      ))}
      <Box x={MX} y={MY} w={CELL * 4} h={CELL * 4} r={14} fill={C.surface} stroke={C.border} />

      {/* 对角线高亮带 */}
      <Box x={MX + band * CELL + 4} y={MY + band * CELL + 4} w={CELL - 8} h={CELL - 8} r={10} fill={C.yellow} stroke="none" opacity={bandOn} />
      {/* 翻折中的转置纸面 */}
      <polygon points={sheet.map((p) => p.join(',')).join(' ')} style={{ fill: C.purple, opacity: 0.55 * sheetOn, stroke: C.border }} />

      {V.map((_, i) =>
        V.map((__, j) => {
          const [cx, cy] = cellC(i, j);
          const p = cellP(i, j);
          const isNew = !has(R, i, j);
          const bornAt = i === j ? diagAt(i) : LAND - 0.1;
          return (
            <g key={`${i}${j}`}>
              {isNew && <Box x={cx - CELL / 2 + 5} y={cy - CELL / 2 + 5} w={CELL - 10} h={CELL - 10} r={10} fill={C.peach} stroke="none" scale={p > 0 ? pop(t, bornAt) * p : 0} opacity={p > 0 ? 1 : 0} />}
              <Roll x={cx} y={cy + 1} from="0" to="1" p={p} size={26} weight={p > 0.5 ? 500 : 400} color={blend(C.gray, C.text, p)} opacity={0.5 + 0.5 * p} />
            </g>
          );
        })
      )}

      {/* 翻折中的 1：从 (i,j) 绕对角线翻到 (j,i) */}
      {R.map(([i, j]) => {
        const [x, y] = fold(cellC(i, j), f);
        const on = prog(t, FOLD - 0.3, 0.3) * (1 - prog(t, LAND - 0.05, 0.35));
        return (
          <Txt key={`g${i}${j}`} x={x} y={y + 1} size={26} weight={500} color={C.alert} opacity={on}>1</Txt>
        );
      })}

      {/* 结尾：对角线描一圈 */}
      <line x1={MX + 10} y1={MY + 10} x2={mix(MX + 10, MX + CELL * 4 - 10, diagRing)} y2={mix(MY + 10, MY + CELL * 4 - 10, diagRing)} style={{ stroke: C.inkBlue, strokeWidth: 3, strokeLinecap: 'round', opacity: diagRing > 0 ? 0.6 : 0 }} />

      {/* 图 */}
      {R.map(([i, j], n) => {
        const rev = SYM.findIndex(([x, y]) => x === j && y === i);
        const bend = rev >= 0 ? 16 * glide(t, symAt[rev] - 0.3, 0.6) : 0;
        return <Arrow key={`e${n}`} x1={P[i][0]} y1={P[i][1]} x2={P[j][0]} y2={P[j][1]} r1={NR} r2={NR} bend={bend} p={prog(t, drawAt[n], 0.6)} width={2} />;
      })}
      {SYM.map(([i, j], n) => (
        <Arrow key={`s${n}`} x1={P[i][0]} y1={P[i][1]} x2={P[j][0]} y2={P[j][1]} r1={NR} r2={NR} bend={16} p={lin(t, symAt[n], 0.7)} color={C.alert} width={2.4} />
      ))}
      {V.map((_, k) => {
        const ang = (Math.atan2(P[k][1] - GC[1], P[k][0] - GC[0]) * 180) / Math.PI;
        return <Loop key={`l${k}`} x={P[k][0]} y={P[k][1]} r={NR} angle={ang} p={reflOn(k)} color={C.alert} width={2.4} />;
      })}
      {V.map((v, n) => (
        <Node key={v} x={P[n][0]} y={P[n][1]} r={NR} size={24} label={v} scale={pop(t, 0.05 + n * 0.08)} />
      ))}
    </Stage>
  );
}

export default { width: 640, height: 360, captions: CAPTIONS, Scene };
