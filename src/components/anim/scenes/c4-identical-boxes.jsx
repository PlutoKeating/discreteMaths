// C4 物体可区分、盒子不可区分：4 个人分成 2 + 2。先当盒子有标签，给甲挑 2 人，列出 C(4, 2) 行；
// 撕掉标签后，右列每一行把两堆互换位置、滑到左列和同一排的那一行重合，6 ÷ 2! = 3。
import React from 'react';
import { Box, C, Roll, Stage, Txt, blend, glide, mix, pop, prog, timeline, useTime } from '../kit.jsx';

const PEOPLE = [1, 2, 3, 4];
function choose(pool, k) {
  if (k === 0) return [[]];
  if (pool.length < k) return [];
  const [h, ...rest] = pool;
  return [...choose(rest, k - 1).map((s) => [h, ...s]), ...choose(rest, k)];
}
const ROWS = choose(PEOPLE, 2).map((a) => [a, PEOPLE.filter((p) => !a.includes(p))]);
const label = (heap) => heap.join(' ');
const canon = ([a, b]) => [label(a), label(b)].sort().join('|');
const GROUPS = [...new Set(ROWS.map(canon))];
// 每一行合并到哪一行（第一个同组的行），以及要不要互换两堆
const TARGET = ROWS.map((r) => ROWS.findIndex((q) => canon(q) === canon(r)));
const SWAP = ROWS.map((r, i) => (label(ROWS[TARGET[i]][0]) === label(r[0]) ? 0 : 1));

const CAPTIONS = [
  { dur: 5.0, text: `4 个不同的人分进 2 间办公室，每间 2 人。先当办公室贴了标签：给甲挑 2 个人，C(4, 2) = ${ROWS.length} 种。` },
  { dur: 5.6, text: '撕掉办公室的标签：「1 2 | 3 4」和「3 4 | 1 2」两间互换一下就一样。右边每一行把两堆互换，滑过去和同一排左边那行重合。' },
  { dur: 5.0, text: `两堆一样大，互换看不出区别，每种分法被数了 2! 次：${ROWS.length} ÷ 2! = ${GROUPS.length}。大小不同的堆不用除。` },
];
const T = timeline(CAPTIONS).steps;

const rowY = (i) => 84 + i * 66;
const COL_X = [[96, 216], [384, 504]];
// 一开始：自己就是代表的行放左列，其余放右列、和要合并的那一行对齐
const COL = ROWS.map((_, i) => (TARGET[i] === i ? 0 : 1));
const FILLS = [C.blue, C.peach];

function Scene() {
  const t = useTime();
  const tear = prog(t, T[1].start + 0.2, 0.6);
  const merge = (i) => (TARGET[i] === i ? 0 : glide(t, T[1].start + 1.0 + TARGET[i] * 0.3, 1.4));
  const div = prog(t, T[2].start + 0.3, 0.6);

  return (
    <Stage width={600} height={340}>
      {COL_X.flatMap((xs, c) =>
        ['甲', '乙'].map((name, h) => (
          <Txt key={name + c} x={xs[h]} y={34} size={22} color={C.gray} opacity={1 - tear}>
            {name}
          </Txt>
        ))
      )}
      {ROWS.map((r, i) => {
        const p = merge(i);
        const s = SWAP[i] * p;
        const y = rowY(TARGET[i]);
        const shift = mix(COL_X[COL[i]][0], COL_X[0][0], p) - COL_X[COL[i]][0];
        const on = prog(t, 0.6 + i * 0.35, 0.5);
        return (
          <g key={i} style={{ opacity: on }}>
            {[0, 1].map((h) => {
              const hx = COL_X[COL[i]];
              const x = mix(hx[h], hx[1 - h], s) + shift;
              const dy = (h === 0 ? -1 : 1) * Math.sin(Math.PI * s) * 16;
              return (
                <g key={h}>
                  <Box x={x - 54} y={y + dy - 20} w={108} h={40} r={9} fill={blend(FILLS[h], C.neutral, tear)} stroke="none" opacity={0.9} scale={pop(t, 0.6 + i * 0.35)} />
                  <Txt x={x} y={y + dy + 1} size={22} weight={500}>{label(r[h])}</Txt>
                </g>
              );
            })}
          </g>
        );
      })}

      <Roll x={300} y={300} from={`C(4, 2) = ${ROWS.length}`} to={div > 0 ? `${ROWS.length} ÷ 2! = ${GROUPS.length}` : `C(4, 2) = ${ROWS.length}`} p={div} size={28} weight={500} color={div > 0 ? C.alert : C.text} opacity={prog(t, 2.6, 0.5)} />
    </Stage>
  );
}

export default { width: 600, height: 340, captions: CAPTIONS, Scene };
