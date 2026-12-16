import React from 'react';
import { Box, C, Node, Stage, Txt, glide, mix, useTime } from '../kit.jsx';

const groups = [[1, 4], [2, 5], [3]];
const colors = [C.blue, C.yellow, C.purple];
const captions = [
  { dur: 3, text: '看每个数除以 3 的余数，颜色相同的数余数相同。' },
  { dur: 3, text: '同余数聚在一起。1 和 4 对应同一类，只保留一份。' },
  { dur: 3, text: '组内任选起点和终点，包括自己。第一组产生四个有序对。' },
  { dur: 4, text: '第二组也有四对，第三组只有一对。三块互不相交，共九对。' },
];
function Scene() {
  const t = useTime();
  return <Stage width={600} height={342}>
    {groups.map((group, k) => {
      const center = 100 + 200 * k;
      const p = glide(t, 4 + k * 0.2, 0.7);
      return <g key={k}>
        <Box x={center - 94} y={14} w={188} h={262} r={18} fill={colors[k]} opacity={p * 0.6} />
        {group.map((n, i) => {
          const slide = glide(t, 3 + n * 0.1, 1.2);
          const x = mix(60 + (n - 1) * 120, center + (i - (group.length - 1) / 2) * 88, slide);
          const y = 58 + 87 * Math.sin(slide * Math.PI) * (n > 3 ? 1 : 0);
          return <g key={n}>
            <Node x={x} y={y} label={n} r={26} size={29} fill={colors[k]} />
            <Txt x={x} y={y + 50} size={23} opacity={glide(t, n * 0.38, 0.4)}>余 {n % 3}</Txt>
          </g>;
        })}
        {group.flatMap((a, i) => group.map((b, j) => {
          const q = glide(t, [6, 9, 10.8][k] + (2 * i + j) * 0.4, 0.6);
          return <g key={a * 10 + b} opacity={q} transform={`translate(${center + (j - (group.length - 1) / 2) * 88} ${mix(108, 166 + i * 64, q)})`}>
            <Box x={-40} y={-26} w={80} h={52} />
            <Txt x={0} y={0} size={25}>({a}, {b})</Txt>
          </g>;
        }))}
      </g>;
    })}
    <Txt x={300} y={309} size={29} opacity={glide(t, 11, 0.5)}>2² + 2² + 1² = 9</Txt>
  </Stage>;
}
export default { width: 600, height: 342, captions, Scene };
