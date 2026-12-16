import React from 'react';
import { Arrow, Box, C, Roll, Stage, Txt, blend, glide, mix, prog, useTime } from '../kit.jsx';

// 沿用正文的 R。按行读，四格依次是 00、10、01、11。
const R = [0, 1, 0, 1];
const S = [0, 0, 1, 1];
const width = 560;
const height = 244;
const dx = i => (i % 2 ? 30 : -30);
const dy = i => (i < 2 ? -30 : 30);

function Matrix({ x, title, values, focus, tint = C.blue, reveal, children }) {
  return (
    <g transform={`translate(${x} 116)`}>
      <Txt x={0} y={-86} size={27} weight={550}>{title}</Txt>
      <path d="M-57 -62 H-68 V62 H-57 M57 -62 H68 V62 H57" fill="none" stroke={C.text} strokeWidth={2.5} />
      {R.map((_, i) => {
        const p = focus(i);
        return (
          <g key={i} transform={`translate(${dx(i)} ${dy(i)})`}>
            <Box x={-27} y={-27} w={54} h={54} fill={blend(C.surface, tint, p)}
              stroke={blend(C.line, C.inkBlue, p)} strokeWidth={2} />
            {values && <Txt x={0} y={0} size={36} weight={550} opacity={reveal ? reveal(i) : 1}>{values[i]}</Txt>}
          </g>
        );
      })}
      {children}
    </g>
  );
}

function Unary({ inverse }) {
  const t = useTime();
  const move = glide(t, 1.6, 2.2);
  const focus = i => inverse ? Number(i === 1 || i === 2) : glide(t, 0.6 + i * 1.2, 0.5) - glide(t, 1.65 + i * 1.2, 0.5);
  return (
    <Stage width={width} height={height}>
      <Matrix x={134} title="R" values={R} focus={focus} />
      <Arrow x1={230} y1={116} x2={330} y2={116} width={3} />
      <Matrix x={426} title={inverse ? 'R⁻¹' : 'R̅'} focus={focus} tint={C.yellow}>
        {R.map((v, i) => {
          if (!inverse) return <Roll key={i} x={dx(i)} y={dy(i)} from={v} to={1 - v}
            p={glide(t, 0.95 + i * 1.2, 0.7)} size={36} weight={550} />;
          const j = 2 * (i % 2) + Math.floor(i / 2);
          const crossing = Math.sin(Math.PI * move);
          const arc = (j - i) * 13 * crossing;
          return <Txt key={i} x={mix(dx(i), dx(j), move) + arc} y={mix(dy(i), dy(j), move) + arc}
            size={36 - 8 * crossing} weight={550} opacity={i === j ? 1 - 0.78 * crossing : 1}
            color={i === j ? C.gray : C.inkBlue}>{v}</Txt>;
        })}
      </Matrix>
      <Txt x={280} y={216} size={25}>{inverse ? '右上 ↔ 左下' : '0 → 1       ·       1 → 0'}</Txt>
    </Stage>
  );
}

const captions = [
  { dur: 1.6, text: '沿主对角线看，左上的 0 和右下的 1 留在原位。' },
  { dur: 2.2, text: '右上的 1 移到左下，左下的 0 同时移到右上。' },
  { dur: 2.2, text: '原来有 1 → 2，转置后就有 2 → 1。自环 2 → 2 保留。' },
];
function Scene() {
  return <Unary inverse />;
}
export default { width, height, captions, Scene };

function binary(symbol, rule, calculate) {
  const result = R.map((v, i) => calculate(v, S[i]));
  const step = 2;
  const captions = R.map((v, i) => ({
    dur: step,
    text: `第 ${Math.floor(i / 2) + 1} 行第 ${i % 2 + 1} 列，R 是 ${v}，S 是 ${S[i]}，结果填 ${result[i]}。`,
  }));
  captions.push({ dur: 2, text: rule });

  function Scene() {
    const t = useTime();
    const focus = i => glide(t, i * step, 0.4) - glide(t, (i + 1) * step - 0.2, 0.4);
    const reveal = i => prog(t, i * step + 0.85, 0.55);
    return (
      <Stage width={width} height={height}>
        <Matrix x={87} title="R" values={R} focus={focus} />
        <Txt x={183} y={116} size={34}>{symbol}</Txt>
        <Matrix x={280} title="S" values={S} focus={focus} />
        <Txt x={377} y={116} size={34}>=</Txt>
        <Matrix x={473} title={`R ${symbol} S`} values={result} focus={i => focus(i) * reveal(i)} tint={C.yellow} reveal={reveal} />
        <Txt x={280} y={216} size={25}>{rule}</Txt>
      </Stage>
    );
  }
  return { width, height, captions, Scene };
}

export const variants = {
  inverse: { width, height, captions, Scene },
  complement: {
    width, height, Scene: Unary,
    captions: [
      { dur: 3, text: '位置不动。第一行的 0 变成 1，1 变成 0。' },
      { dur: 4, text: '第二行也逐格翻转。右下角的 1 变成 0，自环消失。' },
    ],
  },
  union: binary('∪', '至少有一个 1 就填 1', (a, b) => a | b),
  intersection: binary('∩', '两个都是 1 才填 1', (a, b) => a & b),
  difference: binary('∖', '只有 R 为 1 且 S 为 0 才填 1', (a, b) => a & (1 - b)),
  xor: binary('⊕', '两格不同才填 1', (a, b) => a ^ b),
};
