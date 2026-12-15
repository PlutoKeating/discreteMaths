// R2 第 1 节「反函数」：双射 f 的箭头一支支原地掉头（箭头沿箭杆滑到另一端并转过 180°），得到 f⁻¹。
// 掉头回来后，箭头末端滑到「不单也不满」的 f；再掉头时 1 要同时发出两支箭而抖动，3 无箭可发而暗下去。
import React from 'react';
import { C, Node, Roll, Stage, Txt, blend, glide, pop, prog, timeline, useTime } from '../kit.jsx';

const A = ['a', 'b', 'c'];
const B = ['1', '2', '3'];
const F_BIJ = [1, 0, 2]; // a→2, b→1, c→3：card 图 3「双射」
const F_BAD = [0, 0, 1]; // a→1, b→1, c→2：card 图 4「不单也不满」
const AX = 150;
const BX = 420;
const Y = (i) => 100 + i * 90;
const NR = 24;

const CAPTIONS = [
  { dur: 2.6, text: 'f 是双射：a → 2，b → 1，c → 3。' },
  { dur: 4.2, text: '每支箭头原地掉头，就得到 f⁻¹：B 里每个点恰好发出一支箭，f⁻¹ 是 B 到 A 的函数。' },
  { dur: 3.8, text: '掉头回来，换成不单也不满的 f：a、b 都射向 1，3 没被射中。' },
  { dur: 5.6, text: '再掉头：1 要同时指向 a 和 b，3 没有箭可发。f⁻¹ 不是函数，所以只有双射才可逆。' },
];
const T = timeline(CAPTIONS).steps;
const FLIP = 0.9;
const flipAt = [T[1].start + 0.2, T[2].start + 0.1, T[3].start + 0.2];
const RETARGET = T[2].start + 1.2;

const outOf = (f, j) => f.filter((x) => x === j).length; // 掉头后 B 中 j 发出的箭数
const shake = (t, at) => (t > at ? Math.sin((t - at) * 42) * 7 * (1 - prog(t, at, 0.9)) : 0);

// 箭杆固定，箭头沿箭杆从一端滑到另一端，同时转过 180°。f = 0 指向 Q，f = 1 指向 P。
function FlipArrow({ P, Q, f, p = 1, color = C.text, width = 2 }) {
  const dx = Q[0] - P[0];
  const dy = Q[1] - P[1];
  const len = Math.hypot(dx, dy);
  const ux = dx / len;
  const uy = dy / len;
  const s = [P[0] + ux * NR, P[1] + uy * NR];
  const e = [Q[0] - ux * NR, Q[1] - uy * NR];
  if (p <= 0) return null;
  const end = [s[0] + (e[0] - s[0]) * p, s[1] + (e[1] - s[1]) * p];
  const tip = [e[0] + (s[0] - e[0]) * f, e[1] + (s[1] - e[1]) * f];
  const ang = Math.atan2(uy, ux) + Math.PI * f;
  const cx = Math.cos(ang);
  const cy = Math.sin(ang);
  const L = 12;
  const W = 6;
  return (
    <g>
      <line x1={s[0]} y1={s[1]} x2={end[0]} y2={end[1]} style={{ stroke: color, strokeWidth: width, strokeLinecap: 'round' }} />
      <polygon
        points={`${tip[0]},${tip[1]} ${tip[0] - cx * L - cy * W},${tip[1] - cy * L + cx * W} ${tip[0] - cx * L + cy * W},${tip[1] - cy * L - cx * W}`}
        style={{ fill: color, opacity: prog(p, 0.85, 0.15) }}
      />
    </g>
  );
}

function Scene() {
  const t = useTime();
  const flip = (k, i) => glide(t, flipAt[k] + i * 0.18, FLIP);
  const retarget = (i) => glide(t, RETARGET + i * 0.12, 1.0);
  const settled = flipAt[2] + 2 * 0.18 + FLIP;
  const crowd = prog(t, settled, 0.4);
  const label = [
    [-1, 'f'],
    [flipAt[0] + 0.5, 'f⁻¹'],
    [flipAt[1] + 0.5, 'f'],
    [flipAt[2] + 0.5, 'f⁻¹ ?'],
  ];
  let li = 0;
  while (li + 1 < label.length && t >= label[li + 1][0]) li += 1;
  const lp = li === 0 ? 1 : prog(t, label[li][0], 0.4);

  return (
    <Stage width={580} height={370}>
      <Txt x={285} y={30} size={26} weight={500} anchor="end">
        当前：
      </Txt>
      <Roll x={295} y={30} from={li === 0 ? 'f' : label[li - 1][1]} to={label[li][1]} p={lp} size={26} weight={500} anchor="start" color={li === 3 ? C.alert : C.text} />

      {A.map((_, i) => {
        const r = retarget(i);
        const ty = Y(F_BIJ[i]) + (Y(F_BAD[i]) - Y(F_BIJ[i])) * r;
        const f = flip(0, i) - flip(1, i) + flip(2, i);
        const moving = r > 0 && r < 1 && F_BIJ[i] !== F_BAD[i];
        return <FlipArrow key={i} P={[AX, Y(i)]} Q={[BX, ty]} f={f} p={glide(t, 0.3 + i * 0.35, 0.7)} color={moving ? C.alert : C.text} width={moving ? 2.6 : 2} />;
      })}

      {A.map((name, i) => (
        <Node key={name} x={AX} y={Y(i)} r={NR} label={name} size={24} scale={pop(t, 0.05 + i * 0.08)} />
      ))}
      {B.map((name, j) => {
        const n = outOf(F_BAD, j);
        const bad = n === 0 || n > 1 ? crowd : 0;
        const dx = n > 1 ? shake(t, settled) : 0;
        const fill = n > 1 ? blend(C.surface, C.peach, bad) : n === 0 ? blend(C.surface, C.neutral, bad) : C.surface;
        return (
          <g key={name}>
            <Node x={BX + dx} y={Y(j)} r={NR} label={name} size={24} fill={fill} opacity={n === 0 ? 1 - 0.45 * bad : 1} scale={pop(t, 0.15 + j * 0.08)} />
            <Txt x={BX + 44 + (1 - bad) * 10} y={Y(j)} size={22} anchor="start" color={C.alert} opacity={bad}>
              {n === 0 ? '没有输出' : n > 1 ? `${n} 个输出` : ''}
            </Txt>
          </g>
        );
      })}

      <Txt x={AX} y={350} size={22} color={C.gray}>
        A
      </Txt>
      <Txt x={BX} y={350} size={22} color={C.gray}>
        B
      </Txt>
    </Stage>
  );
}

export default { width: 580, height: 370, captions: CAPTIONS, Scene };
