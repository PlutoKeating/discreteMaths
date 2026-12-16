import React from 'react';
import { Arrow, C, Node, Stage, Txt, glide, useTime } from '../kit.jsx';
import { A, B, Grid, matrix, product, walkthrough } from '../relationMatrix.jsx';

const chain = matrix(4, (i,j) => Number(j === i + 1));
const zero = matrix(4, () => 0);
const sub = ['₀','₁','₂','₃','₄'];

function warshall(input) {
  let next = input;
  return walkthrough(input.map((_, k) => {
    const prev = next;
    next = matrix(input.length, (i,j) => prev[i][j] | (prev[i][k] & prev[k][j]));
    const rows = prev.flatMap((r,i) => r[k] ? [i+1] : []);
    const added = next.flatMap((r,i) => r.flatMap((v,j) => v && !prev[i][j] ? [`${i+1}→${j+1}`] : []));
    return {
      left: prev, right: next, initial: prev, dur: added.length ? 4 : 2.8,
      source: `W${sub[k]} · 中转 ${k+1}`, result: `W${sub[k+1]}`,
      mark: (i,j) => j === k && prev[i][k] ? C.blue : i === k ? C.yellow : C.surface,
      note: added.length ? `新增  ${added.join('、')}` : '本轮没有新增的 1',
      text: rows.length ? `第 ${k+1} 列的 1 在第 ${rows.join('、')} 行。把黄色第 ${k+1} 行逐位并入这些行，原来的 1 保留。`
        : `第 ${k+1} 列全是 0，没有起点能到 ${k+1}，直接抄下原矩阵。`,
    };
  }));
}

let power = chain;
let union = zero;
const powers = walkthrough(chain.map((_, k) => {
  if (k) power = product(power, chain);
  union = matrix(4, (i,j) => union[i][j] | power[i][j]);
  return {
    left: power, right: union, initial: zero, source: `恰走 ${k+1} 步`, result: `走 1 至 ${k+1} 步`,
    dur: 3.4, mark: (i,j) => j-i === k+1 ? C.blue : C.surface,
    note: ['R', 'R ∪ R²', 'R ∪ R² ∪ R³', 'R ∪ R² ∪ R³ ∪ R⁴'][k],
    text: ['先记下三条单程线。右边只要出现过 1，就一直保留。', '左表再接一步。1 能到 3，2 能到 4，把这两格并入右表。',
      '走三步只剩 1 → 2 → 3 → 4，右表再补第 1 行第 4 列。', '没有四步路，所以左表全是 0。右边保留前三轮的全部结果。'][k],
  };
}));

function trace(cycle) {
  const order = cycle ? [1,3,2] : [1,2,3,4];
  const n = order.length;
  const paths = order.map((_, i) => {
    const a = order.indexOf(i + 1);
    return cycle ? [...order.slice(a), ...order.slice(0,a+1)] : order.slice(a);
  });
  const captions = paths.map((path,i) => ({
    dur: 4, text: cycle ? `从 ${i+1} 沿大环走，三个点都能到，还能回到自己。第 ${i+1} 行全填 1。`
      : path.length === 1 ? '4 没有出边。停在原地不算走了一步，第 4 行全为 0。'
      : `从 ${i+1} 出发，依次到达 ${path.slice(1).join('、')}。在第 ${i+1} 行把这些列填成 1。`,
  }));
  function Scene() {
    const t = useTime();
    const i = Math.floor(t/4);
    const path = paths[i];
    const local = t - i*4;
    const reach = j => glide(local, 0.3 + j*0.95, 0.72);
    const x = j => 64 + j*144;
    return <Stage width={560} height={376}>
      {path.slice(1).map((v,j) => <Arrow key={j} x1={x(j)} x2={x(j+1)} y1={57} y2={57}
        r1={26} r2={26} width={4} color={C.inkBlue} p={reach(j)} />)}
      {path.map((v,j) => <Node key={j} x={x(j)} y={57} label={v} size={30} r={26}
        fill={j ? C.blue : C.yellow} opacity={j ? reach(j-1) : 1} />)}
      <Grid x={280} y={260} title={`从 ${i+1} 出发`} values={matrix(n, (r,c) => Number(r <= i && paths[r].slice(1).includes(c+1)))}
        tint={(r,c) => r === i ? C.blue : C.surface}
        before={matrix(n,(r,c) => Number(r < i && paths[r].slice(1).includes(c+1)))}
        p={(r,c) => reach(path.slice(1).indexOf(c+1))} />
    </Stage>;
  }
  return { width:560, height:376, captions, Scene };
}

const mirrors = [[0,1],[0,2],[1,2]];
const symmetric = walkthrough(mirrors.map(([a,b], k) => ({
  left: B, right: matrix(3,(i,j) => mirrors.slice(0,k+1).some(([u,v]) => Math.min(i,j) === u && Math.max(i,j) === v) ? B[i][j] | B[j][i] : B[i][j]),
  initial: B, dur: 3, source: '原矩阵 B', result: 'B ∨ Bᵀ',
  mark: (i,j) => (i === a && j === b) || (i === b && j === a) ? C.blue : C.surface,
  note: `${B[a][b]} ∨ ${B[b][a]} = 1`,
  text: `对照 (${a+1}, ${b+1}) 和 (${b+1}, ${a+1})。一边有 1 就把两格都填成 1，主对角线不动。`,
})));

const given = matrix(4,(i,j) => Number((i === 0 || i === 2) && j === 1));
const equivalence = walkthrough([0,1,2].map(k => ({
  left: given,
  right: matrix(4,(i,j) => given[i][j] || Number((i<3 && j<3 && i<=k) || (i===3 && j===3 && k===2))),
  initial: given, dur: 3.5, source: '原关系', result: '等价闭包',
  mark: (i,j) => i < 3 && j === 1 ? C.blue : C.surface,
  note: ['1 → 2 ← 3', '{1, 2, 3}   {4}', '3² + 1² = 10'][k],
  text: ['忽略方向，1 和 3 都连着 2，所以 1、2、3 同组。先从 1 连到每个组员。',
    '从 2 也要连到组内全部三人，包括它自己。','把 3 的一行填完。4 单独成组，只补自环。两个方块一共有十个 1。'][k],
})));

export const variants = { trace: trace(false), powers, warshall: warshall(chain), equivalence, cycle: trace(true), exam: warshall(A), symmetric };
const { width, height, captions, Scene } = variants.warshall;
export default { width, height, captions, Scene };
