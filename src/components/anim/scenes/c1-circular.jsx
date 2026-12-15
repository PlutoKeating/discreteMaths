// C1 除法原理：圆桌。4 个人的一排弯成一圈，整桌连转三次，从顶上的座位顺时针读出 4 种不同的一排，
// 它们是同一种圆桌坐法，所以 4! 种一排要除以 4。
import React from 'react';
import { C, Node, Roll, Stage, Txt, glide, mix, pop, prog, timeline, useTime } from '../kit.jsx';

const P = ['A', 'B', 'C', 'D'];
const N = P.length;
const fact = (n) => (n <= 1 ? 1 : n * fact(n - 1));
// 枚举全部一排，按「旋转后相同」归类，数出圆桌坐法
function perms(a) {
  if (a.length <= 1) return [a];
  return a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((r) => [x, ...r]));
}
const ROWS = perms(P).map((r) => r.join(''));
const canon = (s) => [...Array(s.length)].map((_, k) => s.slice(k) + s.slice(0, k)).sort()[0];
const CIRCLES = new Set(ROWS.map(canon)).size;
const ROT = P.map((_, k) => {
  // 转 k 个座位后，从顶上顺时针读到的一排
  const out = [];
  for (let s = 0; s < N; s += 1) out.push(P[(s - k + N * 2) % N]);
  return out.join('');
});

const CAPTIONS = [
  { dur: 3.8, text: `${N} 个人坐成一排，有 ${N}! = ${ROWS.length} 种坐法，ABCD 是其中一种。` },
  { dur: 3.6, text: '把这一排弯成一圈围着圆桌坐。从最上面的座位起顺时针读，还是 ABCD。' },
  { dur: 6.4, text: `整桌一起转一个座位，读出来依次是 ${ROT.slice(1).join('、')}。一排变了，每个人的左右邻居都没变。` },
  { dur: 5.4, text: `每种圆桌坐法在 ${ROWS.length} 里被数了 ${N} 次：${ROWS.length} ÷ ${N} = ${CIRCLES} = (${N} − 1)!。例 2 的 6 个人同理，6! ÷ 6 = ${fact(6) / 6}。` },
];
const T = timeline(CAPTIONS).steps;

const TC = [190, 190];
const SEAT_R = 108;
const ROW_Y = 190;
const rowX = (i) => 70 + i * 80;
const seat = (a) => [TC[0] + Math.cos(a) * SEAT_R, TC[1] + Math.sin(a) * SEAT_R];
const ROT_AT = (k) => T[2].start + 0.3 + (k - 1) * 1.8;

function Scene() {
  const t = useTime();
  const bend = glide(t, T[1].start + 0.1, 1.5);
  let turns = 0;
  for (let k = 1; k < N; k += 1) turns += glide(t, ROT_AT(k), 1.1);
  const tableOn = prog(t, T[1].start + 0.4, 0.8);
  const listed = ROT.filter((_, k) => t >= (k === 0 ? T[1].start + 1.4 : ROT_AT(k) + 0.9)).length;
  const divide = prog(t, T[3].start + 0.3, 0.6);

  return (
    <Stage width={600} height={360}>
      {/* 圆桌 */}
      <circle cx={TC[0]} cy={TC[1]} r={64} style={{ fill: C.beige, stroke: C.border, strokeWidth: 1.5, opacity: tableOn, scale: String(0.6 + 0.4 * tableOn), transformBox: 'fill-box', transformOrigin: 'center' }} />
      {/* 顺时针读的起点与方向 */}
      <g style={{ opacity: prog(t, T[1].start + 1.2, 0.5) }}>
        <path d={`M ${TC[0] + 22} ${TC[1] - 40} A 46 46 0 0 1 ${TC[0] + 40} ${TC[1] - 22}`} style={{ fill: 'none', stroke: C.gray, strokeWidth: 2 }} />
        <polygon points={`${TC[0] + 44},${TC[1] - 14} ${TC[0] + 46},${TC[1] - 28} ${TC[0] + 34},${TC[1] - 22}`} style={{ fill: C.gray }} />
        <Txt x={TC[0]} y={TC[1] + 2} size={22} color={C.gray}>读</Txt>
        <polygon points={`${TC[0] - 9},${TC[1] - SEAT_R - 44} ${TC[0] + 9},${TC[1] - SEAT_R - 44} ${TC[0]},${TC[1] - SEAT_R - 32}`} style={{ fill: C.alert }} />
      </g>

      {P.map((name, i) => {
        // 一排 → 一圈：沿着从直线到圆周的插值走；之后整体按 turns 转
        const a = -Math.PI / 2 + ((i + turns) * 2 * Math.PI) / N;
        const [cx, cy] = seat(a);
        const x = mix(rowX(i), cx, bend);
        const y = mix(ROW_Y, cy, bend) - Math.sin(Math.PI * bend) * 30;
        return <Node key={name} x={x} y={y} r={24} label={name} size={24} fill={[C.blue, C.peach, C.yellow, C.purple][i]} scale={pop(t, 0.2 + i * 0.15)} />;
      })}

      {/* 每转一次，读出的一排滑进右侧列表 */}
      {ROT.map((s, k) => {
        const at = k === 0 ? T[1].start + 1.4 : ROT_AT(k) + 0.9;
        const p = prog(t, at, 0.6);
        return (
          <Txt key={s} x={470 - (1 - p) * 40} y={62 + k * 46} size={26} weight={500} opacity={p} color={k === listed - 1 && divide === 0 ? C.alert : C.text}>
            {s.split('').join(' ')}
          </Txt>
        );
      })}
      <path
        d={`M 530 ${46} Q 548 ${46} 548 ${62} L 548 ${62 + 3 * 46} Q 548 ${78 + 3 * 46} 530 ${78 + 3 * 46}`}
        pathLength={1}
        style={{ fill: 'none', stroke: C.alert, strokeWidth: 2.2, strokeDasharray: `${divide} 1`, opacity: divide > 0 ? 1 : 0 }}
      />
      <Txt x={470} y={268 + (1 - divide) * 10} size={22} color={C.alert} opacity={divide}>同一种圆桌坐法</Txt>

      <Txt x={150} y={40} size={26} weight={500} opacity={prog(t, 0.6, 0.5) * (1 - prog(t, T[1].start, 0.5))}>
        {`一排：${N}! = ${ROWS.length} 种`}
      </Txt>
      <Roll x={470} y={322} from={`${N}! = ${ROWS.length}`} to={divide > 0 ? `${ROWS.length} ÷ ${N} = ${CIRCLES}` : `${N}! = ${ROWS.length}`} p={prog(t, T[3].start + 0.8, 0.6)} size={28} weight={500} opacity={prog(t, T[1].start + 0.6, 0.5)} />
    </Stage>
  );
}

export default { width: 600, height: 360, captions: CAPTIONS, Scene };
