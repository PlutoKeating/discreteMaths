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

function Complement() {
  const t = useTime();
  const focus = i => glide(t, 0.6 + i * 1.2, 0.5) - glide(t, 1.65 + i * 1.2, 0.5);
  return (
    <Stage width={width} height={height}>
      <Matrix x={134} title="R" values={R} focus={focus} />
      <Arrow x1={230} y1={116} x2={330} y2={116} width={3} />
      <Matrix x={426} title="R̅" focus={focus} tint={C.yellow}>
        {R.map((v, i) => <Roll key={i} x={dx(i)} y={dy(i)} from={v} to={1 - v}
          p={glide(t, 0.95 + i * 1.2, 0.7)} size={36} weight={550} />)}
      </Matrix>
      <Txt x={280} y={216} size={25}>0 → 1 · 1 → 0</Txt>
    </Stage>
  );
}

// 三对镜像格的值都不同，便于跟踪每一次交换。
const A = [0, 1, 0, 0, 0, 1, 1, 0, 1];
const pairs = [[1, 3], [2, 6], [5, 7]];
const captions = [
  { dur: 2, text: '看这个三阶矩阵。主对角线上的 0、0、1 保持原位。' },
  ...pairs.map(([i, j]) => ({
    dur: 2, text: `第 ${Math.floor(i / 3) + 1} 行第 ${i % 3 + 1} 列的 ${A[i]} 和镜像位置的 ${A[j]} 交换。`,
  })),
  { dur: 2, text: '对照两边，原矩阵的每一行都变成了逆关系矩阵的同一列。' },
];
const col = i => (i % 3 - 1) * 58;
const row = i => (Math.floor(i / 3) - 1) * 58;
const transposeHeight = 282;

function Scene() {
  const t = useTime();
  const crossing = Math.sin(Math.PI * glide(t, 4.3, 1.4));
  const focus = i => {
    const k = pairs.findIndex(pair => pair.includes(i));
    if (k < 0) return 1 - glide(t, 1.7, 0.4);
    return glide(t, 2 + k * 2, 0.3) - glide(t, 3.75 + k * 2, 0.3);
  };
  return (
    <Stage width={width} height={transposeHeight}>
      <Arrow x1={253} y1={137} x2={307} y2={137} width={3} />
      {[false, true].map(right => (
        <g key={String(right)} transform={`translate(${right ? 425 : 135} 137)`}>
          <Txt x={0} y={-111} size={29}>{right ? 'R⁻¹' : 'R'}</Txt>
          <path d="M-84 -89 H-95 V89 H-84 M84 -89 H95 V89 H84" fill="none" stroke={C.text} strokeWidth={3} />
          {A.map((v, i) => (
            <g key={i} transform={`translate(${col(i)} ${row(i)})`}>
              <Box x={-26} y={-26} w={52} h={52} fill={blend(C.surface, right ? C.yellow : C.blue, focus(i))} />
              {(!right || i % 4 === 0) && <Txt x={0} y={0} size={34}>{v}</Txt>}
            </g>
          ))}
          {right && pairs.map(([a, b], k) => {
            const p = glide(t, 2.3 + 2 * k, 1.4);
            return [a, b].map((i, side) => {
              const arc = (side ? -1 : 1) * (k === 1 ? 33 : 13) * Math.sin(Math.PI * p);
              return <g key={i} transform={`translate(${mix(col(i), row(i), p) + arc} ${mix(row(i), col(i), p) + arc})`}>
                <circle r={18} fill={C.yellow} opacity={focus(i)} />
                <Txt x={0} y={0} size={32} weight={550} opacity={k === 1 ? 1 : 1 - 0.8 * crossing}>{A[i]}</Txt>
              </g>;
            });
          })}
        </g>
      ))}
      <Txt x={280} y={256} size={25}>第 i 行第 j 列 ↔ 第 j 行第 i 列</Txt>
    </Stage>
  );
}
export default { width, height: transposeHeight, captions, Scene };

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
  inverse: { width, height: transposeHeight, captions, Scene },
  complement: {
    width, height, Scene: Complement,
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
