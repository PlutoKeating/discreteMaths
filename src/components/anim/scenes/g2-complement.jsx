// G2 例 6：C₅ 的补图。先描出 K₅ 的 10 对虚线底稿，再让 C₅ 的 5 条边淡出、缺的 5 条同时长出；
// 最后顶点沿直线滑到新位置，五角星解开成一个五边形：补图 ≅ C₅。补图的边与圈的顺序都由代码算出。
import React from 'react';
import { Arrow, C, Node, Roll, Stage, Txt, blend, glide, mix, prog, timeline, useTime } from '../kit.jsx';

const n = 5;
const SUB = ['₁', '₂', '₃', '₄', '₅'];
const name = (i) => `v${SUB[i]}`;
const CX = 185;
const CY = 182;
const R = 128;
const slot = (k) => [CX + R * Math.cos(((-90 + 72 * k) * Math.PI) / 180), CY + R * Math.sin(((-90 + 72 * k) * Math.PI) / 180)];
const NR = 25;
const PAIRS = [];
for (let i = 0; i < n; i += 1) for (let j = i + 1; j < n; j += 1) PAIRS.push([i, j]);
const inC = (i, j) => (j - i + n) % n === 1 || (i - j + n) % n === 1;
const COMP = PAIRS.filter(([i, j]) => !inC(i, j));
// 沿补图走一圈得到顶点顺序
const ORDER = [0];
while (ORDER.length < n) {
  const u = ORDER[ORDER.length - 1];
  const [a, b] = COMP.find(([x, y]) => (x === u || y === u) && !ORDER.includes(x === u ? y : x));
  ORDER.push(a === u ? b : a);
}
const NEWSLOT = Object.fromEntries(ORDER.map((v, k) => [v, k]));
const TOTAL = PAIRS.length;

const CAPTIONS = [
  { dur: 3.4, text: 'C₅：5 个点围成一圈，只连相邻的，5 条边。' },
  { dur: 4.6, text: `5 个点两两之间最多 C(5, 2) = ${TOTAL} 条边（虚线）。C₅ 占了 5 条，剩下 ${COMP.length} 条没连。` },
  { dur: 5.2, text: `取补图：原有的 5 条边淡出，缺的 ${COMP.length} 条同时长出来。补图有 ${TOTAL} − 5 = ${COMP.length} 条边，每个点的度数 4 − 2 = 2。` },
  { dur: 5.8, text: `把顶点挪一挪：补图沿 ${[...ORDER, ORDER[0]].map(name).join(', ')} 又围成一个 5 边形。补图 ≅ C₅，所以 C₅ 是自补图。` },
];
const T = timeline(CAPTIONS).steps;

function Scene() {
  const t = useTime();
  const ghost = prog(t, T[1].start + 0.2, 0.8) * (1 - prog(t, T[3].start, 0.6));
  const swap = glide(t, T[2].start + 0.3, 1.3);
  const settle = prog(t, T[2].start + 1.8, 0.8);
  const move = (v) => glide(t, T[3].start + 0.4 + NEWSLOT[v] * 0.08, 1.4);
  const pos = (v) => {
    const [x0, y0] = slot(v);
    const [x1, y1] = slot(NEWSLOT[v]);
    const p = move(v);
    return [mix(x0, x1, p), mix(y0, y1, p)];
  };
  const panel = (k) => prog(t, T[k].start + 0.3, 0.5);
  const compCount = { from: '0', to: swap > 0 ? String(COMP.length) : '0', p: swap };
  return (
    <Stage width={600} height={360}>
      {PAIRS.map(([i, j]) => {
        const [x1, y1] = pos(i);
        const [x2, y2] = pos(j);
        return <Arrow key={`g${i}${j}`} x1={x1} y1={y1} x2={x2} y2={y2} r1={NR} r2={NR} head={false} dashed color={C.gray} width={1.6} opacity={ghost * 0.8} />;
      })}
      {PAIRS.filter(([i, j]) => inC(i, j)).map(([i, j], k) => {
        const [x1, y1] = pos(i);
        const [x2, y2] = pos(j);
        return (
          <Arrow key={`c${i}${j}`} x1={x1} y1={y1} x2={x2} y2={y2} r1={NR} r2={NR} head={false}
            p={glide(t, 0.3 + k * 0.25, 0.6)} color={C.text} width={2.4} opacity={1 - swap} />
        );
      })}
      {COMP.map(([i, j]) => {
        const [x1, y1] = pos(i);
        const [x2, y2] = pos(j);
        return <Arrow key={`n${i}${j}`} x1={x1} y1={y1} x2={x2} y2={y2} r1={NR} r2={NR} head={false} p={swap} color={blend(C.alert, C.text, settle)} width={2.6} />;
      })}
      {Array.from({ length: n }, (_, v) => {
        const [x, y] = pos(v);
        return <Node key={v} x={x} y={y} r={NR} label={name(v)} size={22} scale={prog(t, v * 0.1, 0.4)} />;
      })}

      <g style={{ opacity: panel(1) }}>
        <Txt x={500} y={96} size={22} color={C.gray} anchor="end">K₅ 共</Txt>
        <Txt x={512} y={96} size={24} weight={500} anchor="start">{TOTAL}</Txt>
      </g>
      <g style={{ opacity: prog(t, 0.6, 0.5) }}>
        <Txt x={500} y={146} size={22} color={C.gray} anchor="end">C₅ 的边</Txt>
        <Txt x={512} y={146} size={24} weight={500} anchor="start" opacity={1 - swap * 0.6}>5</Txt>
      </g>
      <g style={{ opacity: panel(2) }}>
        <Txt x={500} y={196} size={22} color={C.gray} anchor="end">补图的边</Txt>
        <Roll x={512} y={196} from={compCount.from} to={compCount.to} p={compCount.p} size={24} weight={500} anchor="start" color={C.alert} />
        <Txt x={560} y={240 + (1 - settle) * 10} size={22} color={C.gray} anchor="end" opacity={settle}>{`${TOTAL} − 5 = ${COMP.length}`}</Txt>
      </g>
      <Txt x={500} y={300 + (1 - panel(3)) * 10} size={26} weight={500} color={C.inkBlue} opacity={prog(t, T[3].start + 1.8, 0.6)} anchor="middle">
        补图 ≅ C₅
      </Txt>
    </Stage>
  );
}

export default { width: 600, height: 360, captions: CAPTIONS, Scene };
