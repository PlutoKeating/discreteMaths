// L1「条件句的三个变形」：原命题 p → q 复制三份飞到右边，分别对调、加 ¬、既对调又加 ¬；
// 高亮条逐行算出四列真值（代码计算），再让一个框带着原命题这一列滑过去逐列比对。
import React from 'react';
import { Box, C, Roll, Stage, Txt, blend, glide, prog, timeline, useTime } from '../kit.jsx';
import { Morph, ROWS2, TF, layout } from './l2-demorgan.jsx';

const imp = (a, b) => !a || b;
const FNS = [(p, q) => imp(p, q), (p, q) => imp(q, p), (p, q) => imp(!p, !q), (p, q) => imp(!q, !p)];
const VAL = FNS.map((f) => ROWS2.map(([p, q]) => f(p, q)));
const SAME = VAL.map((col) => col.map((v, r) => v === VAL[0][r]));

const CAPTIONS = [
  { dur: 4, text: '原命题 If it rains, the floor is wet：p 是下雨，q 是地湿，写成 p → q。' },
  { dur: 4, text: '逆命题 converse：前后对调，得到 q → p。' },
  { dur: 4, text: '否命题 inverse：位置不动，两边各加一个 ¬，得到 ¬p → ¬q。' },
  { dur: 4.4, text: '逆否命题 contrapositive：既对调又加 ¬，得到 ¬q → ¬p。' },
  { dur: 5, text: '高亮条逐行往下，把四种赋值下每个式子的真值算出来。' },
  { dur: 6.4, text: '拿原命题这一列逐列去比：逆命题、否命题各有两行不同；逆否命题四行全同，只有它与原命题等价。' },
  { dur: 4.6, text: '再看中间两列：逆命题与否命题的真值完全相同，它们互相等价。' },
];
const T = timeline(CAPTIONS).steps;

const COL = [190, 310, 430, 550];
const FY = 88;
const NAMES = ['原命题', '逆命题', '否命题', '逆否命题'];
const line = (k, j, text) => ({ k, x: COL[j], y: FY, text, size: 26 });
const O = line('O', 0, 'op:p oa:→ oq:q');
const F = [
  [O],
  [O, line('V1', 1, 'ap:p^op aa:→^oa aq:q^oq')],
  [O, line('V1', 1, 'aq:q aa:→ ap:p')],
  [O, line('V1', 1, 'aq:q aa:→ ap:p'), line('V2', 2, 'bp:p^op ba:→^oa bq:q^oq')],
  [O, line('V1', 1, 'aq:q aa:→ ap:p'), line('V2', 2, 'b1:¬* bp:p ba:→ b2:¬* bq:q')],
  [O, line('V1', 1, 'aq:q aa:→ ap:p'), line('V2', 2, 'b1:¬ bp:p ba:→ b2:¬ bq:q'), line('V3', 3, 'cp:p^op ca:→^oa cq:q^oq')],
  [O, line('V1', 1, 'aq:q aa:→ ap:p'), line('V2', 2, 'b1:¬ bp:p ba:→ b2:¬ bq:q'), line('V3', 3, 'c1:¬* cq:q ca:→ c2:¬* cp:p')],
].map(layout);
const STEPS = [
  { at: T[1].start + 0.2, dur: 1 },
  { at: T[1].start + 1.3, dur: 1.1 },
  { at: T[2].start + 0.2, dur: 1 },
  { at: T[2].start + 1.3, dur: 1 },
  { at: T[3].start + 0.2, dur: 1 },
  { at: T[3].start + 1.3, dur: 1.2 },
];
const BORN = [0, STEPS[0].at, STEPS[2].at, STEPS[4].at];

const Y0 = 150;
const RH = 44;
const SCAN = T[4].start + 0.2;
const ROW_DT = 1.05;
const CMP = [T[5].start + 0.3, T[5].start + 1.9, T[5].start + 3.5];

function Scene() {
  const t = useTime();
  const enter = prog(t, 0, 0.6);
  const barOn = prog(t, SCAN - 0.3, 0.4) * (1 - prog(t, SCAN + 4 * ROW_DT, 0.5));
  const barY = Y0 + [1, 2, 3].reduce((s, r) => s + glide(t, SCAN + r * ROW_DT - 0.2, 0.55), 0) * RH;
  // 比对框：从原命题列依次滑到第 1、2、3 列
  const fx = COL[0] + CMP.reduce((s, at, i) => s + glide(t, at, 0.9) * (COL[i + 1] - COL[i]), 0);
  const frameOn = prog(t, CMP[0] - 0.3, 0.4) * (1 - prog(t, T[6].start + 0.1, 0.5));
  const pair = prog(t, T[6].start + 0.3, 0.7);
  const tableOn = prog(t, SCAN - 0.6, 0.6);

  return (
    <Stage width={640} height={380}>
      <Morph frames={F} steps={STEPS} t={t} opacity={enter} />
      {NAMES.map((n, j) => (
        <Txt key={n} x={COL[j]} y={42 + (1 - prog(t, BORN[j], 0.7)) * 10} size={22} color={C.gray} opacity={j === 0 ? enter : prog(t, BORN[j], 0.7)}>
          {n}
        </Txt>
      ))}
      <g style={{ opacity: tableOn }}>
        <rect x={28} y={barY - RH / 2 + 3} width={584} height={RH - 6} rx={10} style={{ fill: C.yellow, opacity: barOn }} />
        <Txt x={52} y={FY} size={24} color={C.gray}>p</Txt>
        <Txt x={92} y={FY} size={24} color={C.gray}>q</Txt>
        <line x1={28} y1={FY + 30} x2={612} y2={FY + 30} style={{ stroke: C.border, strokeWidth: 1.5 }} />
        {ROWS2.map(([p, q], r) => (
          <g key={r}>
            <Txt x={52} y={Y0 + r * RH} size={22}>{TF(p)}</Txt>
            <Txt x={92} y={Y0 + r * RH} size={22}>{TF(q)}</Txt>
          </g>
        ))}
      </g>

      {VAL.map((col, j) =>
        col.map((v, r) => {
          const y = Y0 + r * RH;
          const p = prog(t, SCAN + r * ROW_DT + j * 0.12, 0.4);
          const judged = j > 0 ? prog(t, CMP[j - 1] + 0.7, 0.4) : 0;
          const fill = SAME[j][r] ? C.blue : C.peach;
          const pairHi = (j === 1 || j === 2) ? pair : 0;
          return (
            <g key={`${j}${r}`}>
              <Box x={COL[j] - 24} y={y - 17} w={48} h={34} r={8} fill={blend(fill, C.purple, pairHi)} stroke="none" opacity={judged} scale={0.8 + 0.2 * judged} />
              <Roll x={COL[j]} y={y} from="?" to={TF(v)} p={p} size={22} weight={500} color={j > 0 && !SAME[j][r] && judged > 0.5 ? C.alert : C.text} opacity={(0.4 + 0.6 * p) * tableOn} />
            </g>
          );
        })
      )}
      <rect x={fx - 34} y={Y0 - 26} width={68} height={4 * RH + 8} rx={12} style={{ fill: 'none', stroke: C.text, strokeWidth: 2, opacity: frameOn }} />
      <Txt x={COL[3]} y={Y0 + 4 * RH + 12} size={22} color={C.inkBlue} opacity={prog(t, CMP[2] + 1, 0.5)}>
        ≡ 原命题
      </Txt>
      <Txt x={(COL[1] + COL[2]) / 2} y={Y0 + 4 * RH + 12} size={22} color={C.text} opacity={pair}>
        这两列相同
      </Txt>
    </Stage>
  );
}

export default { width: 640, height: 380, captions: CAPTIONS, Scene };
