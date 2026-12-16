import React from 'react';
import { Box, C, Roll, Stage, Txt, blend, glide, timeline, useTime } from './kit.jsx';

// Test 02 Q2 的两个关系。行、列在计算时从 0 开始，在画面上从 1 开始。
export const A = [[0,1,1], [1,0,0], [0,1,1]];
export const B = [[1,0,1], [1,0,0], [0,1,1]];
export const matrix = (n, fn) => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => fn(i, j)));
export const product = (a, b) => matrix(a.length, (i, j) => Number(a[i].some((v, k) => v && b[k][j])));

export function Grid({ x, y, title, values, before = values, tint = () => C.surface, p = 1, size = 48 }) {
  const n = values.length;
  const half = n * size / 2;
  return (
    <g transform={`translate(${x} ${y})`}>
      <Txt x={0} y={-half - 54} size={25} weight={550}>{title}</Txt>
      {values.map((row, i) => {
        const offset = (i + 0.5) * size - half;
        return <g key={i}>
          <Txt x={offset} y={-half - 16} size={21} color={C.gray}>{i + 1}</Txt>
          <Txt x={-half - 17} y={offset} size={21} color={C.gray}>{i + 1}</Txt>
          {row.map((v, j) => (
            <g key={j} transform={`translate(${(j + 0.5) * size - half} ${offset})`}>
              <Box x={2-size/2} y={2-size/2} w={size-4} h={size-4} r={7} fill={tint(i,j)} stroke={C.line} />
              <Roll x={0} y={0} from={before[i][j]} to={v} p={typeof p === 'function' ? p(i,j) : p} size={size * 0.65} weight={500} />
            </g>
          ))}
        </g>;
      })}
    </g>
  );
}

// 左边读条件，右边从上一轮的矩阵更新。每轮使用独立快照，拖动进度条可回看。
export function walkthrough(steps) {
  const timed = timeline(steps).steps;
  function Scene() {
    const t = useTime();
    const k = timed.findLastIndex(s => s.start <= t);
    const step = timed[k];
    const { left, right, source, result, note, mark, target, start, dur } = step;
    const before = timed[k-1]?.right ?? step.initial ?? right;
    const read = glide(t, start, 0.35);
    const p = glide(t, start + dur * 0.36, dur * 0.29);
    const size = left.length === 3 ? 58 : 48;
    return (
      <Stage width={560} height={348}>
        <Grid x={144} y={185} title={source} values={left} size={size}
          before={timed[k-1]?.left} p={read}
          tint={(i,j) => blend(C.surface, mark(i,j), read)} />
        <Grid x={425} y={185} title={result} values={right} before={before} p={p} size={size}
          tint={(i,j) => blend(C.surface, target?.(i,j) ?? (before[i][j] !== right[i][j] ? C.yellow : C.surface), read)} />
        <Txt x={280} y={317} size={25} color={C.inkBlue}>{note}</Txt>
      </Stage>
    );
  }
  return { width: 560, height: 348, captions: steps, Scene };
}
