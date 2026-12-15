// R7 例 1 h)：0-1 矩阵判等价关系。高亮沿对角线滑下（自反）→ 1 沿对角线翻折后与自己重合（对称）
// → 元素重排成 0, 2, 1, 3：行先滑、列跟着滑，1 聚成两个全 1 方块 → 方块飞出成等价类。
// 新顺序与方块由代码从矩阵算出（按「所在行相同」归类）。
import React from 'react';
import { Box, C, Stage, Txt, blend, glide, lin, mix, prog, timeline, useTime } from '../kit.jsx';

const E = [0, 1, 2, 3];
const M = [
  [1, 0, 1, 0],
  [0, 1, 0, 1],
  [1, 0, 1, 0],
  [0, 1, 0, 1],
];
// 等价类：第 i 行为 1 的列
const CLASSES = [];
E.forEach((i) => {
  if (!CLASSES.some((c) => c.includes(i))) CLASSES.push(E.filter((j) => M[i][j]));
});
const ORDER = CLASSES.flat();
const setStr = (c) => `{${c.join(', ')}}`;

const CAPTIONS = [
  { dur: 3.8, text: '例 1 h)：先看对角线。高亮滑下去，四格全是 1，自反。' },
  { dur: 4, text: '再沿对角线翻折：每个 1 都落在另一个 1 上，矩阵关于对角线对称。' },
  { dur: 4.8, text: `把元素重排成 ${ORDER.join(', ')}：行先换位，列再跟着换，每个 1 跟着自己的行和列一起滑。` },
  { dur: 4.4, text: `1 聚成两个全 1 方块，方块外全是 0，所以是等价关系。每个方块就是一个等价类：${CLASSES.map(setStr).join(' 和 ')}。` },
];
const T = timeline(CAPTIONS).steps;

const CELL = 58;
const MX = 96;
const MY = 76;
const posIdx = (e, p) => mix(E.indexOf(e), ORDER.indexOf(e), p);

const SWEEP = 0.8;
const SWEEP_DUR = 2.2;
const FOLD = T[1].start + 0.4;
const FOLD_DUR = 1.8;
const ROWS = T[2].start + 0.4;
const COLS = T[2].start + 1.6;
const MOVE = 1.4;

function fold([x, y], f) {
  const dx = x - MX;
  const dy = y - MY;
  const a = (dx + dy) / 2;
  const c = Math.cos(Math.PI * f);
  return [MX + a + (dx - a) * c, MY + a + (dy - a) * c];
}

function Scene() {
  const t = useTime();
  const rp = glide(t, ROWS, MOVE);
  const cp = glide(t, COLS, MOVE);
  const cx = (j) => MX + posIdx(j, cp) * CELL + CELL / 2;
  const cy = (i) => MY + posIdx(i, rp) * CELL + CELL / 2;
  const band = lin(t, SWEEP, SWEEP_DUR) * 3;
  const bandOn = prog(t, SWEEP - 0.3, 0.3) * (1 - prog(t, SWEEP + SWEEP_DUR, 0.4));
  const diagLit = (k) => prog(t, SWEEP + (SWEEP_DUR * k) / 3, 0.3) * (1 - prog(t, FOLD + FOLD_DUR + 0.2, 0.6));
  const ff = glide(t, FOLD, FOLD_DUR);
  const ghostOn = prog(t, FOLD - 0.3, 0.3) * (1 - prog(t, FOLD + FOLD_DUR, 0.4));
  const blocks = T[3].start + 0.2;

  let off = 0;
  const blockAt = CLASSES.map((c) => {
    const b = { at: off, n: c.length };
    off += c.length;
    return b;
  });

  return (
    <Stage width={600} height={340}>
      {E.map((e) => (
        <Txt key={`c${e}`} x={cx(e)} y={MY - 24} size={22} color={C.gray}>{e}</Txt>
      ))}
      {E.map((e) => (
        <Txt key={`r${e}`} x={MX - 24} y={cy(e)} size={22} color={C.gray}>{e}</Txt>
      ))}
      <Box x={MX} y={MY} w={CELL * 4} h={CELL * 4} r={14} fill={C.surface} stroke={C.border} />
      <Box x={MX + band * CELL + 4} y={MY + band * CELL + 4} w={CELL - 8} h={CELL - 8} r={10} fill={C.yellow} stroke="none" opacity={bandOn} />

      {/* 方块：在新顺序里从左上角长出来 */}
      {blockAt.map((b, k) => {
        const p = prog(t, blocks + k * 0.4, 0.7);
        const draw = lin(t, blocks + k * 0.4, 0.9);
        const x = MX + b.at * CELL + 3;
        const s = b.n * CELL - 6;
        return (
          <g key={k}>
            <Box x={x} y={x - MX + MY} w={s} h={s} r={12} fill={C.peach} stroke="none" opacity={p} scale={0.85 + 0.15 * p} />
            <rect x={x} y={x - MX + MY} width={s} height={s} rx={12} pathLength={1} style={{ fill: 'none', stroke: C.alert, strokeWidth: 2.2, strokeDasharray: `${draw} 1`, opacity: draw > 0 ? 1 : 0 }} />
          </g>
        );
      })}

      {E.map((i) =>
        E.map((j) => {
          const one = M[i][j] === 1;
          const lit = i === j ? diagLit(i) : 0;
          return (
            <Txt key={`${i}${j}`} x={cx(j)} y={cy(i) + 1} size={26} weight={one ? 500 : 400} color={one ? blend(C.text, C.inkBlue, lit) : C.gray} opacity={one ? 1 : 0.5}>
              {M[i][j]}
            </Txt>
          );
        })
      )}

      {/* 翻折的 1 */}
      {E.flatMap((i) =>
        E.filter((j) => M[i][j] && i !== j).map((j) => {
          const [x, y] = fold([cx(j), cy(i)], ff);
          return (
            <Txt key={`g${i}${j}`} x={x} y={y + 1} size={26} weight={500} color={C.alert} opacity={ghostOn}>1</Txt>
          );
        })
      )}

      {/* 方块飞出成等价类 */}
      {blockAt.map((b, k) => {
        const p = glide(t, blocks + 1 + k * 0.4, 1.1);
        const sx = MX + (b.at + b.n / 2) * CELL;
        const sy = MY + (b.at + b.n / 2) * CELL;
        const tx = 478;
        const ty = 136 + k * 92;
        const on = prog(t, blocks + 1 + k * 0.4, 0.3);
        return (
          <g key={`o${k}`} style={{ opacity: on, translate: `${mix(sx, tx, p)}px ${mix(sy, ty, p)}px`, scale: String(0.6 + 0.4 * p) }}>
            <rect x={-62} y={-24} width={124} height={48} rx={24} style={{ fill: C.peach }} />
            <Txt x={0} y={1} size={24} weight={500}>{setStr(CLASSES[k])}</Txt>
          </g>
        );
      })}
    </Stage>
  );
}

export default { width: 600, height: 340, captions: CAPTIONS, Scene };
