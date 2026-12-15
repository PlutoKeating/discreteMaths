// C2 Pascal's Identity 的组合证明，取 n = 4、k = 2：{a, b, c, d, e} 的 10 个 2 元子集先摆开（左边的数法），
// 盯住 a 以后含 a 的滑到左堆、不含 a 的滑到右堆；左堆里的 a 变淡，只剩「再选 1 个」。
import React from 'react';
import { Box, C, Roll, Stage, Txt, blend, glide, mix, pop, prog, timeline, useTime } from '../kit.jsx';

const E = ['a', 'b', 'c', 'd', 'e'];
const K = 2;
function subsets(pool, k) {
  if (k === 0) return [[]];
  if (pool.length < k) return [];
  const [h, ...rest] = pool;
  return [...subsets(rest, k - 1).map((s) => [h, ...s]), ...subsets(rest, k)];
}
const ALL = subsets(E, K);
const WITH = ALL.filter((s) => s.includes('a'));
const WITHOUT = ALL.filter((s) => !s.includes('a'));
const n = E.length - 1;

const CAPTIONS = [
  { dur: 4.2, text: `从 a、b、c、d、e 里选 ${K} 个：一共 C(5, ${K}) = ${ALL.length} 个子集。这是等号左边的数法。` },
  { dur: 4.4, text: '换一种数法：盯住 a。含 a 的滑到左边，不含 a 的滑到右边。两堆不重叠，也没有漏掉的。' },
  { dur: 5.4, text: `含 a 的：a 已经定了，只要从 b、c、d、e 里再选 ${K - 1} 个，C(${n}, ${K - 1}) = ${WITH.length}。不含 a 的：从 b、c、d、e 里选 ${K} 个，C(${n}, ${K}) = ${WITHOUT.length}。` },
  { dur: 5.0, text: `同一堆子集数了两次，所以 C(5, ${K}) = C(${n}, ${K - 1}) + C(${n}, ${K})。一般地 C(n + 1, k) = C(n, k − 1) + C(n, k)。` },
];
const T = timeline(CAPTIONS).steps;

const startAt = (i) => [80 + (i % 5) * 110, 70 + Math.floor(i / 5) * 62];
const endAt = (s) => {
  const w = WITH.indexOf(s);
  if (w >= 0) return [120, 64 + w * 52];
  const v = WITHOUT.indexOf(s);
  return [350 + (v % 2) * 118, 64 + Math.floor(v / 2) * 52];
};

function Scene() {
  const t = useTime();
  const focus = prog(t, T[1].start + 0.1, 0.5);
  const split = (i) => glide(t, T[1].start + 0.7 + i * 0.07, 1.2);
  const fadeA = prog(t, T[2].start + 0.3, 0.8);
  const leftOn = prog(t, T[2].start + 0.6, 0.5);
  const rightOn = prog(t, T[2].start + 2.6, 0.5);
  const totalOn = prog(t, 1.4, 0.5);
  const eq = prog(t, T[3].start + 0.2, 0.6);

  return (
    <Stage width={600} height={360}>
      <Box x={64} y={36} w={112} h={56 + (WITH.length - 1) * 52} r={14} fill={C.peach} stroke="none" opacity={leftOn * 0.8} />
      <Box x={294} y={36} w={230} h={56 + 2 * 52} r={14} fill={C.blue} stroke="none" opacity={rightOn * 0.8} />

      {ALL.map((s, i) => {
        const [x0, y0] = startAt(i);
        const [x1, y1] = endAt(s);
        const p = split(i);
        const x = mix(x0, x1, p);
        const y = mix(y0, y1, p) - Math.sin(Math.PI * p) * 18;
        const hasA = s[0] === 'a';
        return (
          <g key={s.join('')} style={{ translate: `${x}px ${y}px`, scale: String(pop(t, 0.2 + i * 0.08)) }}>
            <rect x={-42} y={-21} width={84} height={42} rx={10} style={{ fill: C.surface, stroke: hasA ? blend(C.border, C.alert, focus * (1 - fadeA)) : C.border, strokeWidth: 1.6 }} />
            <Txt x={0} y={1} size={22}>
              {'{'}
              <tspan style={{ fill: hasA ? blend(blend(C.text, C.alert, focus), C.gray, fadeA) : C.text, opacity: hasA ? 1 - fadeA * 0.6 : 1, fontWeight: hasA ? 500 : 400 }}>{s[0]}</tspan>
              {`, ${s.slice(1).join(', ')}}`}
            </Txt>
          </g>
        );
      })}

      <Roll x={120} y={276 + (1 - leftOn) * 10} from="含 a" to={`含 a：C(${n}, ${K - 1}) = ${WITH.length}`} p={prog(t, T[2].start + 1.3, 0.5)} size={22} weight={500} color={C.text} opacity={leftOn} />
      <Roll x={409} y={276 + (1 - rightOn) * 10} from="不含 a" to={`不含 a：C(${n}, ${K}) = ${WITHOUT.length}`} p={prog(t, T[2].start + 3.2, 0.5)} size={22} weight={500} color={C.text} opacity={rightOn} />

      {/* 等式：左边先写出来，右边两项从两堆的标签处落下 */}
      <Txt x={200} y={324 + (1 - totalOn) * 10} size={26} weight={500} opacity={totalOn}>{`C(5, ${K}) = ${ALL.length}`}</Txt>
      <Txt x={mix(120, 318, eq)} y={mix(276, 324, eq)} size={26} weight={500} color={C.alert} opacity={eq}>{`= ${WITH.length}`}</Txt>
      <Txt x={mix(409, 374, eq)} y={mix(276, 324, eq)} size={26} weight={500} color={C.alert} opacity={eq}>{`+ ${WITHOUT.length}`}</Txt>
    </Stage>
  );
}

export default { width: 600, height: 360, captions: CAPTIONS, Scene };
