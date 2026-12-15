// C6 开头的楼梯：先让一个点按 1 + 2 + 1 + 1 跳上 5 级；再看最后一步只有两种来路（从第 4 级迈 1、从第 3 级迈 2），
// 两段楼梯分别染色缩成 a₄、a₃；最后表格里每一项由前两项滑下来相加，数字滚动到 a₅ = 8。
import React from 'react';
import { Arrow, C, Roll, Stage, Txt, blend, glide, mix, pop, prog, timeline, useTime } from '../kit.jsx';

const N = 5;
const SUB = ['₀', '₁', '₂', '₃', '₄', '₅', '₆'];
// 递推求值，并用枚举核对
const A = [0, 1, 2];
for (let n = 3; n <= N; n += 1) A[n] = A[n - 1] + A[n - 2];
function walks(n) {
  if (n === 0) return 1;
  return walks(n - 1) + (n >= 2 ? walks(n - 2) : 0);
}
if (walks(N) !== A[N]) throw new Error('stairs count mismatch');
const ROUTE = [1, 2, 1, 1];

const CAPTIONS = [
  { dur: 5.0, text: `上 ${N} 级楼梯，每步迈 1 级或 2 级。比如 ${ROUTE.join(' + ')} 就是一种走法。级数一多就数不过来。` },
  { dur: 5.4, text: `换个问法：站在第 ${N} 级，最后一步从哪来？只有两种：从第 ${N - 1} 级迈 1 级，或从第 ${N - 2} 级迈 2 级。` },
  { dur: 5.2, text: `走到第 ${N - 1} 级有 a${SUB[N - 1]} 种走法，走到第 ${N - 2} 级有 a${SUB[N - 2]} 种。两类不重叠、不遗漏：a${SUB[N]} = a${SUB[N - 1]} + a${SUB[N - 2]}。` },
  { dur: 1.4 + (N - 2) * 1.6 + 1.2, text: `从 a₁ = ${A[1]}、a₂ = ${A[2]} 往上算：每一项都是前两项滑下来相加，${A.slice(3, N + 1).join('、')}。` },
];
const T = timeline(CAPTIONS).steps;

const GROUND = 240;
const STEP_W = 58;
const STEP_H = 34;
const stepTop = (i) => GROUND - i * STEP_H;
const stepX0 = (i) => 40 + i * STEP_W;
const stand = (i) => [stepX0(i) + STEP_W / 2, stepTop(i) - 12];
const cellX = (n) => 70 + (n - 1) * 116;
const CELL_Y = 304;
const SUM_AT = (n) => T[3].start + 0.6 + (n - 3) * 1.6;

function Scene() {
  const t = useTime();
  const stairOn = prog(t, 0.2, 0.6);
  // 1 + 2 + 1 + 1 的跳跃
  const hops = [];
  {
    let at = 0;
    ROUTE.forEach((d, k) => {
      hops.push({ from: at, to: at + d, start: 1.0 + k * 0.85 });
      at += d;
    });
  }
  let [dx, dy] = stand(0);
  hops.forEach(({ from, to, start }) => {
    const p = glide(t, start, 0.6);
    if (p <= 0) return;
    const [x0, y0] = stand(from);
    const [x1, y1] = stand(to);
    dx = mix(x0, x1, p);
    dy = mix(y0, y1, p) - Math.sin(Math.PI * p) * (to - from) * 26;
  });
  const dotOut = prog(t, T[1].start - 0.2, 0.5);
  const choice = prog(t, T[1].start + 0.6, 0.8);
  const tintA = prog(t, T[2].start + 0.2, 0.6);
  const tintB = prog(t, T[2].start + 1.0, 0.6);
  const eq = prog(t, T[2].start + 2.4, 0.6);

  return (
    <Stage width={600} height={350}>
      {/* 楼梯：第 1…N−2 级染黄（a₃ 的范围），第 N−1 级多加一层蓝（a₄ 的范围） */}
      <g style={{ opacity: stairOn }}>
        <line x1={20} y1={GROUND} x2={stepX0(N + 1)} y2={GROUND} style={{ stroke: C.text, strokeWidth: 2 }} />
        {Array.from({ length: N }, (_, k) => {
          const i = k + 1;
          const inB = i <= N - 2;
          const inA = i <= N - 1;
          const fill = blend(blend(C.surface, C.blue, inA ? tintA : 0), C.yellow, inB ? tintB * 0.8 : 0);
          return (
            <g key={i}>
              <rect x={stepX0(i)} y={stepTop(i)} width={STEP_W} height={GROUND - stepTop(i)} style={{ fill, stroke: C.text, strokeWidth: 1.5 }} />
              <Txt x={stepX0(i) + STEP_W / 2} y={GROUND - 16} size={22} color={C.gray}>{String(i)}</Txt>
            </g>
          );
        })}
      </g>

      <circle cx={dx} cy={dy} r={10} style={{ fill: C.alert, opacity: (1 - dotOut) * pop(t, 0.8) }} />

      {/* 最后一步的两种来路 */}
      <Arrow x1={stand(N - 1)[0]} y1={stand(N - 1)[1] - 6} x2={stand(N)[0] - 8} y2={stand(N)[1] - 6} bend={22} p={choice} color={C.inkBlue} width={2.6} />
      <Arrow x1={stand(N - 2)[0]} y1={stand(N - 2)[1] - 6} x2={stand(N)[0] + 12} y2={stand(N)[1] - 10} bend={80} p={glide(t, T[1].start + 1.6, 0.9)} color={C.inkYellow} width={2.6} />
      <Txt x={stand(N)[0] + 58} y={stand(N)[1] - 2} size={22} color={C.inkBlue} opacity={choice} anchor="start">+1 级</Txt>
      <Txt x={stand(N - 2)[0] - 10} y={stand(N - 2)[1] - 88} size={22} color={C.inkYellow} opacity={prog(t, T[1].start + 2.3, 0.5)}>+2 级</Txt>

      <Txt x={420} y={150} size={24} weight={500} opacity={tintA} color={C.inkBlue} anchor="start">{`a${SUB[N - 1]} 种`}</Txt>
      <Txt x={420} y={188} size={24} weight={500} opacity={tintB} color={C.inkYellow} anchor="start">{`a${SUB[N - 2]} 种`}</Txt>
      <Txt x={420} y={228} size={24} weight={500} anchor="start" color={C.alert} opacity={eq}>
        {`a${SUB[N]} = a${SUB[N - 1]} + a${SUB[N - 2]}`}
      </Txt>

      {/* 逐项求值 */}
      {Array.from({ length: N }, (_, k) => {
        const n = k + 1;
        const on = n <= 2 ? prog(t, T[3].start + 0.1 + k * 0.2, 0.5) : prog(t, SUM_AT(n), 0.4);
        const settle = n <= 2 ? 1 : prog(t, SUM_AT(n) + 0.75, 0.45);
        return (
          <g key={n} style={{ opacity: on }}>
            <Txt x={cellX(n)} y={CELL_Y - 30} size={22} color={C.gray}>{`a${SUB[n]}`}</Txt>
            <Roll x={cellX(n)} y={CELL_Y + 4} from="?" to={settle > 0 ? String(A[n]) : '?'} p={settle} size={30} weight={500} color={n === N ? C.alert : C.text} />
          </g>
        );
      })}
      {/* 前两项的副本滑到新的一格里合成和 */}
      {Array.from({ length: N - 2 }, (_, k) => {
        const n = k + 3;
        const p = glide(t, SUM_AT(n), 0.8);
        const fade = 1 - prog(t, SUM_AT(n) + 0.7, 0.3);
        if (p <= 0 || fade <= 0) return null;
        return [n - 1, n - 2].map((m) => (
          <Txt key={`${n}-${m}`} x={mix(cellX(m), cellX(n), p)} y={CELL_Y + 4 - Math.sin(Math.PI * p) * (m === n - 1 ? 22 : 40)} size={30} weight={500} color={m === n - 1 ? C.inkBlue : C.inkYellow} opacity={fade}>
            {String(A[m])}
          </Txt>
        ));
      })}
    </Stage>
  );
}

export default { width: 600, height: 350, captions: CAPTIONS, Scene };
