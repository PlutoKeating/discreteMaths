// C5 最坏情况法，例 8(a)：保证抽到 3 张同花色。牌一张张飞进 4 个花色格，最坏时每格轮流加到 2 张，
// 计数滚到 k(r − 1) = 8；第 9 张悬停，四条虚线指向四个格子，每格都已 2 张，落下后那一格变成 3 张。
import React from 'react';
import { Arrow, Box, C, Roll, Stage, Txt, blend, glide, mix, pop, prog, timeline, useTime } from '../kit.jsx';

const SUITS = ['♠', '♥', '♦', '♣'];
const K = SUITS.length;
const R = 3;
const N = K * (R - 1) + 1;
// 最坏的抽法：花色轮流来，每种先到 r − 1 张；最后一张随便哪种（这里取 ♥）
const ORDER = [...Array.from({ length: K * (R - 1) }, (_, i) => i % K), 1];

const CAPTIONS = [
  { dur: 4.0, text: `要保证 ${R} 张同花色。4 种花色是 ${K} 个盒子，抽出的牌按花色放进去。` },
  { dur: 1.0 + K * (R - 1) * 0.55 + 1.0, text: `运气最差时，花色轮流来，每种都停在 ${R - 1} 张：一共 ${K} × ${R - 1} = ${K * (R - 1)} 张，还没有 ${R} 张同花色。` },
  { dur: 5.0, text: `第 ${N} 张：每个盒子都已经 ${R - 1} 张，它进哪一格，哪一格就到 ${R} 张。` },
  { dur: 5.2, text: `所以 N = k(r − 1) + 1 = ${K} × ${R - 1} + 1 = ${N}。反过来看 ${N} 张放进 ${K} 格：⌈${N}/${K}⌉ = ${Math.ceil(N / K)}。` },
];
const T = timeline(CAPTIONS).steps;

const COL_X = (s) => 120 + s * 120;
const BASE_Y = 300;
const cardY = (k) => BASE_Y - 36 - k * 46;
const DECK = [300, 40];
const HOVER = [300, 86];
const DROP = (i) => T[1].start + 0.5 + i * 0.55;
const SUIT_INK = [C.text, C.text, C.text, C.text];

function Card({ x, y, s, scale = 1 }) {
  return (
    <g style={{ translate: `${x}px ${y}px`, scale: String(scale) }}>
      <rect x={-30} y={-20} width={60} height={40} rx={7} style={{ fill: C.surface, stroke: C.text, strokeWidth: 1.6 }} />
      <Txt x={0} y={1} size={24} color={SUIT_INK[s]}>{SUITS[s]}</Txt>
    </g>
  );
}

function Scene() {
  const t = useTime();
  const colOn = prog(t, 0.4, 0.6);
  const last = ORDER.length - 1;
  const hoverP = glide(t, T[2].start + 0.2, 0.8);
  const guide = prog(t, T[2].start + 0.9, 0.7);
  const fall = glide(t, T[2].start + 2.8, 0.9);
  const landed = prog(t, T[2].start + 3.5, 0.5);
  const drawn = ORDER.filter((_, i) => (i < last ? t >= DROP(i) + 0.4 : landed > 0)).length;
  const drawnP = drawn === 0 ? 1 : drawn === N ? landed : prog(t, DROP(drawn - 1) + 0.4, 0.3);
  const formula = prog(t, T[3].start + 0.3, 0.6);

  return (
    <Stage width={600} height={356}>
      {SUITS.map((s, k) => {
        const hit = k === ORDER[last] ? landed : 0;
        return (
          <g key={s} style={{ opacity: colOn }}>
            <Box x={COL_X(k) - 44} y={cardY(R - 1) - 32} w={88} h={BASE_Y - cardY(R - 1) + 34} r={12} fill={blend(C.surface, C.peach, hit)} stroke={blend(C.border, C.alert, hit)} />
            <line x1={COL_X(k) - 40} y1={cardY(R - 1)} x2={COL_X(k) + 40} y2={cardY(R - 1)} style={{ stroke: C.alert, strokeWidth: 1.6, strokeDasharray: '5 5', opacity: 0.6 * (1 - hit) }} />
            <Txt x={COL_X(k)} y={BASE_Y + 26} size={22} color={SUIT_INK[k]}>{s}</Txt>
          </g>
        );
      })}

      {SUITS.map((_, k) => (
        <Arrow key={k} x1={HOVER[0]} y1={HOVER[1]} x2={COL_X(k)} y2={cardY(R - 1) - 28} r1={26} p={guide} color={C.gray} dashed opacity={1 - fall} />
      ))}

      {ORDER.map((s, i) => {
        const level = ORDER.slice(0, i).filter((v) => v === s).length;
        const [tx, ty] = [COL_X(s), cardY(level)];
        if (i < last) {
          const p = glide(t, DROP(i), 0.6);
          return <Card key={i} x={mix(DECK[0], tx, p)} y={mix(DECK[1], ty, p)} s={s} scale={pop(t, DROP(i) - 0.2)} />;
        }
        const x = mix(mix(DECK[0], HOVER[0], hoverP), tx, fall);
        const y = mix(mix(DECK[1], HOVER[1], hoverP), ty, fall);
        return <Card key={i} x={x} y={y} s={s} scale={pop(t, T[2].start)} />;
      })}

      <g style={{ opacity: prog(t, 0.8, 0.5) * (1 - formula) }}>
        <Txt x={560} y={40} size={22} color={C.gray} anchor="end">已抽</Txt>
        <Roll x={560} y={76} anchor="end" from={String(Math.max(0, drawn - 1))} to={String(drawn)} p={drawnP} size={32} weight={500} color={drawn === N ? C.alert : C.text} />
      </g>
      <Txt x={300} y={36 + (1 - formula) * 10} size={26} weight={500} color={C.alert} opacity={formula}>
        {`${K} × (${R} − 1) + 1 = ${N}`}
      </Txt>
    </Stage>
  );
}

export default { width: 600, height: 356, captions: CAPTIONS, Scene };
