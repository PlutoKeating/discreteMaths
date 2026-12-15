// L1 解法模板 C「画真值表」，用 Tutorial 01 Q2 c) 演示：括号落进式子，两个子式飞下来各占一列；
// 高亮条逐行滑下，每行先算两个子式，两个值再滑进最后一列合成 ⊕ 的结果（全部由代码算出）。
import React from 'react';
import { C, Roll, Stage, Txt, glide, prog, timeline, useTime } from '../kit.jsx';
import { Morph, ROWS2, TF, layout } from './l2-demorgan.jsx';

const OR = ROWS2.map(([p, q]) => p || q);
const AND = ROWS2.map(([p, q]) => p && q);
const RES = ROWS2.map((_, r) => OR[r] !== AND[r]);
const XOR = ROWS2.map(([p, q]) => p !== q);
const KIND = RES.every(Boolean) ? 'tautology' : RES.some(Boolean) ? 'contingency' : 'contradiction';
const SAME_AS_XOR = RES.every((v, r) => v === XOR[r]);

const CAPTIONS = [
  { dur: 4.6, text: 'Tutorial 01 Q2 c)：p ∨ q ⊕ p ∧ q。第 ② 步先按优先级加括号，得到 (p ∨ q) ⊕ (p ∧ q)。' },
  { dur: 4.4, text: '第 ③ 步每个子式占一列：p ∨ q、p ∧ q 先各占一列，整个式子放在最后一列。' },
  { dur: 6.4, text: '2 个变量画 4 行，按 TT、TF、FT、FF 排。高亮条逐行往下，每行从里往外算：先两个子式，再把它们做 ⊕。' },
  {
    dur: 5,
    text: `最后一列就是答案：${RES.map(TF).join(' ')}${SAME_AS_XOR ? '，和 p ⊕ q 一样' : ''}。有 T 有 F，属于 ${KIND}。`,
  },
];
const T = timeline(CAPTIONS).steps;

const COL = [50, 100, 196, 306, 456];
const HY = 128;
const Y0 = 176;
const RH = 40;
const F = [
  [{ k: 'f', x: 300, y: 50, text: 'p1:p o:∨ q1:q x:⊕ p2:p a:∧ q2:q' }],
  [{ k: 'f', x: 300, y: 50, text: 'l1:(! p1:p o:∨ q1:q r1:)! x:⊕ l2:(! p2:p a:∧ q2:q r2:)!' }],
  [
    { k: 'f', x: 300, y: 50, text: 'l1:( p1:p o:∨ q1:q r1:) x:⊕ l2:( p2:p a:∧ q2:q r2:)' },
    { k: 'h1', x: COL[2], y: HY, size: 22, color: C.gray, text: 'hp:p^p1 ho:∨^o hq:q^q1' },
    { k: 'h2', x: COL[3], y: HY, size: 22, color: C.gray, text: 'ip:p^p2 ia:∧^a iq:q^q2' },
    { k: 'h3', x: COL[4], y: HY, size: 22, color: C.text, text: 'j1:(^l1 jp:p^p1 jo:∨^o jq:q^q1 j2:)^r1 jx:⊕^x j3:(^l2 kp:p^p2 ka:∧^a kq:q^q2 j4:)^r2' },
  ],
].map(layout);
const STEPS = [
  { at: T[0].start + 1.6, dur: 1.1 },
  { at: T[1].start + 0.4, dur: 1.4 },
];
const SCAN = T[2].start + 0.5;
const DT = 1.35;

function Scene() {
  const t = useTime();
  const enter = prog(t, 0, 0.6);
  const grid = prog(t, T[1].start + 1.2, 0.6);
  const barOn = prog(t, SCAN - 0.3, 0.4) * (1 - prog(t, SCAN + 4 * DT + 0.2, 0.5));
  const barY = Y0 + [1, 2, 3].reduce((s, r) => s + glide(t, SCAN + r * DT - 0.25, 0.55), 0) * RH;
  const ans = prog(t, T[3].start + 0.2, 0.7);

  return (
    <Stage width={600} height={360}>
      <Morph frames={F} steps={STEPS} t={t} opacity={enter} />
      <g style={{ opacity: grid }}>
        <Txt x={COL[0]} y={HY} size={22} color={C.gray}>p</Txt>
        <Txt x={COL[1]} y={HY} size={22} color={C.gray}>q</Txt>
        <line x1={24} y1={HY + 22} x2={576} y2={HY + 22} style={{ stroke: C.border, strokeWidth: 1.5 }} />
        <rect x={24} y={barY - RH / 2 + 3} width={552} height={RH - 6} rx={10} style={{ fill: C.yellow, opacity: barOn }} />
        <rect x={COL[4] - 40} y={Y0 - RH / 2} width={80} height={4 * RH} rx={12} style={{ fill: 'none', stroke: C.alert, strokeWidth: 2.2, opacity: ans }} />
      </g>
      {ROWS2.map(([p, q], r) => {
        const y = Y0 + r * RH;
        const at = SCAN + r * DT;
        const a = prog(t, at + 0.1, 0.35);
        const b = prog(t, at + 0.35, 0.35);
        const fly = glide(t, at + 0.65, 0.45);
        const c = prog(t, at + 1, 0.35);
        return (
          <g key={r} style={{ opacity: grid }}>
            <Txt x={COL[0]} y={y} size={22}>{TF(p)}</Txt>
            <Txt x={COL[1]} y={y} size={22}>{TF(q)}</Txt>
            <Roll x={COL[2]} y={y} from="·" to={TF(OR[r])} p={a} size={22} />
            <Roll x={COL[3]} y={y} from="·" to={TF(AND[r])} p={b} size={22} />
            {/* 两个子式的值滑进最后一列 */}
            {fly > 0 && fly < 1 && (
              <g style={{ opacity: 1 - fly * 0.6 }}>
                <Txt x={COL[2] + (COL[4] - 14 - COL[2]) * fly} y={y} size={22} color={C.inkBlue}>{TF(OR[r])}</Txt>
                <Txt x={COL[3] + (COL[4] + 14 - COL[3]) * fly} y={y} size={22} color={C.inkBlue}>{TF(AND[r])}</Txt>
              </g>
            )}
            <Roll x={COL[4]} y={y} from="·" to={TF(RES[r])} p={c} size={24} weight={500} />
          </g>
        );
      })}
    </Stage>
  );
}

export default { width: 600, height: 360, captions: CAPTIONS, Scene };
