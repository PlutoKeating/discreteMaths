// L1「p → q 为什么这样定」：妈妈的承诺。高亮条逐行滑下，每行的 p → q 从 ? 滚成真值（由代码算出），
// 走到「写完作业却没冰淇淋」那一行时高亮条渐变成桃色；最后一道括号沿 p 为 F 的两行描出来。
import React from 'react';
import { Box, C, Roll, Stage, Txt, blend, glide, prog, timeline, useTime } from '../kit.jsx';
import { ROWS2, TF } from './l2-demorgan.jsx';

const imp = (p, q) => !p || q;
const NOTE = ([p, q]) => (!p ? '没违约' : q ? '守约' : '违约');

const CAPTIONS = [
  { dur: 4.6, text: '妈妈说：If you finish your homework, then you can eat the ice-cream。p 是写完作业，q 是给冰淇淋。' },
  { dur: 3.6, text: '作业写完了，冰淇淋也给了：妈妈守约，p → q 为 T。' },
  { dur: 4.2, text: '作业写完了却没给冰淇淋：妈妈违约。这是 p → q 唯一为 F 的一行。' },
  { dur: 4.8, text: '作业没写完：给不给冰淇淋，都没有违背承诺，这两行都为 T。' },
  { dur: 4.6, text: '所以 p 为 F 时，p → q 一律为 T。只有「前真后假」这一种情况算违约。' },
];
const T = timeline(CAPTIONS).steps;
const ROW_AT = [T[1].start + 0.3, T[2].start + 0.3, T[3].start + 0.3, T[3].start + 2.1];

const COL = [120, 260, 400, 520];
const Y0 = 118;
const RH = 50;

function Scene() {
  const t = useTime();
  const enter = prog(t, 0, 0.6);
  const rowsIn = (r) => prog(t, 0.6 + r * 0.18, 0.5);
  const barOn = prog(t, ROW_AT[0] - 0.4, 0.4) * (1 - prog(t, T[4].start + 0.2, 0.6));
  const barY = Y0 + [1, 2, 3].reduce((s, r) => s + glide(t, ROW_AT[r] - 0.55, 0.6), 0) * RH;
  const badFill = glide(t, ROW_AT[1] - 0.2, 0.5) * (1 - glide(t, ROW_AT[2] - 0.55, 0.6));
  const brace = glide(t, T[4].start + 0.3, 0.9);
  const ring = prog(t, T[4].start + 1.2, 0.6);

  return (
    <Stage width={600} height={340}>
      <g style={{ opacity: enter }}>
        {['写完作业 p', '给冰淇淋 q', 'p → q'].map((h, j) => (
          <Txt key={h} x={COL[j]} y={58} size={22} color={j === 2 ? C.text : C.gray} weight={j === 2 ? 500 : 400}>
            {h}
          </Txt>
        ))}
        <line x1={50} y1={84} x2={570} y2={84} style={{ stroke: C.border, strokeWidth: 1.5 }} />
      </g>
      <rect x={46} y={barY - RH / 2 + 3} width={528} height={RH - 6} rx={12} style={{ fill: blend(C.yellow, C.peach, badFill), opacity: barOn }} />

      {ROWS2.map(([p, q], r) => {
        const y = Y0 + r * RH;
        const v = prog(t, ROW_AT[r] + 0.25, 0.5);
        const note = prog(t, ROW_AT[r] + 0.6, 0.5);
        const val = imp(p, q);
        return (
          <g key={r} style={{ opacity: rowsIn(r) }}>
            <Txt x={COL[0]} y={y} size={24}>{TF(p)}</Txt>
            <Txt x={COL[1]} y={y} size={24}>{TF(q)}</Txt>
            <Roll x={COL[2]} y={y} from="?" to={TF(val)} p={v} size={26} weight={500} color={val ? C.text : C.alert} />
            <Txt x={COL[3] - (1 - note) * 14} y={y} size={22} color={val ? (p ? C.inkBlue : C.gray) : C.alert} opacity={note}>
              {NOTE([p, q])}
            </Txt>
          </g>
        );
      })}

      {/* p 为 F 的两行：左侧括号从上往下描出，结果列一起圈住 */}
      <path
        d={`M 82 ${Y0 + 2 * RH - 18} Q 66 ${Y0 + 2 * RH - 18} 66 ${Y0 + 2.5 * RH} Q 66 ${Y0 + 3 * RH + 18} 82 ${Y0 + 3 * RH + 18}`}
        pathLength={1}
        style={{ fill: 'none', stroke: C.inkBlue, strokeWidth: 2.4, strokeDasharray: `${brace} 1`, opacity: brace > 0 ? 1 : 0 }}
      />
      <Box x={COL[2] - 30} y={Y0 + 2 * RH - 20} w={60} h={RH + 40} r={14} fill="none" stroke={C.inkBlue} strokeWidth={2} opacity={ring} scale={0.9 + 0.1 * ring} />
      <Txt x={COL[2]} y={Y0 + 4 * RH - 4 + (1 - ring) * 10} size={22} color={C.inkBlue} opacity={ring}>
        p 为 F ⇒ 一律 T
      </Txt>
    </Stage>
  );
}

export default { width: 600, height: 340, captions: CAPTIONS, Scene };
