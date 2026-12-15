// R7 开头的例子：A = {1,…,6}，a R b 当且仅当 a、b 除以 3 的余数相同。
// 每个数先亮出余数标签 → 同余数的数被吸到一起 → 每堆圈成一块（等价类）→ 两刀切开 A，三块散开（划分）
// → 块内补上自环和来回箭头，得到等价关系本身。分组由代码按余数算出。
import React from 'react';
import { Arrow, Box, C, Loop, Node, Roll, Stage, Txt, blend, glide, mix, pop, prog, timeline, useTime } from '../kit.jsx';

const A = [1, 2, 3, 4, 5, 6];
const M = 3;
const f = (x) => x % M;
// 按「最小元素」排序的等价类
const CLASSES = [...new Set(A.map(f))]
  .map((r) => A.filter((x) => f(x) === r))
  .sort((a, b) => a[0] - b[0]);
const classOf = (x) => CLASSES.findIndex((c) => c.includes(x));
const setStr = (c) => `{${c.join(',')}}`;
const FILL = [C.blue, C.purple, C.peach];

const CAPTIONS = [
  { dur: 4, text: `A = {1,…,6}，a R b 当且仅当 a、b 除以 ${M} 的余数相同。先给每个数算出余数，这就是它的属性值。` },
  { dur: 3.6, text: '余数相同的互相吸引：同类的数滑到一起。' },
  { dur: 4.6, text: `每一堆圈成一块，就是一个等价类：${CLASSES.map((c) => `[${c[0]}] = ${c.length > 1 ? `[${c[1]}] = ` : ''}${setStr(c)}`).join('，')}。` },
  { dur: 4.8, text: '两刀切开 A：三块都非空、互不重叠、并起来正好是 A。每个数恰好在一块里，这就是划分 A/R。' },
  { dur: 5, text: '反过来，规定同一块里的元素两两有关系（包括自己和自己），得到的正是这个等价关系。' },
];
const T = timeline(CAPTIONS).steps;

const NR = 24;
const START = { 1: [110, 116], 2: [150, 230], 3: [430, 226], 4: [262, 106], 5: [320, 218], 6: [490, 116] };
const BC = [110, 300, 490];
const SPREAD = [-12, 0, 12];
const NODE_Y = 170;
const target = (x) => {
  const c = classOf(x);
  const k = CLASSES[c].indexOf(x);
  const n = CLASSES[c].length;
  return [BC[c] + (k - (n - 1) / 2) * 92, NODE_Y];
};
const CUTS = [(BC[0] + BC[1]) / 2, (BC[1] + BC[2]) / 2];

function Scene() {
  const t = useTime();
  const boxOn = prog(t, 0.1, 0.6);
  const cut = (k) => glide(t, T[3].start + 0.3 + k * 0.4, 0.9);
  const spread = glide(t, T[3].start + 1.4, 1.2);
  const aGone = prog(t, T[3].start + 1.4, 0.9);
  const rel = (c) => T[4].start + 0.3 + c * 0.7;

  const posOf = (x) => {
    const c = classOf(x);
    const p = glide(t, T[1].start + 0.2 + classOf(x) * 0.25 + (x > M ? 0.12 : 0), 1.3);
    const [tx, ty] = target(x);
    const [sx, sy] = START[x];
    return [mix(sx, tx, p) + SPREAD[c] * spread, mix(sy, ty, p) - Math.sin(Math.PI * p) * 18];
  };

  return (
    <Stage width={600} height={340}>
      <Box x={16} y={56} w={568} h={240} r={18} fill="none" stroke={C.text} strokeWidth={1.6} opacity={boxOn * (1 - aGone)} />
      <Txt x={36} y={34} size={24} weight={500} opacity={boxOn * (1 - aGone)}>A</Txt>

      {CLASSES.map((cl, c) => {
        const at = T[2].start + 0.3 + c * 0.35;
        const p = prog(t, at, 0.7);
        const w = 92 * (cl.length - 1) + 88;
        return (
          <g key={c}>
            <Box x={BC[c] - w / 2 + SPREAD[c] * spread} y={100} w={w} h={146} r={28} fill={FILL[c]} stroke={C.border} opacity={p * 0.9} scale={0.75 + 0.25 * p} />
            <Txt x={BC[c] + SPREAD[c] * spread} y={272 + (1 - p) * 10} size={22} opacity={p}>{`[${cl[0]}] = ${setStr(cl)}`}</Txt>
          </g>
        );
      })}

      {/* 两刀：从上往下切 */}
      {CUTS.map((x, k) => (
        <line key={k} x1={x} y1={44} x2={x} y2={mix(44, 306, cut(k))} style={{ stroke: C.alert, strokeWidth: 2.4, strokeDasharray: '8 6', opacity: cut(k) > 0 ? 1 - aGone * 0.6 : 0 }} />
      ))}

      {/* 块内的关系：自环 + 来回箭头 */}
      {CLASSES.map((cl, c) => (
        <g key={`r${c}`}>
          {cl.map((x) => {
            const [px, py] = posOf(x);
            return <Loop key={x} x={px} y={py} r={NR} angle={-90} p={prog(t, rel(c), 0.6)} color={C.text} width={2} />;
          })}
          {cl.flatMap((x) =>
            cl.filter((y) => y !== x).map((y) => {
              const [x1, y1] = posOf(x);
              const [x2, y2] = posOf(y);
              return <Arrow key={`${x}${y}`} x1={x1} y1={y1} x2={x2} y2={y2} r1={NR} r2={NR} bend={12} p={prog(t, rel(c) + 0.25, 0.6)} width={2} />;
            })
          )}
        </g>
      ))}

      {A.map((x, n) => {
        const [px, py] = posOf(x);
        const c = classOf(x);
        const tag = prog(t, 0.9 + n * 0.32, 0.45);
        return (
          <g key={x}>
            <g style={{ opacity: tag, translate: `${px}px ${py + 44}px`, scale: String(0.7 + 0.3 * tag) }}>
              <rect x={-32} y={-16} width={64} height={32} rx={16} style={{ fill: blend(C.neutral, FILL[c], tag) }} />
              <Txt x={-12} y={1} size={22} color={C.gray}>余</Txt>
              <Roll x={14} y={1} from="?" to={String(f(x))} p={prog(t, 1.1 + n * 0.32, 0.4)} size={22} weight={500} />
            </g>
            <Node x={px} y={py} r={NR} label={x} size={24} scale={pop(t, 0.2 + n * 0.08)} />
          </g>
        );
      })}
    </Stage>
  );
}

export default { width: 600, height: 340, captions: CAPTIONS, Scene };
