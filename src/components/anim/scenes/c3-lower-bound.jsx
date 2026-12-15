// C3 例 2(b)：x₁ + x₂ + x₃ = 11，x₁ ≥ 1、x₂ ≥ 2、x₃ ≥ 3。
// 11 个 ★ 先按下界飞进三个格子（先发掉、变灰），剩下 5 个滑到下面和 2 根隔板排成一排，C(7, 2)；
// 最后把这一排的 y 加回先发的份数，读出一组 x。
import React from 'react';
import { Box, C, Roll, Stage, Txt, blend, glide, mix, pop, prog, timeline, useTime } from '../kit.jsx';

const TOTAL = 11;
const LOW = [1, 2, 3];
const PRE = LOW.reduce((s, v) => s + v, 0);
const FREE = TOTAL - PRE;
const N = LOW.length;
// 枚举所有满足下界的解，核对隔板法的结果
let SOLUTIONS = 0;
for (let a = LOW[0]; a <= TOTAL; a += 1) for (let b = LOW[1]; a + b <= TOTAL; b += 1) if (TOTAL - a - b >= LOW[2]) SOLUTIONS += 1;
const EXAMPLE = [2, 1, 2]; // 演示的一种 y
const X = EXAMPLE.map((y, i) => y + LOW[i]);
const SUB = ['₁', '₂', '₃'];

const CAPTIONS = [
  { dur: 4.4, text: `x₁ + x₂ + x₃ = ${TOTAL}：${TOTAL} 份分给三个变量，要求 x₁ ≥ ${LOW[0]}、x₂ ≥ ${LOW[1]}、x₃ ≥ ${LOW[2]}。` },
  { dur: 4.6, text: `下界就是先发掉：x₁ 先拿 ${LOW[0]} 份，x₂ 先拿 ${LOW[1]} 份，x₃ 先拿 ${LOW[2]} 份。这 ${PRE} 份没有选择余地。` },
  { dur: 4.8, text: `剩下 ${TOTAL} − ${PRE} = ${FREE} 份自由分。令 yᵢ 是第 i 个变量再多拿的份数：y₁ + y₂ + y₃ = ${FREE}，yᵢ ≥ 0。` },
  { dur: 4.4, text: `${FREE} 个 ★ 加 ${N - 1} 根隔板共 ${FREE + N - 1} 个位置，挑 ${N - 1} 个放隔板：C(${FREE + N - 1}, ${N - 1}) = ${SOLUTIONS}。` },
  { dur: 5.0, text: `比如 ★★|★|★★ 是 y = (${EXAMPLE.join(', ')})，加回先发的 (${LOW.join(', ')})，得到 x = (${X.join(', ')})，和正好是 ${TOTAL}。` },
];
const T = timeline(CAPTIONS).steps;

function Star({ x, y, s = 1, fill = C.yellow, stroke = C.inkYellow }) {
  const pts = Array.from({ length: 10 }, (_, k) => {
    const r = k % 2 ? 8 : 19;
    const a = (Math.PI / 5) * k - Math.PI / 2;
    return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`;
  }).join(' ');
  return (
    <g style={{ translate: `${x}px ${y}px`, scale: String(s) }}>
      <polygon points={pts} style={{ fill, stroke, strokeWidth: 1.6, strokeLinejoin: 'round' }} />
    </g>
  );
}

const topX = (i) => 60 + i * 48;
const TOP_Y = 46;
const BOX_C = [120, 300, 480];
const BOX_Y = 150;
const inBox = (b, k) => [BOX_C[b] + (k - (LOW[b] - 1) / 2) * 40, BOX_Y];
// 先发的星：第 b 个格子的第 k 个
const PREPAID = LOW.flatMap((n, b) => Array.from({ length: n }, (_, k) => [b, k]));
// 下面一排 7 个位置：★★|★|★★
const ROW = [];
EXAMPLE.forEach((y, b) => {
  for (let k = 0; k < y; k += 1) ROW.push('s');
  if (b < N - 1) ROW.push('|');
});
const rowX = (i) => 300 + (i - (ROW.length - 1) / 2) * 60;
const ROW_Y = 262;
const starSlots = ROW.map((c, i) => (c === 's' ? i : -1)).filter((i) => i >= 0);
const barSlots = ROW.map((c, i) => (c === '|' ? i : -1)).filter((i) => i >= 0);

function Scene() {
  const t = useTime();
  const boxOn = prog(t, 1.2, 0.6);
  const sendAt = (n) => T[1].start + 0.3 + n * 0.32;
  const grey = prog(t, T[1].start + 2.6, 0.7);
  const slide = (n) => glide(t, T[2].start + 0.4 + n * 0.1, 1.1);
  const slotsOn = prog(t, T[3].start + 0.1, 0.5);
  const barIn = glide(t, T[3].start + 0.5, 0.9);
  const readY = prog(t, T[4].start + 0.2, 0.5);
  const addBack = prog(t, T[4].start + 1.8, 0.6);

  return (
    <Stage width={600} height={360}>
      {/* 三个变量的格子 */}
      {BOX_C.map((cx, b) => (
        <g key={b} style={{ opacity: boxOn }}>
          <Box x={cx - 76} y={BOX_Y - 30} w={152} h={60} r={12} fill={C.surface} stroke={C.border} />
          <Txt x={cx} y={BOX_Y + 50} size={22} color={C.gray}>{`x${SUB[b]} ≥ ${LOW[b]}`}</Txt>
        </g>
      ))}

      {/* 下面一排的位置 */}
      {ROW.map((_, i) => (
        <Box key={i} x={rowX(i) - 26} y={ROW_Y - 32} w={52} h={64} r={10} fill="none" stroke={C.border} dashed opacity={slotsOn} />
      ))}
      {barSlots.map((slot, k) => (
        <rect key={k} x={rowX(slot) - 3.5} y={mix(ROW_Y - 90, ROW_Y - 26, barIn)} width={7} height={52} rx={3.5} style={{ fill: C.text, opacity: barIn }} />
      ))}

      {/* 11 个 ★：前 6 个按下界发进格子，后 5 个滑到下面一排 */}
      {Array.from({ length: TOTAL }, (_, n) => {
        const [x0, y0] = [topX(n), TOP_Y];
        const born = pop(t, 0.2 + n * 0.07);
        if (n < PRE) {
          const [b, k] = PREPAID[n];
          const [x1, y1] = inBox(b, k);
          const p = glide(t, sendAt(n), 0.8);
          return (
            <Star key={n} x={mix(x0, x1, p)} y={mix(y0, y1, p) - Math.sin(Math.PI * p) * 22} s={born} fill={blend(C.yellow, C.neutral, grey)} stroke={blend(C.inkYellow, C.gray, grey)} />
          );
        }
        const m = n - PRE;
        const p = slide(m);
        const [x1, y1] = [rowX(starSlots[m]), ROW_Y];
        return <Star key={n} x={mix(x0, x1, p)} y={mix(y0, y1, p)} s={born} />;
      })}

      <Txt x={300} y={TOP_Y} size={22} color={C.gray} opacity={prog(t, T[2].start + 1.4, 0.5) * (1 - slotsOn)}>
        {`y₁ + y₂ + y₃ = ${FREE}`}
      </Txt>
      <Roll
        x={300}
        y={TOP_Y}
        from={`C(${FREE + N - 1}, ${N - 1}) = ${SOLUTIONS}`}
        to={readY > 0 ? `y = (${EXAMPLE.join(', ')})` : `C(${FREE + N - 1}, ${N - 1}) = ${SOLUTIONS}`}
        p={readY}
        size={26}
        weight={500}
        color={C.alert}
        opacity={prog(t, T[3].start + 1.4, 0.5) * (1 - addBack)}
      />
      {/* 加回先发的：格子里显示 x 的值 */}
      {X.map((x, b) => (
        <Txt key={b} x={BOX_C[b] + 54} y={BOX_Y - 44 + (1 - addBack) * 10} size={24} weight={500} color={C.alert} opacity={addBack}>
          {`= ${x}`}
        </Txt>
      ))}
      <Txt x={300} y={TOP_Y} size={26} weight={500} opacity={addBack}>
        {`x = (${X.join(', ')})`}
      </Txt>
      {/* 每段 ★ 的个数 */}
      {EXAMPLE.map((y, b) => {
        const first = starSlots[EXAMPLE.slice(0, b).reduce((s, v) => s + v, 0)];
        const cx = (rowX(first) + rowX(first + y - 1)) / 2;
        return (
          <Txt key={b} x={cx} y={ROW_Y + 52 + (1 - readY) * 8} size={22} color={C.inkBlue} opacity={readY}>
            {`y${SUB[b]} = ${y}`}
          </Txt>
        );
      })}
    </Stage>
  );
}

export default { width: 600, height: 360, captions: CAPTIONS, Scene };
