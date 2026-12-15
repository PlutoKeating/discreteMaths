// L2 解法模板第 1、6 步，用 Tutorial 01 Q3 c) 演示怎样在草稿上找反例：
// 字母翻牌成 F，前件为假的箭头整段塌缩成 T，两边一 F 一 T；最后高亮条扫过 8 组赋值，只有两组不同。
import React from 'react';
import { Box, C, Roll, Stage, Txt, blend, glide, prog, timeline, useTime } from '../kit.jsx';
import { Morph, TF, layout } from './l2-demorgan.jsx';

const imp = (a, b) => !a || b;
const left = (p, q, r) => imp(imp(p, q), r);
const right = (p, q, r) => imp(p, imp(q, r));
const ALL = [];
for (const p of [true, false]) for (const q of [true, false]) for (const r of [true, false]) ALL.push([p, q, r]);
const DIFF = ALL.map(([p, q, r]) => left(p, q, r) !== right(p, q, r));
const PICK = [false, true, false];
if (left(...PICK) || !right(...PICK)) throw new Error('反例算错了');

const CAPTIONS = [
  { dur: 4.4, text: 'Tutorial 01 Q3 c)：(p → q) → r 和 p → (q → r)。先在草稿上找一组让一边为 F 的赋值。' },
  { dur: 4.4, text: '取 p = F：右边的前件为 F，整个箭头直接为 T，括号里不用再看。' },
  { dur: 4.4, text: '左边里层的 F → q 也为 T，不管 q 取什么。左边只剩 T → r。' },
  { dur: 4.6, text: '再取 r = F：T → F 为 F。左边 F，右边 T，反例找到了，q 取 T 即可。' },
  { dur: 6, text: '把 8 组赋值扫一遍：两式不同的只有 (F, T, F) 和 (F, F, F)。卷面上写出每个变量的值和两边的真值。' },
];
const T = timeline(CAPTIONS).steps;

const Y = 92;
const LX = 160;
const RX = 446;
const L = (text) => ({ k: 'L', x: LX, y: Y, text });
const R = (text) => ({ k: 'R', x: RX, y: Y, text });
const F = [
  [L('lo:( lp:p la:→ lq:q lc:) lb:→ lr:r'), R('rp:p ra:→ ro:( rq:q rb:→ rr:r rc:)')],
  [L('lo:( lp:F* la:→ lq:q lc:) lb:→ lr:r'), R('rp:F* ra:→ ro:( rq:q rb:→ rr:r rc:)')],
  [L('lo:( lp:F* la:→ lq:q lc:) lb:→ lr:r'), R('rp:F_rv ra:→_rv ro:(_rv rq:q_rv rb:→_rv rr:r_rv rc:)_rv rv:T!')],
  [L('lo:(_lv lp:F_lv la:→_lv lq:q_lv lc:)_lv lv:T lb:→ lr:r'), R('rv:T!')],
  [L('lv:T lb:→ lr:F*'), R('rv:T!')],
  [L('lv:T_lw lb:→_lw lr:F_lw lw:F*'), R('rv:T!')],
].map(layout);
const STEPS = [
  { at: T[1].start + 0.3, dur: 0.9 },
  { at: T[1].start + 1.5, dur: 1.2 },
  { at: T[2].start + 0.4, dur: 1.2 },
  { at: T[3].start + 0.3, dur: 0.9 },
  { at: T[3].start + 1.5, dur: 1.2 },
];

const VARS = [
  ['p', STEPS[0].at, 'F'],
  ['q', T[3].start + 2.8, 'T'],
  ['r', STEPS[3].at, 'F'],
];
const CHIP_X = (i) => 69 + i * 66;
const SCAN = T[4].start + 0.3;
const DT = 0.42;

function Scene() {
  const t = useTime();
  const enter = prog(t, 0, 0.6);
  const verdict = prog(t, STEPS[4].at + 1.1, 0.6);
  const chipsOn = prog(t, T[4].start, 0.6);
  const barX = CHIP_X(0) + ALL.slice(1).reduce((s, _, i) => s + glide(t, SCAN + (i + 1) * DT - 0.2, 0.35), 0) * 66;
  const barOn = chipsOn * (1 - prog(t, SCAN + 8 * DT + 0.2, 0.5));

  return (
    <Stage width={600} height={340}>
      <g style={{ opacity: enter }}>
        <Morph frames={F} steps={STEPS} t={t} />
        <Txt x={(LX + RX) / 2} y={Y} size={22} color={C.gray}>vs</Txt>
      </g>
      <Txt x={LX} y={Y + 52 - verdict * 6} size={22} color={C.alert} opacity={verdict}>左边 F</Txt>
      <Txt x={RX} y={Y + 52 - verdict * 6} size={22} color={C.inkBlue} opacity={verdict}>右边 T</Txt>

      {/* 赋值栏：每个变量取值时翻牌 */}
      {VARS.map(([v, at, val], i) => {
        const p = prog(t, at, 0.5);
        const x = 190 + i * 110;
        return (
          <g key={v} style={{ opacity: enter }}>
            <Txt x={x - 22} y={186} size={24} color={C.gray}>{`${v} =`}</Txt>
            <Box x={x + 4} y={168} w={36} h={36} r={9} fill={blend(C.neutral, v === 'q' ? C.blue : C.peach, p)} stroke="none" />
            <Roll x={x + 22} y={187} from="?" to={val} p={p} size={24} weight={500} />
          </g>
        );
      })}

      {/* 8 组赋值的扫描 */}
      <g style={{ opacity: chipsOn }}>
        <rect x={barX - 31} y={244} width={62} height={60} rx={10} style={{ fill: 'none', stroke: C.text, strokeWidth: 2, opacity: barOn }} />
        {ALL.map(([p, q, r], i) => {
          const hit = DIFF[i] ? prog(t, SCAN + i * DT + 0.15, 0.4) : 0;
          return (
            <g key={i}>
              <Box x={CHIP_X(i) - 27} y={248} w={54} h={52} r={9} fill={blend(C.neutral, C.peach, hit)} stroke="none" opacity={0.9} />
              <Txt x={CHIP_X(i)} y={266} size={22} color={hit > 0.5 ? C.alert : C.text}>{TF(p) + TF(q) + TF(r)}</Txt>
              <Txt x={CHIP_X(i)} y={288} size={22} color={C.gray} opacity={prog(t, SCAN + i * DT + 0.1, 0.3)}>
                {DIFF[i] ? '≠' : '='}
              </Txt>
            </g>
          );
        })}
        <Txt x={300} y={226} size={22} color={C.gray}>pqr 八种取值</Txt>
      </g>
    </Stage>
  );
}

export default { width: 600, height: 340, captions: CAPTIONS, Scene };
