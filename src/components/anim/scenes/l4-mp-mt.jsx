// L4 判定表的四行：手里固定一张 p → q（下雨 → 地湿），第二张牌依次滑进来对准 p 或 q。
// 能推出时，一个点沿箭头走到另一端，结论牌从那里落下，再缩小飞进右侧的判定表；
// 谬误时点走到一半被弹回，落下的牌带着问号并被划掉。每一行能不能推出由代码枚举真值核对。
import React from 'react';
import { Box, C, Stage, Txt, glide, lin, mix, prog, timeline, useTime } from '../kit.jsx';
import { layout } from './l2-demorgan.jsx';

const imp = (a, b) => !a || b;
const lit = (s) => (v) => (s.startsWith('¬') ? !v[s.slice(1)] : v[s]);
// 有效 ⇔ 所有让前提全真的赋值都让结论为真
const valid = (have, out) =>
  [true, false].every((p) => [true, false].every((q) => {
    const v = { p, q };
    return !(imp(p, q) && lit(have)(v)) || lit(out)(v);
  }));

const ROUNDS = [
  { have: 'p', at: 'p', out: 'q', rule: 'Modus Ponens' },
  { have: '¬q', at: 'q', out: '¬p', rule: 'Modus Tollens' },
  { have: 'q', at: 'q', out: 'p', rule: '肯定后件（谬误）' },
  { have: '¬p', at: 'p', out: '¬q', rule: '否定前件（谬误）' },
].map((r) => ({ ...r, ok: valid(r.have, r.out) }));
if (ROUNDS.map((r) => r.ok).join() !== 'true,true,false,false') throw new Error('判定表算错了');

const RD = 5.8;
const CAPTIONS = [
  { dur: 3.8, text: '手里有一张 p → q：p 是下雨，q 是地湿。再拿到第二张牌，看能推出什么。' },
  { dur: RD, text: '拿到 p：条件满足，沿箭头往前走，得到 q。这是 Modus Ponens。' },
  { dur: RD, text: '拿到 ¬q：地没湿，倒着推回去，一定没下雨，得到 ¬p。这是 Modus Tollens。' },
  { dur: RD, text: '拿到 q：地湿了，箭头却不能倒着走，推不出下雨。这是 fallacy of affirming the conclusion。' },
  { dur: RD, text: '拿到 ¬p：没下雨，箭头根本没被触发，地湿不湿都可能。这是 fallacy of denying the hypothesis。' },
  { dur: 4.6, text: '右边就是判定表：四种情况里只有 MP 和 MT 两行能推出结论，另外两行是谬误。' },
];
const T = timeline(CAPTIONS).steps;

const CX = 190;
const PY = 82;
const PREMISE = layout([{ k: 'P', x: CX, y: PY, text: 'p a:→ q', size: 36 }]).map;
const tokX = (s) => [...PREMISE.values()].find((v) => v.s === s).x;
const HY = 198;
const RY = 286;
const TABX = 404;
const rowY = (r) => 96 + r * 56;

function Card({ x, y, text, fill, scale = 1, opacity = 1, size = 30, strike = 0, color = C.text }) {
  const w = Math.max(58, text.length * size * 0.62 + 26);
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} style={{ opacity }}>
      <Box x={-w / 2} y={-26} w={w} h={52} r={12} fill={fill} stroke="none" />
      <Txt x={0} y={0} size={size} weight={500} color={color}>{text}</Txt>
      {strike > 0 && <line x1={-w / 2 + 6} y1={0} x2={-w / 2 + 6 + (w - 12) * strike} y2={0} style={{ stroke: C.alert, strokeWidth: 3, strokeLinecap: 'round' }} />}
    </g>
  );
}

function Round({ r, t }) {
  const R = ROUNDS[r];
  const s = T[r + 1].start;
  const tx = tokX(R.at);
  const enter = glide(t, s + 0.2, 0.9);
  const leave = glide(t, s + 4, 0.8);
  if (t < s || t > s + RD + 1) return null;
  // 点沿箭头走：从对准的一端走到另一端；谬误时走到一半弹回
  const from = tokX(R.at);
  const to = tokX(R.at === 'p' ? 'q' : 'p');
  const run = lin(t, s + 1.2, 1);
  const f = R.ok ? run : run < 0.5 ? run : 1 - run;
  const dotOn = prog(t, s + 1.1, 0.2) * (1 - prog(t, s + 2.2, 0.3));
  const dx = mix(from, to, f);
  const dy = PY - 34 - Math.sin(Math.PI * f) * 16;
  const drop = glide(t, s + 2.3, 0.8);
  const strike = R.ok ? 0 : glide(t, s + 3.1, 0.5);
  const fly = glide(t, s + 4.2, 1);
  const resX = mix(mix(to, CX, drop), TABX + 132, fly);
  const resY = mix(mix(PY, RY, drop), rowY(r), fly);
  return (
    <g>
      <Card x={mix(600, from, enter) - leave * 80} y={HY} text={R.have} fill={C.yellow} opacity={prog(t, s + 0.1, 0.4) * (1 - leave)} />
      <line x1={from} y1={HY - 28} x2={from} y2={PY + 70} style={{ stroke: C.inkYellow, strokeWidth: 2, strokeDasharray: '4 5', opacity: enter * (1 - leave) }} />
      <circle cx={dx} cy={dy} r={8} style={{ fill: R.ok ? C.inkBlue : C.alert, opacity: dotOn }} />
      <g style={{ opacity: drop > 0 ? 1 : 0 }}>
        <Card x={resX} y={resY} text={R.out} fill={R.ok ? C.blue : C.peach} scale={mix(0.6 + 0.4 * drop, 0.7, fly)} strike={strike} color={R.ok ? C.text : C.alert} />
      </g>
      <Txt x={CX + (R.ok ? -56 : 56)} y={RY} size={30} weight={500} color={R.ok ? C.inkBlue : C.alert} opacity={prog(t, s + 2.9, 0.4) * (1 - prog(t, s + 4.1, 0.3))}>
        {R.ok ? '∴' : '?'}
      </Txt>
      <Txt x={CX} y={RY + 46} size={22} color={R.ok ? C.inkBlue : C.alert} opacity={prog(t, s + 2.8, 0.5) * (1 - prog(t, s + 4.2, 0.5))}>
        {R.rule}
      </Txt>
    </g>
  );
}

function Scene() {
  const t = useTime();
  const enter = prog(t, 0, 0.6);
  const tableOn = prog(t, T[1].start - 0.3, 0.6);
  return (
    <Stage width={640} height={360}>
      <g style={{ opacity: enter }}>
        <Box x={CX - 86} y={PY - 32} w={172} h={64} r={16} fill={C.neutral} stroke="none" />
        {[...PREMISE.values()].map((v) => (
          <Txt key={v.key} x={v.x} y={v.y} size={36} weight={500}>{v.s}</Txt>
        ))}
        <Txt x={tokX('p')} y={PY + 52} size={22} color={C.gray}>下雨</Txt>
        <Txt x={tokX('q')} y={PY + 52} size={22} color={C.gray}>地湿</Txt>
      </g>
      <g style={{ opacity: tableOn }}>
        <Txt x={TABX + 100} y={46} size={22} color={C.gray}>有 p → q，又有</Txt>
        <line x1={TABX} y1={66} x2={TABX + 224} y2={66} style={{ stroke: C.border, strokeWidth: 1.5 }} />
        {ROUNDS.map((R, r) => {
          const done = prog(t, T[r + 1].start + 5, 0.5);
          return (
            <g key={r}>
              <Txt x={TABX + 36} y={rowY(r)} size={26} weight={500} opacity={0.35 + 0.65 * prog(t, T[r + 1].start + 0.2, 0.5)}>{R.have}</Txt>
              <Txt x={TABX + 82} y={rowY(r)} size={22} color={C.gray}>⇒</Txt>
              {!R.ok && <Txt x={TABX + 198} y={rowY(r)} size={22} color={C.alert} opacity={done}>谬误</Txt>}
              {R.ok && <Txt x={TABX + 198} y={rowY(r)} size={22} color={C.inkBlue} opacity={done}>{R.rule === 'Modus Ponens' ? 'MP' : 'MT'}</Txt>}
            </g>
          );
        })}
      </g>
      {ROUNDS.map((_, r) => (
        <Round key={r} r={r} t={t} />
      ))}
      {/* 已经飞进表里的结论牌留在原处 */}
      {ROUNDS.map((R, r) => (
        <g key={`kept${r}`} style={{ opacity: t > T[r + 1].start + RD + 1 ? 1 : 0 }}>
          <Card x={TABX + 132} y={rowY(r)} text={R.out} fill={R.ok ? C.blue : C.peach} scale={0.7} strike={R.ok ? 0 : 1} color={R.ok ? C.text : C.alert} />
        </g>
      ))}
    </Stage>
  );
}

export default { width: 640, height: 360, captions: CAPTIONS, Scene };
