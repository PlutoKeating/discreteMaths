// R7 例 9 (a)：划分 → 有序对。每一块里，有序对 (x,y) 从元素 x 身上飞出、落进 |B|×|B| 的方格，
// 计数器随每一对滚动，最后合成 2² + 2² + 3² = 17。方格内容与个数都由划分算出。
import React from 'react';
import { Box, C, Node, Roll, Stage, Txt, glide, mix, pop, prog, timeline, useTime } from '../kit.jsx';

const BLOCKS = [['a', 'b'], ['c', 'd'], ['e', 'f', 'g']];
const PAIRS = BLOCKS.map((B) => B.flatMap((x) => B.map((y) => [x, y])));
const TOTAL = PAIRS.reduce((s, p) => s + p.length, 0);
const setStr = (B) => `{${B.join(',')}}`;
const sq = BLOCKS.map((B) => `${B.length}²`).join(' + ');
const sizes = BLOCKS.map((B) => B.length * B.length);

const CAPTIONS = [
  { dur: 3.6, text: `划分 ${BLOCKS.map(setStr).join('、')}：规定同一块里的两个元素有关系。` },
  { dur: 4.8, text: `第一块 ${setStr(BLOCKS[0])}：块内每个元素和每个元素配成一对，包括 (a,a) 和两个方向，${BLOCKS[0].length} × ${BLOCKS[0].length} = ${sizes[0]} 对。` },
  { dur: 3.8, text: `${setStr(BLOCKS[1])} 同样给出 ${sizes[1]} 对。` },
  { dur: 4.8, text: `${setStr(BLOCKS[2])} 给出 ${BLOCKS[2].length} × ${BLOCKS[2].length} = ${sizes[2]} 对。` },
  { dur: 4.6, text: `合起来 ${sizes.join(' + ')} = ${TOTAL} 对，等于各块大小的平方和。写完数一遍，对得上才算没漏。` },
];
const T = timeline(CAPTIONS).steps;

const CW = 60;
const CH = 42;
const GX = [32, 204, 380];
const GY = 148;
const NODE_Y = 62;
const nodeX = (b, k) => GX[b] + (BLOCKS[b].length * CW) / 2 + (k - (BLOCKS[b].length - 1) / 2) * 52;
const blockStart = (b) => T[b + 1].start + 0.3;
const gap = (b) => Math.min(0.38, 3 / PAIRS[b].length);
const FLY = 0.7;

// 每一对落地的时刻（按块依次），用于计数
const landAt = PAIRS.flatMap((ps, b) => ps.map((_, n) => blockStart(b) + n * gap(b) + FLY));

function Scene() {
  const t = useTime();
  const count = landAt.filter((s) => t >= s).length;
  const last = count > 0 ? landAt[count - 1] : 0;
  const sumOn = prog(t, T[4].start + 0.3, 0.6);

  return (
    <Stage width={600} height={350}>
      {BLOCKS.map((B, b) => {
        const w = B.length * CW + 16;
        const on = prog(t, 0.2 + b * 0.3, 0.6);
        return (
          <g key={b}>
            <Box x={GX[b] - 8} y={NODE_Y - 32} w={w} h={64} r={32} fill={C.blue} stroke={C.border} opacity={on} scale={0.8 + 0.2 * on} />
            {B.map((x, k) => (
              <Node key={x} x={nodeX(b, k)} y={NODE_Y} r={22} label={x} size={22} scale={pop(t, 0.4 + b * 0.3 + k * 0.08)} />
            ))}
          </g>
        );
      })}

      {PAIRS.map((ps, b) =>
        ps.map(([x, y], n) => {
          const k = BLOCKS[b].indexOf(x);
          const c = BLOCKS[b].indexOf(y);
          const s = blockStart(b) + n * gap(b);
          const p = glide(t, s, FLY);
          if (p <= 0) return null;
          const tx = GX[b] + c * CW + CW / 2;
          const ty = GY + k * CH + CH / 2;
          const px = mix(nodeX(b, k), tx, p);
          const py = mix(NODE_Y, ty, p);
          const fill = x === y ? C.yellow : C.peach;
          return (
            <g key={`${x}${y}`} style={{ translate: `${px}px ${py}px`, scale: String(0.5 + 0.5 * p) }}>
              <rect x={-CW / 2 + 3} y={-CH / 2 + 3} width={CW - 6} height={CH - 6} rx={8} style={{ fill }} />
              <Txt x={0} y={1} size={22}>{`(${x},${y})`}</Txt>
            </g>
          );
        })
      )}

      {/* 每块的小计：方格填满时滚出来 */}
      {BLOCKS.map((B, b) => {
        const done = landAt[PAIRS.slice(0, b + 1).reduce((s, p) => s + p.length, 0) - 1];
        const p = prog(t, done, 0.5);
        return (
          <Txt key={`s${b}`} x={GX[b] + (B.length * CW) / 2} y={GY + B.length * CH + 22 + (1 - p) * 8} size={22} color={C.gray} opacity={p}>
            {`${B.length}² = ${sizes[b]}`}
          </Txt>
        );
      })}

      <Txt x={300 - 64} y={326} size={24} anchor="end" opacity={prog(t, T[1].start, 0.5)}>共</Txt>
      <Roll x={300 - 34} y={326} from={String(Math.max(0, count - 1))} to={String(count)} p={count ? prog(t, last, 0.3) : 1} size={26} weight={500} color={C.alert} opacity={prog(t, T[1].start, 0.5)} />
      <Txt x={300 - 6} y={326} size={24} anchor="start" opacity={prog(t, T[1].start, 0.5)}>对</Txt>
      <Txt x={340 + (1 - sumOn) * 12} y={326} size={24} anchor="start" opacity={sumOn}>{`= ${sq} = ${TOTAL}`}</Txt>
    </Stage>
  );
}

export default { width: 600, height: 350, captions: CAPTIONS, Scene };
