import React from 'react';
import { Arrow, C, Loop, Node, Stage, Txt, glide, useTime } from '../kit.jsx';
import { A, B, Grid, matrix, product, walkthrough } from '../relationMatrix.jsx';

const width = 560;
const height = 285;
const captions = [
  { dur: 2.5, text: '起点和终点各有两种选择，四个格子对应四种可能的有序对。' },
  { dur: 3, text: '选中 (1, 2)，从 1 向 2 画箭头，第 1 行第 2 列填 1。' },
  { dur: 3, text: '再选 (2, 2)，在 2 上画自环，第 2 行第 2 列填 1。其余格子留 0。' },
];
function Scene() {
  const t = useTime();
  const a = glide(t, 2.5, 1.3);
  const b = glide(t, 5.5, 1.3);
  return <Stage width={width} height={height}>
    <Txt x={145} y={44} size={26}>有向图</Txt>
    <Arrow x1={65} x2={224} y1={152} y2={152} r1={30} r2={30} width={4} p={a} color={C.inkBlue} />
    <Loop x={224} y={152} r={30} p={b} color={C.inkBlue} width={4} />
    <Node x={65} y={152} r={30} label="1" size={32} />
    <Node x={224} y={152} r={30} label="2" size={32} />
    <Grid x={425} y={160} title="关系矩阵" size={62} values={[[0,1],[0,1]]} before={[[0,0],[0,0]]}
      p={i => i ? b : a} tint={(i,j) => j && (i ? b : a) ? C.blue : C.surface} />
    <Txt x={90} y={243} size={27} opacity={a}>(1, 2)</Txt>
    <Txt x={200} y={243} size={27} opacity={b}>(2, 2)</Txt>
  </Stage>;
}
export default { width, height, captions, Scene };

function order() {
  const captions = [
    { dur: 4, text: '先走 R 到 2，正好能接 S。删去中转站，留下 1 → 3。' },
    { dur: 4, text: '先走 S 到 3，R 却要求从 1 出发。接不上，结果是空集。' },
  ];
  function Scene() {
    const t = useTime();
    return <Stage width={560} height={306}>
      {[false, true].map((reverse, i) => {
        const s = t - i*4;
        const points = reverse ? [2,3,1,2] : [1,2,2,3];
        return <g key={i} transform={`translate(0 ${70+i*147})`} opacity={glide(s,0,0.35)}>
          <Txt x={68} y={0} size={27}>{reverse ? 'R ∘ S' : 'S ∘ R'}</Txt>
          {points.map((v,k) => <Node key={k} x={158+k*111} y={0} label={v} size={27}
            fill={k===1 || k===2 ? (reverse ? C.peach : C.blue) : C.surface} />)}
          {[0,1].map(j => <g key={j}>
            <Arrow x1={158+222*j} x2={269+222*j} y1={0} y2={0} r1={23} r2={23} p={glide(s,0.4+j,0.85)} width={3} />
            <Txt x={214+222*j} y={-28} size={24}>{i===j ? 'R' : 'S'}</Txt>
          </g>)}
          <Txt x={325} y={0} size={32} opacity={glide(s,1.8,0.5)}>{reverse ? '≠' : '='}</Txt>
          <Txt x={325} y={54} size={26} opacity={glide(s,2.3,0.5)}>{reverse ? '接不上，结果为 ∅' : '接得上，得到 1 → 3'}</Txt>
        </g>;
      })}
    </Stage>;
  }
  return { width:560, height:306, captions, Scene };
}

const rows = [0,1,2];
const blank = matrix(3, () => '');
function unary(inverse) {
  return walkthrough(rows.map(k => ({
    left: A, initial: blank, source: 'A', result: inverse ? 'Aᵀ' : '补矩阵',
    right: matrix(3,(i,j) => (inverse ? j : i) > k ? '' : inverse ? A[j][i] : 1-A[i][j]),
    mark: i => i === k ? C.blue : C.surface, dur: 3,
    note: inverse ? `第 ${k+1} 行 → 第 ${k+1} 列` : '0 → 1     1 → 0',
    text: inverse ? `把第 ${k+1} 行的 ${A[k].join('、')}，从上到下写进第 ${k+1} 列。`
      : `第 ${k+1} 行逐格翻转，${A[k].join('')} 变成 ${A[k].map(x => 1-x).join('')}。`,
  })));
}

function combine(xor) {
  const output = xor ? matrix(3,(i,j) => A[i][j] ^ B[i][j]) : product(A,B);
  const captions = rows.map(k => ({
    dur: 3.6, text: xor ? `第 ${k+1} 行逐格比较。相同填 0，不同填 1，得到 ${output[k].join('')}。`
      : `A 的第 ${k+1} 行只有蓝格为 1。取 B 中对应的黄色行，逐列看是否有 1。`,
  }));
  function Scene() {
    const t = useTime();
    const k = Math.floor(t/3.6);
    const p = glide(t, k*3.6+1.2, 0.85);
    const input = j => xor ? k === j : A[k][j];
    return <Stage width={600} height={285}>
      <Grid x={100} y={146} title="A" values={A} tint={(i,j) => i === k && (xor || A[i][j]) ? C.blue : C.surface} />
      <Grid x={302} y={146} title="B" values={B} tint={i => input(i) ? C.yellow : C.surface} />
      <Grid x={504} y={146} title={xor ? 'A ⊕ B' : 'A ⊙ B'} values={matrix(3,(i,j) => i <= k ? output[i][j] : '')}
        before={matrix(3,(i,j) => i < k ? output[i][j] : '')} p={p} tint={i => i === k ? C.peach : C.surface} />
      <Txt x={300} y={252} size={27}>{xor ? A[k].join('')+' ⊕ '+B[k].join('') : B.filter((_,j) => input(j)).map(r => r.join('')).join(' ∨ ')} = {output[k].join('')}</Txt>
    </Stage>;
  }
  return { width:600, height:285, captions, Scene };
}

export const variants = { order: order(), inverse: unary(true), complement: unary(false), xor: combine(true), product: combine(false) };
