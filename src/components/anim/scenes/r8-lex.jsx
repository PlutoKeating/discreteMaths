import React from 'react';
import { Box, C, Stage, Txt, glide, useTime } from '../kit.jsx';

const width = 560;
const height = 294;
const captions = [
  { dur: 2.5, text: '从左往右扫描。三行的前两个字母都是 c 和 a，继续看下一列。' },
  { dur: 3, text: 'ca 到这里就结束了，它是另外两个词的前缀，所以排在最前。' },
  { dur: 3, text: '剩下两行首次相异的位置是第三列。r 排在 t 前面，所以 car 在 cat 前面。' },
  { dur: 3, text: '在这个有限全序里，任取非空子集都能找到排在最前的词。这里选了 car 和 cat。' },
];

function Scene() {
  const t = useTime();
  const scan = glide(t, 0.65, 0.8) + glide(t, 1.8, 0.8);
  const prefix = glide(t, 2.7, 0.7);
  const sort = glide(t, 6.2, 1.2);
  const subset = glide(t, 8.5, 0.6);
  return (
    <Stage width={width} height={height}>
      <Box x={42 + 66 * scan} y={27} w={60} h={236} fill={C.yellow} opacity={1 - sort} />
      {['ca', 'cat', 'car'].map((word, i) => {
        const y = 65 + i * 80 + [0, 80, -80][i] * sort;
        return (
          <g key={word} transform={`translate(${i === 2 ? 198 * Math.sin(Math.PI * sort) : 0} ${y})`}>
            <Box x={31} y={-33} w={214} h={66} fill={C.blue} opacity={i === 0 ? prefix * (1 - subset) : subset} />
            {word.split('').map((letter, j) => <Txt key={j} x={72 + j * 66} y={0} size={40} mono>{letter}</Txt>)}
            {i === 0 && <Txt x={204} y={0} size={24} opacity={prefix} color={C.gray}>结束</Txt>}
          </g>
        );
      })}
      <Txt x={408} y={65} size={26} opacity={prefix}>ca 在前</Txt>
      <Txt x={408} y={145} size={26} opacity={glide(t, 5.5, 0.45) * (1 - glide(t, 6.1, 0.3))}>r 在 t 前</Txt>
      <Txt x={408} y={145} size={26} opacity={glide(t, 7.3, 0.4) * (1 - subset)}>car 在 cat 前</Txt>
      <Txt x={408} y={145} size={26} opacity={subset} color={C.inkBlue}>最小元 car</Txt>
      <Txt x={408} y={225} size={26} opacity={subset}>子集 {'{car, cat}'}</Txt>
    </Stage>
  );
}
export default { width, height, captions, Scene };
