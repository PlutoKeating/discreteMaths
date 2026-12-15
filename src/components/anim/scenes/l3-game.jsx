// L3「嵌套量词：顺序就是出牌顺序」：∀x ∃y (x + y = 0) 里对手先出 x，你的 y 跟着滚成 −x，每轮都凑成 0；
// 两个量词沿弧线换位后，两张牌也跟着换位，你先亮出 y，对手的 x 滚成 1 − y，和永远是 1。
import React from 'react';
import { Box, C, Roll, Stage, Txt, along, glide, prog, timeline, useTime } from '../kit.jsx';
import { Morph, SP, layout } from './l2-demorgan.jsx';

const fmt = (n) => (n < 0 ? `−${-n}` : `${n}`);
const eqText = (x, y) => `${fmt(x)} + ${y < 0 ? `(${fmt(y)})` : fmt(y)} = ${fmt(x + y)}`;

const CAPTIONS = [
  { dur: 4.6, text: '把 ∀x ∃y (x + y = 0) 看成出牌：从左到右轮流出，∀ 的牌由对手出，∃ 的牌由你出。' },
  { dur: 7.4, text: '对手先出 x，你看到再出 y = −x。他出 3，你出 −3；他出 −5，你出 5。每次都能凑成 0，为真。' },
  { dur: 4.6, text: '把量词顺序换过来：∃y ∀x (x + y = 0)。现在你得先亮出 y。' },
  { dur: 7.4, text: '你亮出 2，对手看着它出 x = 1 − 2 = −1，和是 1；你换成 5，他就出 −4。一个固定的 y 挡不住所有 x，为假。' },
  { dur: 4.6, text: '后出的人可以看着先出的牌选。∀ 与 ∃ 混在一起时，顺序不能交换。' },
];
const T = timeline(CAPTIONS).steps;

// 第一段：对手的 x 与你的应对 y = −x；第二段：你先出 y，对手出 x = 1 − y
const ROUND1 = [3, -5, 8].map((x, i) => ({ at: T[1].start + 0.4 + i * 2.2, x, y: -x }));
const ROUND2 = [2, 5].map((y, i) => ({ at: T[3].start + 0.4 + i * 3.2, y, x: 1 - y }));
const SWAP = T[2].start + 0.5;
const X_EV = [...ROUND1.map((r) => ({ at: r.at, v: r.x })), ...ROUND2.map((r) => ({ at: r.at + 1, v: r.x }))];
const Y_EV = [...ROUND1.map((r) => ({ at: r.at + 0.8, v: r.y })), ...ROUND2.map((r) => ({ at: r.at, v: r.y }))];
const EQ_EV = [...ROUND1.map((r) => ({ at: r.at + 1.3, v: eqText(r.x, r.y), ok: r.x + r.y === 0 })), ...ROUND2.map((r) => ({ at: r.at + 1.5, v: eqText(r.x, r.y), ok: r.x + r.y === 0 }))];

function rolling(events, t, blank = '?') {
  let n = -1;
  events.forEach((e, i) => {
    if (t >= e.at) n = i;
  });
  if (n < 0) return { from: blank, to: blank, p: 1, ev: null };
  return { from: n ? String(events[n - 1].v) : blank, to: String(events[n].v), p: prog(t, events[n].at, 0.5), ev: events[n] };
}
const fmtEv = (ev) => ev.map((e) => ({ ...e, v: typeof e.v === 'number' ? fmt(e.v) : e.v }));
const XS = fmtEv(X_EV);
const YS = fmtEv(Y_EV);

const F = [
  `qa:∀ va:x s1:${SP} qe:∃ ve:y s2:${SP} o:( x2:x p:+ y2:y e:= z:0 c:)`,
  `qe:∃ ve:y s1:${SP} qa:∀ va:x s2:${SP} o:( x2:x p:+ y2:y e:= z:0 c:)`,
].map((text) => layout([{ k: 'f', x: 300, y: 48, text, size: 30 }]));
const STEPS = [{ at: SWAP, dur: 1.3 }];

const LEFT = 170;
const RIGHT = 430;
const CY = 156;

function Card({ x, title, roll, fill }) {
  return (
    <g>
      <Txt x={x} y={CY - 66} size={22} color={C.gray}>{title}</Txt>
      <Box x={x - 76} y={CY - 44} w={152} h={88} r={16} fill={fill} stroke="none" />
      <Roll x={x} y={CY} from={roll.from} to={roll.to} p={roll.p} size={36} weight={500} />
    </g>
  );
}

function Scene() {
  const t = useTime();
  const enter = prog(t, 0, 0.6);
  const sw = glide(t, SWAP, 1.3);
  const [xx, xy] = along(LEFT, CY, RIGHT, CY, sw, 40);
  const [yx, yy] = along(RIGHT, CY, LEFT, CY, sw, 40);
  const eq = rolling(EQ_EV, t, 'x + y = 0');
  const eqColor = !eq.ev ? C.text : eq.ev.ok ? C.inkBlue : C.alert;
  const mark = eq.ev ? prog(t, eq.ev.at + 0.35, 0.4) : 0;
  const verdict1 = prog(t, ROUND1[2].at + 1.9, 0.5) * (1 - prog(t, SWAP - 0.4, 0.4));
  const verdict2 = prog(t, ROUND2[1].at + 2.2, 0.5);

  return (
    <Stage width={600} height={340}>
      <Morph frames={F} steps={STEPS} t={t} opacity={enter} />
      <g style={{ opacity: enter }}>
        <g transform={`translate(${xx - LEFT} ${xy - CY})`}>
          <Card x={LEFT} title="对手出 x" roll={rolling(XS, t)} fill={C.peach} />
        </g>
        <g transform={`translate(${yx - RIGHT} ${yy - CY})`}>
          <Card x={RIGHT} title="你出 y" roll={rolling(YS, t)} fill={C.blue} />
        </g>
        <Txt x={300} y={CY} size={30} color={C.gray} opacity={1 - Math.sin(Math.PI * sw)}>→</Txt>
      </g>

      <Roll x={300} y={262} from={eq.from} to={eq.to} p={eq.p} size={30} weight={500} color={eqColor} opacity={enter} />
      <Txt x={300 + 128} y={262} size={30} color={eq.ev && eq.ev.ok ? C.inkBlue : C.alert} opacity={mark} anchor="start">
        {eq.ev && eq.ev.ok ? '✓' : '≠ 0'}
      </Txt>
      <Txt x={300} y={314} size={22} color={C.inkBlue} opacity={verdict1}>每个 x 都接得住：为真</Txt>
      <Txt x={300} y={314} size={22} color={C.alert} opacity={verdict2}>任何 y 都被 x = 1 − y 打败：为假</Txt>
    </Stage>
  );
}

export default { width: 600, height: 340, captions: CAPTIONS, Scene };
