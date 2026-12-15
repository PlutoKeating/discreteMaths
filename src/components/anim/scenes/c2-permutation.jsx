// C2 开头的例子：从 A、B、C 里选 2 个排第一名、第二名。
// 人一个个飞进座位，坐下一个，下一座的可选数就从 3 滚到 2；坐满的一对缩小飞进右侧清单，共 6 对。
import React from 'react';
import { Box, C, Node, Roll, Stage, Txt, during, glide, mix, pop, prog, timeline, useTime } from '../kit.jsx';

const P = ['A', 'B', 'C'];
const R = 2;
const PAIRS = P.flatMap((x) => P.filter((y) => y !== x).map((y) => [x, y]));
const COUNT = PAIRS.length;

const CAPTIONS = [
  { dur: 4.0, text: `从 A、B、C 里选 ${R} 个人排第一名、第二名。第一名的座位，${P.length} 个人都可以坐。` },
  { dur: 3.8, text: `A 坐进去以后，第二名只能从剩下的 ${P.length - 1} 个人里选：可选数从 ${P.length} 减到 ${P.length - 1}。` },
  { dur: 6.4, text: `一对一对坐满：每个第一名后面跟 ${P.length - 1} 种第二名，一共 ${P.length} × ${P.length - 1} = ${COUNT} 种。` },
  { dur: 4.8, text: `这就是 P(${P.length}, ${R}) = ${COUNT}。一般地 P(n, r) = n(n − 1)⋯(n − r + 1)：每多排一个位置，可选的人少一个。` },
];
const T = timeline(CAPTIONS).steps;

const poolAt = (i) => [80 + i * 90, 70];
const SEAT = [[110, 214], [230, 214]];
const listAt = (k, s) => [450 + s * 54, 40 + k * 48];
const FILL = { A: C.blue, B: C.peach, C: C.yellow };

// 每一轮：第一个人入座、第二个人入座、整对飞进清单
const ROUNDS = PAIRS.map((pair, k) => {
  if (k === 0) return { pair, a: 1.4, b: T[1].start + 0.9, out: T[2].start + 0.1 };
  const s = T[2].start + 0.5 + (k - 1) * 1.05;
  return { pair, a: s, b: s + 0.35, out: s + 0.75 };
});
const FLY = 0.6;

function Flyer({ name, from, seat, slot, at, out, t }) {
  const p = glide(t, at, FLY);
  const q = glide(t, out, 0.7);
  if (p <= 0) return null;
  const x = q > 0 ? mix(seat[0], slot[0], q) : mix(from[0], seat[0], p);
  const y = q > 0 ? mix(seat[1], slot[1], q) - Math.sin(Math.PI * q) * 24 : mix(from[1], seat[1], p) - Math.sin(Math.PI * p) * 40;
  const r = mix(24, 19, q);
  return <Node x={x} y={y} r={r} label={name} size={22} fill={FILL[name]} />;
}

function Scene() {
  const t = useTime();
  const seatsOn = prog(t, 0.3, 0.6);
  const sat = prog(t, ROUNDS[0].a + FLY - 0.1, 0.5);
  const formula = prog(t, T[2].start + 5.6, 0.5);
  const named = prog(t, T[3].start + 0.2, 0.6);

  return (
    <Stage width={600} height={360}>
      {/* 候选的人：本轮坐在第一名上的人变淡，表示第二名不能再选他 */}
      {P.map((name, i) => {
        const dim = Math.max(...ROUNDS.map((r) => (r.pair[0] === name ? during(t, r.a + FLY * 0.6, r.out + 0.3, 0.2) : 0)));
        return <Node key={name} x={poolAt(i)[0]} y={poolAt(i)[1]} r={24} label={name} size={22} fill={FILL[name]} opacity={1 - dim * 0.65} scale={pop(t, 0.1 + i * 0.12)} />;
      })}

      {/* 两个座位与可选数 */}
      {SEAT.map(([x, y], s) => (
        <g key={s} style={{ opacity: seatsOn }}>
          <Box x={x - 34} y={y - 34} w={68} h={68} r={14} fill="none" stroke={C.border} dashed />
          <Txt x={x} y={y + 60} size={22} color={C.gray}>{`第 ${s + 1} 名`}</Txt>
        </g>
      ))}
      <Txt x={SEAT[0][0]} y={146} size={24} weight={500} color={C.inkBlue} opacity={prog(t, 0.9, 0.5)}>{`${P.length} 种`}</Txt>
      <Roll x={SEAT[1][0]} y={146} from={`${P.length} 种`} to={sat > 0 ? `${P.length - 1} 种` : `${P.length} 种`} p={sat} size={24} weight={500} color={sat > 0 ? C.alert : C.inkBlue} opacity={prog(t, 0.9, 0.5)} />
      <Txt x={170} y={146} size={24} weight={500} color={C.gray} opacity={prog(t, 0.9, 0.5)}>×</Txt>

      {ROUNDS.map((r, k) => (
        <g key={k}>
          <Flyer name={r.pair[0]} from={poolAt(P.indexOf(r.pair[0]))} seat={SEAT[0]} slot={listAt(k, 0)} at={r.a} out={r.out} t={t} />
          <Flyer name={r.pair[1]} from={poolAt(P.indexOf(r.pair[1]))} seat={SEAT[1]} slot={listAt(k, 1)} at={r.b} out={r.out + 0.08} t={t} />
          <Txt x={378} y={listAt(k, 0)[1]} size={22} color={C.gray} opacity={prog(t, r.out + 0.5, 0.4)}>{String(k + 1)}</Txt>
        </g>
      ))}

      <Roll x={170} y={326 + (1 - formula) * 10} from={`${P.length} × ${P.length - 1} = ${COUNT}`} to={named > 0 ? `P(${P.length}, ${R}) = ${COUNT}` : `${P.length} × ${P.length - 1} = ${COUNT}`} p={named} size={28} weight={500} opacity={formula} />
    </Stage>
  );
}

export default { width: 600, height: 360, captions: CAPTIONS, Scene };
