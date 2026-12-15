// C2 排列与组合的关系（除法原理）：A、B、C、D 选 3 个的 24 个排列先按字典序摆开，
// 再按「成员是谁」滑回各自的组，每组恰好 3! 个，最后同组的收拢成一堆，24 ÷ 3! = 4。
import React from 'react';
import { Box, C, Roll, Stage, Txt, blend, glide, mix, pop, prog, timeline, useTime } from '../kit.jsx';

const P = ['A', 'B', 'C', 'D'];
const R = 3;
const fact = (n) => (n <= 1 ? 1 : n * fact(n - 1));
function arrangements(pool, r) {
  if (r === 0) return [[]];
  return pool.flatMap((x) => arrangements(pool.filter((y) => y !== x), r - 1).map((rest) => [x, ...rest]));
}
const PERMS = arrangements(P, R).map((a) => a.join(''));
const key = (s) => s.split('').sort().join('');
const SETS = [...new Set(PERMS.map(key))].sort();
const PER = PERMS.length / SETS.length; // 每组几个排列
const groupOf = (s) => SETS.indexOf(key(s));
const rankIn = (s) => PERMS.filter((q) => key(q) === key(s)).indexOf(s);

const CAPTIONS = [
  { dur: 4.6, text: `从 A、B、C、D 里选 ${R} 个排成一排：P(4, ${R}) = 4 × 3 × 2 = ${PERMS.length} 种，按字典序摆出来。` },
  { dur: 4.6, text: '只选不排时，ABC、ACB、BAC……都是同一组 {A, B, C}。按成员是谁，把排列滑回各自的组。' },
  { dur: 4.4, text: `每一组正好是这 ${R} 个人的 ${R}! = ${PER} 种排法。同组的 ${PER} 个收拢成一堆。` },
  { dur: 5.0, text: `${PERMS.length} ÷ ${R}! = ${SETS.length} = C(4, ${R})。所以 P(n, r) = C(n, r) · r!，组合数 = 排列数 ÷ r!。` },
];
const T = timeline(CAPTIONS).steps;

const COLS = PER;
const cell = (row, col) => [62 + col * 74, 52 + row * 62];
const BANDS = [C.blue, C.purple, C.peach, C.yellow];

function Scene() {
  const t = useTime();
  const regroup = (n) => glide(t, T[1].start + 0.6 + (n % COLS) * 0.08 + Math.floor(n / COLS) * 0.05, 1.3);
  const bandOn = (g) => prog(t, T[1].start + 1.9 + g * 0.1, 0.5);
  const gather = (n) => glide(t, T[2].start + 0.6 + (5 - rankIn(PERMS[n])) * 0.06, 1.0);
  const setOn = (g) => prog(t, T[2].start + 1.7 + g * 0.12, 0.5);
  const total = prog(t, 1.6, 0.5);
  const div = prog(t, T[3].start + 0.2, 0.6);

  return (
    <Stage width={620} height={360}>
      {SETS.map((s, g) => {
        const [x, y] = cell(g, 0);
        const p = bandOn(g);
        return <Box key={s} x={x - 36} y={y - 26} w={mix(80, COLS * 74 - 2, p)} h={52} r={12} fill={BANDS[g]} stroke="none" opacity={p * 0.9} />;
      })}

      {PERMS.map((s, n) => [s, n]).sort((a, b) => rankIn(b[0]) - rankIn(a[0])).map(([s, n]) => {
        const [x0, y0] = cell(Math.floor(n / COLS), n % COLS);
        const [x1, y1] = cell(groupOf(s), rankIn(s));
        const [x2, y2] = [cell(0, 0)[0] + rankIn(s) * 3, y1 - rankIn(s) * 2];
        const p = regroup(n);
        const q = gather(n);
        const x = mix(mix(x0, x1, p), x2, q);
        const y = mix(y0, y1, p) + (y2 - y1) * q - Math.sin(Math.PI * p) * (y1 === y0 ? 0 : 14);
        const front = rankIn(s) === 0;
        return (
          <g key={s} style={{ translate: `${x}px ${y}px`, scale: String(pop(t, 0.2 + n * 0.045)), opacity: front || q < 1 ? 1 : 0.6 }}>
            <rect x={-32} y={-20} width={64} height={40} rx={9} style={{ fill: C.surface, stroke: blend(C.border, C.text, q), strokeWidth: 1.5 }} />
            <Txt x={0} y={1} size={22} weight={500} color={C.text}>{s}</Txt>
          </g>
        );
      })}

      {SETS.map((s, g) => {
        const [, y] = cell(g, 0);
        const p = setOn(g);
        return (
          <Txt key={s} x={150 + (1 - p) * 20} y={y} size={24} weight={500} anchor="start" opacity={p}>
            {`{${s.split('').join(', ')}}`}
          </Txt>
        );
      })}
      {SETS.map((s, g) => {
        const p = setOn(g);
        return (
          <Txt key={`n${s}`} x={312 + (1 - p) * 20} y={cell(g, 0)[1]} size={22} color={C.gray} anchor="start" opacity={p}>
            {`${PER} 个排列 → 1 组`}
          </Txt>
        );
      })}

      <Roll
        x={310}
        y={318 + (1 - total) * 10}
        from={`P(4, ${R}) = ${PERMS.length}`}
        to={div > 0 ? `C(4, ${R}) = ${PERMS.length} ÷ ${R}! = ${SETS.length}` : `P(4, ${R}) = ${PERMS.length}`}
        p={div}
        size={28}
        weight={500}
        color={div > 0 ? C.alert : C.text}
        opacity={total}
      />
    </Stage>
  );
}

export default { width: 620, height: 360, captions: CAPTIONS, Scene };
