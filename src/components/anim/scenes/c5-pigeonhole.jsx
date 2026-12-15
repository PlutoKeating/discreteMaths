// C5 开头的袜子：两种颜色当 2 个盒子。前两只一黑一白各进一个盒子；第 3 只悬在上面，
// 两条虚线分别指向两个盒子，两个盒子都已经有一只了，它落下去，落进的那个盒子变成两只。
import React from 'react';
import { Arrow, Box, C, Roll, Stage, Txt, blend, glide, mix, pop, prog, timeline, useTime } from '../kit.jsx';

const COLORS = ['黑', '白'];
const K = COLORS.length;
const DRAWS = [0, 1, 0]; // 摸出的袜子颜色：最坏情况先各来一只，第 K + 1 只随便
const N = DRAWS.length;

const CAPTIONS = [
  { dur: 4.2, text: `抽屉里只有黑、白两种袜子。把 ${K} 种颜色看成 ${K} 个盒子，摸出来的袜子按颜色放进对应的盒子。` },
  { dur: 4.4, text: '运气最差：第 1 只黑，第 2 只白。每个盒子各一只，还没有两只同色。' },
  { dur: 5.2, text: `第 ${N} 只悬在上面：不管它是什么颜色，${K} 个盒子都已经有一只了。它落进哪个盒子，哪个盒子就有两只。` },
  { dur: 4.6, text: `k 个盒子、k + 1 个物体：假如每盒至多 1 个，总数至多 k 个，矛盾。所以必有一盒至少 2 个。` },
];
const T = timeline(CAPTIONS).steps;

const BOX_X = [190, 410];
const BOX_Y = 230;
const SRC = [300, 40];
const HOVER = [300, 104];
const fillOf = (c) => (c === 0 ? C.neutral : C.surface);

function Sock({ x, y, c, s = 1 }) {
  return (
    <g style={{ translate: `${x}px ${y}px`, scale: String(s) }}>
      <path d="M -10 -24 L 8 -24 L 8 6 Q 8 18 22 18 L 22 26 L -2 26 Q -10 26 -10 14 Z" style={{ fill: fillOf(c), stroke: C.text, strokeWidth: 1.8, strokeLinejoin: 'round' }} />
    </g>
  );
}

function Scene() {
  const t = useTime();
  const boxOn = prog(t, 0.3, 0.6);
  const dropAt = [T[1].start + 0.3, T[1].start + 1.6];
  const hoverAt = T[2].start + 0.2;
  const guide = prog(t, T[2].start + 1.0, 0.8);
  const fall = glide(t, T[2].start + 3.0, 0.9);
  const landed = prog(t, T[2].start + 3.7, 0.5);
  const proof = prog(t, T[3].start + 0.3, 0.6);

  const slot = (b, k) => [BOX_X[b] - 22 + k * 44, BOX_Y + 8];
  const placed = (i) => DRAWS.slice(0, i).filter((c) => c === DRAWS[i]).length;
  const count = (b) => DRAWS.filter((c, i) => c === b && (i < 2 ? t >= dropAt[i] + 0.8 : landed > 0)).length;

  return (
    <Stage width={600} height={340}>
      {COLORS.map((name, b) => (
        <g key={name} style={{ opacity: boxOn }}>
          <Box x={BOX_X[b] - 70} y={BOX_Y - 44} w={140} h={92} r={14} fill={b === 0 && landed > 0 ? blend(C.surface, C.peach, landed) : C.surface} stroke={b === 0 ? blend(C.border, C.alert, landed) : C.border} strokeWidth={b === 0 ? 1.5 + landed : 1.5} />
          <Txt x={BOX_X[b]} y={BOX_Y + 72} size={22} color={C.gray}>{`${name}色盒`}</Txt>
          <Roll x={BOX_X[b] + (b === 0 ? -100 : 100)} y={BOX_Y} from={String(Math.max(0, count(b) - 1))} to={String(count(b))} p={count(b) === 2 ? landed : 1} size={30} weight={500} color={count(b) === 2 ? C.alert : C.text} opacity={count(b) > 0 ? 1 : 0.35} />
        </g>
      ))}

      {/* 第 N 只的两条可能去向 */}
      {BOX_X.map((x, b) => (
        <Arrow key={b} x1={HOVER[0]} y1={HOVER[1]} x2={x} y2={BOX_Y - 50} r1={34} p={guide} color={C.gray} dashed opacity={1 - fall} />
      ))}

      {DRAWS.map((c, i) => {
        const [tx, ty] = slot(c, placed(i));
        let x;
        let y;
        if (i < N - 1) {
          const p = glide(t, dropAt[i], 0.9);
          x = mix(SRC[0], tx, p);
          y = mix(SRC[1], ty, p) - Math.sin(Math.PI * p) * 30;
          return <Sock key={i} x={x} y={y} c={c} s={pop(t, dropAt[i] - 0.25)} />;
        }
        const h = glide(t, hoverAt, 0.8);
        const bob = Math.sin((t - hoverAt) * 3) * 4 * (1 - fall) * (h >= 1 ? 1 : 0);
        x = mix(mix(SRC[0], HOVER[0], h), tx, fall);
        y = mix(mix(SRC[1], HOVER[1], h), ty, fall) + bob;
        return (
          <g key={i}>
            <Sock x={x} y={y} c={c} s={pop(t, hoverAt - 0.25)} />
            <Txt x={HOVER[0] + 60} y={HOVER[1]} size={22} color={C.alert} anchor="start" opacity={guide * (1 - fall)}>
              {`第 ${N} 只`}
            </Txt>
          </g>
        );
      })}

      <Txt x={300} y={34 + (1 - proof) * 10} size={24} weight={500} opacity={proof}>
        {`${N} 只袜子 > ${K} 种颜色 ⇒ 必有两只同色`}
      </Txt>
    </Stage>
  );
}

export default { width: 600, height: 340, captions: CAPTIONS, Scene };
