import React from 'react';
import { Arrow, Box, C, Node, Roll, Stage, Txt, blend, glide, useTime } from '../kit.jsx';

const width = 560;
const height = 418;
const x = n => 61 + (n - 1) * 146;
const y = 113;
const original = [[1, 2], [2, 3], [3, 4]];
const routes = {
  reflexive: [[1, 1], [2, 2], [3, 3], [4, 4]],
  symmetric: [[2, 1], [3, 2], [4, 3]],
  transitive: [[1, 3], [2, 4], [1, 4]],
};
const via = ['1 → 2 → 3', '2 → 3 → 4', '1 → 3 → 4'];

function Loop({ station, p }) {
  return (
    <g transform={`translate(${x(station)} ${y})`}>
      <path d="M-17 -21 C-76 -99 76 -99 17 -21" pathLength={1} fill="none"
        stroke={C.inkBlue} strokeWidth={4} strokeDasharray={`${p} 1`} />
      <path d="M16 -19 L19 -35 L31 -27 Z" fill={C.inkBlue} opacity={glide(p, 0.88, 0.12)} />
    </g>
  );
}

function closure(kind) {
  const additions = routes[kind];
  const transitive = kind === 'transitive';
  const step = transitive ? 3 : 2;
  const captions = [
    { dur: 2, text: '从三条单程线出发。起点看行，终点看列，原来的 1 全部保留。' },
    ...additions.map(([a, b], k) => ({
      dur: step,
      text: kind === 'reflexive' ? `给第 ${a} 站补自环，主对角线第 ${a} 格填 1。`
        : kind === 'symmetric' ? `已有 ${b} → ${a}，补上返程 ${a} → ${b}，在对角线另一侧填 1。`
        : ['经 2 能从 1 到 3，补上 1 → 3。', '经 3 能从 2 到 4，补上 2 → 4。', '刚补的 1 → 3 接上 3 → 4，还要补 1 → 4。'][k],
    })),
    { dur: 2, text: { reflexive: '四个站都能一步回到自己，主对角线全为 1。',
      symmetric: '每条线路都有返程，主对角线两侧的数字互为镜像。',
      transitive: '所有能转车到达的站都有了直达线。没有回路，无需补自环。' }[kind] },
  ];

  function Scene() {
    const t = useTime();
    const start = k => 2 + step * k;
    const progress = k => glide(t, start(k) + (transitive ? 0.9 : 0.25), 1);
    const active = k => glide(t, start(k), 0.25) - glide(t, start(k + 1) - 0.25, 0.25);
    const cell = (a, b) => 4 * (a - 1) + b - 1;
    const witness = [[0, 1], [1, 2], [3, 2]];
    const highlight = i => transitive
      ? Math.max(...witness.map((edges, k) => edges.includes(i) ? active(k) : 0))
      : kind === 'symmetric' && i < 3 ? active(i) : 0;

    return (
      <Stage width={width} height={height}>
        {original.map(([a, b], i) => <Arrow key={i} x1={x(a)} x2={x(b)} y1={y} y2={y}
          r1={27} r2={27} width={3 + 3 * highlight(i)} color={blend(C.text, C.inkYellow, highlight(i))} />)}
        {additions.map(([a, b], k) => a === b
          ? <Loop key={k} station={a} p={progress(k)} />
          : <Arrow key={k} x1={x(a)} x2={x(b)} y1={y} y2={y} r1={27} r2={27}
              bend={transitive ? [-106, 142, -197][k] : -88} p={progress(k)}
              width={4 + 2 * highlight(k + 3)} color={blend(C.inkBlue, C.inkYellow, highlight(k + 3))} />)}
        {[1, 2, 3, 4].map(n => <Node key={n} x={x(n)} y={y} r={26} size={30}
          label={n} fill={kind === 'reflexive' ? blend(C.surface, C.yellow, active(n - 1)) : C.surface} />)}
        <g transform="translate(54 231)">
          <path d="M-17 -23 H-29 V171 H-17 M161 -23 H173 V171 H161" fill="none" stroke={C.text} strokeWidth={3} />
          {Array.from({ length: 16 }, (_, i) => {
            const old = original.some(([a, b]) => cell(a, b) === i);
            const k = additions.findIndex(([a, b]) => cell(a, b) === i);
            const p = k < 0 ? 0 : glide(progress(k), 0.58, 0.42);
            return (
              <g key={i} transform={`translate(${i % 4 * 48} ${Math.floor(i / 4) * 48})`}>
                <Box x={-22} y={-22} w={44} h={44} r={8} fill={old ? C.beige : blend(C.surface, C.blue, p)}
                  stroke={k < 0 ? C.line : blend(C.line, C.inkBlue, active(k))} strokeWidth={2} />
                <Roll x={0} y={0} from={old ? 1 : 0} to={old || k >= 0 ? 1 : 0} p={p} size={30} color={old ? C.text : blend(C.gray, C.inkBlue, p)} />
              </g>
            );
          })}
        </g>
        <Txt x={394} y={227} size={25} color={C.inkBlue}>新增线路</Txt>
        {additions.map(([a, b], k) => (
          <g key={k} opacity={glide(t, start(k), 0.35)}>
            <Txt x={transitive ? 334 : 394} y={266 + k * 40} size={26} color={transitive ? C.gray : C.inkBlue}>
              {transitive ? via[k] : `${a} → ${b}`}
            </Txt>
            {transitive && <Txt x={476} y={266 + k * 40} size={26} color={C.inkBlue} opacity={progress(k)}>补 {a} → {b}</Txt>}
          </g>
        ))}
      </Stage>
    );
  }
  return { width, height, captions, Scene };
}

export const variants = {
  reflexive: closure('reflexive'),
  symmetric: closure('symmetric'),
  transitive: closure('transitive'),
};
const { captions, Scene } = variants.reflexive;
export default { width, height, captions, Scene };
