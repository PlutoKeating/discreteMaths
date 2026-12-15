// L5 解法模板第 2、3 步：同一道期中真题 Test 01 Q5 用三种方法走一遍。
// direct：小球从 n² 偶出发，走到一半卡住；contraposition：两块牌沿弧线对调、翻成否定，小球一路走通；
// contradiction：多落下一块「n² 偶」假设，推出的「n² 奇」滑过去和它相撞，闪出矛盾。
import React from 'react';
import { Arrow, Box, C, Roll, Stage, Txt, along, blend, glide, lin, mix, prog, timeline, useTime } from '../kit.jsx';

// 逆否路线里的计算由代码核对：n = 2k + 1 ⇒ n² = 2(2k² + 2k) + 1
for (let k = -5; k <= 5; k += 1) {
  if ((2 * k + 1) ** 2 !== 2 * (2 * k * k + 2 * k) + 1) throw new Error('展开式算错了');
}

const CAPTIONS = [
  { dur: 4.6, text: '期中真题：if n² is even, then n is even。p 是「n² 偶」，q 是「n 偶」。' },
  { dur: 5, text: 'direct：从 n² = 2k 出发，要开根号才能得到 n，走到一半就卡住了。' },
  { dur: 5, text: 'contraposition：两头对调，并且都取否定，改证「n 奇 → n² 奇」。' },
  { dur: 5.6, text: '从 n = 2k + 1 出发，n² = 2(2k² + 2k) + 1 是奇数，一路走通。逆否成立，原命题跟着成立。' },
  { dur: 5.6, text: 'contradiction：同时假设「n² 偶」和「n 奇」，用同样的计算推出「n² 奇」。' },
  { dur: 4.8, text: '推出的「n² 奇」撞上假设「n² 偶」，矛盾。所以 n 一定是偶数。' },
];
const T = timeline(CAPTIONS).steps;

const LX = 140;
const RX = 500;
const Y = 170;
const BW = 150;
const BH = 58;

function Card({ x, y, from, to, p, fill, tagFrom, tagTo, tagP = p, opacity = 1, stroke = 'none' }) {
  return (
    <g style={{ opacity }}>
      <Box x={x - BW / 2} y={y - BH / 2} w={BW} h={BH} r={14} fill={fill} stroke={stroke} strokeWidth={2.4} />
      {/* 牌面翻转：前半程压扁旧字，后半程展开新字 */}
      <g transform={`translate(${x} ${y + 1}) scale(1 ${Math.max(0.02, Math.abs(Math.cos(Math.PI * p)))})`}>
        <Txt x={0} y={0} size={28} weight={500}>{p < 0.5 ? from : to}</Txt>
      </g>
      <Roll x={x} y={y - BH / 2 - 20} from={tagFrom} to={tagTo} p={tagP} size={22} color={C.gray} />
    </g>
  );
}

function Scene() {
  const t = useTime();
  const enter = prog(t, 0, 0.6);
  // 第一段：直接证明卡住
  const d = lin(t, T[1].start + 0.4, 1.4);
  const stuck = d < 1 ? d * 0.45 : 0.45;
  const shake = d >= 1 ? Math.sin((t - T[1].start - 1.8) * 30) * 4 * (1 - prog(t, T[1].start + 1.8, 0.8)) : 0;
  const dot1On = prog(t, T[1].start + 0.3, 0.3) * (1 - prog(t, T[1].start + 3.6, 0.5));
  // 第二段：对调 + 否定
  const sw = glide(t, T[2].start + 0.3, 1.4);
  const neg = prog(t, T[2].start + 0.9, 0.5);
  const [ax, ay] = along(LX, Y, RX, Y, sw, -60); // 原 p 牌：左 → 右，从上面过
  const [bx, by] = along(RX, Y, LX, Y, sw, -60); // 原 q 牌：右 → 左，从下面过
  const run = lin(t, T[3].start + 0.3, 1.6);
  const dot2On = prog(t, T[3].start + 0.2, 0.3) * (1 - prog(t, T[3].start + 2.2, 0.4));
  const calm = prog(t, T[3].start + 1.4, 0.6) * (1 - prog(t, T[4].start, 0.4));
  // 第三段：反证
  const hyp = glide(t, T[4].start + 0.3, 0.9);
  const run3 = lin(t, T[4].start + 1.4, 1.5);
  const dot3On = prog(t, T[4].start + 1.3, 0.3) * (1 - prog(t, T[4].start + 3, 0.4));
  const hit = glide(t, T[5].start + 0.2, 1);
  const boom = prog(t, T[5].start + 1.1, 0.6);
  const arrowDim = 1 - 0.7 * hit;

  // 推出的「n² 奇」（原 p 牌）在反证段沿上方滑向左上的假设牌
  const HX = 300;
  const HY = 64;
  const pX = ax + (HX + BW + 8 - ax) * hit;
  const pY = ay + (HY - ay) * hit;

  return (
    <Stage width={640} height={360}>
      <g style={{ opacity: enter * arrowDim }}>
        <Arrow x1={LX + BW / 2} y1={Y} x2={RX - BW / 2} y2={Y} r1={8} r2={8} color={C.gray} width={2.2} />
      </g>
      {/* 原 q 牌：n 偶 → n 奇 */}
      <Card x={bx} y={by} from="n 偶" to="n 奇" p={neg} fill={blend(C.blue, C.yellow, neg)} tagFrom="q" tagTo={hyp > 0.5 ? '假设' : '¬q'} tagP={hyp > 0 ? prog(t, T[4].start + 0.3, 0.5) : neg} opacity={enter} />
      {/* 原 p 牌：n² 偶 → n² 奇 */}
      <Card x={pX} y={pY} from="n² 偶" to="n² 奇" p={neg} fill={blend(C.yellow, C.blue, neg)} tagFrom="p" tagTo={hit > 0.3 ? '' : '¬p'} tagP={hit > 0.3 ? prog(t, T[5].start + 0.4, 0.3) : neg} opacity={enter} stroke={blend(C.surface, C.alert, boom)} />
      {/* 反证多出来的假设牌 */}
      <Card x={HX} y={HY - (1 - hyp) * 30} from="n² 偶" to="n² 偶" p={1} fill={C.yellow} tagFrom="" tagTo="" opacity={hyp} stroke={blend(C.surface, C.alert, boom)} />
      <Txt x={HX - BW / 2 - 14} y={HY} size={22} color={C.gray} anchor="end" opacity={hyp}>假设</Txt>

      <circle cx={mix(LX + BW / 2, RX - BW / 2, stuck) + shake} cy={Y - 22} r={8} style={{ fill: C.alert, opacity: dot1On }} />
      <Txt x={320} y={Y + 52} size={22} color={C.alert} opacity={prog(t, T[1].start + 1.8, 0.5) * (1 - prog(t, T[2].start, 0.5))}>
        n² = 2k ⇒ n = √(2k) ？
      </Txt>
      <circle cx={mix(LX + BW / 2, RX - BW / 2, run)} cy={Y - 22} r={8} style={{ fill: C.inkBlue, opacity: dot2On }} />
      <Txt x={320} y={Y + 52} size={22} color={C.inkBlue} opacity={calm}>
        n = 2k + 1 ⇒ n² = 2(2k² + 2k) + 1
      </Txt>
      <circle cx={mix(LX + BW / 2, RX - BW / 2, run3)} cy={Y - 22} r={8} style={{ fill: C.inkBlue, opacity: dot3On }} />
      <Txt x={HX + BW / 2 + 4} y={HY + 52} size={26} weight={500} color={C.alert} opacity={boom}>
        矛盾
      </Txt>
      <Txt x={320} y={322} size={22} color={C.gray} opacity={prog(t, T[2].start + 0.2, 0.5) * (1 - prog(t, T[4].start, 0.4))}>
        p → q ≡ ¬q → ¬p
      </Txt>
      <Txt x={320} y={322} size={22} color={C.gray} opacity={prog(t, T[4].start + 0.2, 0.5)}>
        假设 p 且 ¬q，推出矛盾
      </Txt>
    </Stage>
  );
}

export default { width: 640, height: 360, captions: CAPTIONS, Scene };
