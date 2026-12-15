// C5 例 1 的笼子怎么设计：和为 16 的两个数配成一个笼子。数字按笼子染色，
// 最坏情况挑 1、3、5、7 各飞进一个笼子；第 5 个数落进的笼子里已经有搭档，两数相加闪出 16。
import React from 'react';
import { Box, C, Stage, Txt, blend, glide, mix, pop, prog, timeline, useTime } from '../kit.jsx';

const SET = [1, 3, 5, 7, 9, 11, 13, 15];
const SUM = 16;
const PAIRS = SET.filter((a) => a < SUM - a && SET.includes(SUM - a)).map((a) => [a, SUM - a]);
const K = PAIRS.length;
const N = K + 1;
const holeOf = (v) => PAIRS.findIndex((p) => p.includes(v));
const PICKS = [...PAIRS.map((p) => p[0]), PAIRS[K - 1][1]]; // 最坏情况各挑一个，再挑第 K + 1 个

const CAPTIONS = [
  { dur: 4.4, text: `从 {${SET.join(', ')}} 里挑数，要保证有两个数加起来是 ${SUM}。先设计笼子：和为 ${SUM} 的两个数放进同一个笼子。` },
  { dur: 4.4, text: `${PAIRS.map((p) => p.join(' 和 ')).join('、')}：${SET.length} 个数正好配成 ${K} 对，${K} 个笼子。` },
  { dur: 4.6, text: `最坏情况：挑 ${PICKS.slice(0, K).join('、')}，每个笼子各一个，没有一对加起来是 ${SUM}。` },
  { dur: 4.6, text: `第 ${N} 个数不管挑哪个，它的笼子里都已经有搭档了。比如 ${PICKS[K]} 落进 {${PAIRS[K - 1].join(', ')}}，${PAIRS[K - 1].join(' + ')} = ${SUM}。` },
  { dur: 4.0, text: `所以至少要挑 ${N} 个：N = ${K} × 1 + 1 = ${N}。` },
];
const T = timeline(CAPTIONS).steps;

const FILLS = [C.blue, C.purple, C.peach, C.yellow];
const poolX = (i) => 62 + i * 68;
const POOL_Y = 48;
const holeX = (h) => 105 + h * 130;
const HOLE_Y = 200;
const PICK_AT = (n) => (n < K ? T[2].start + 0.3 + n * 0.9 : T[3].start + 0.6);

function Scene() {
  const t = useTime();
  const tint = (h) => prog(t, T[1].start + 0.3 + h * 0.5, 0.6);
  const hit = prog(t, T[3].start + 1.6, 0.5);
  const answer = prog(t, T[4].start + 0.2, 0.6);

  return (
    <Stage width={600} height={340}>
      {PAIRS.map((p, h) => {
        const on = tint(h);
        const isHit = h === holeOf(PICKS[K]) ? hit : 0;
        return (
          <g key={h} style={{ opacity: on, translate: `0px ${(1 - on) * 14}px` }}>
            <Box x={holeX(h) - 56} y={HOLE_Y - 38} w={112} h={76} r={14} fill={blend(C.surface, FILLS[h], 0.55)} stroke={blend(C.border, C.alert, isHit)} strokeWidth={1.5 + isHit} />
            <Txt x={holeX(h)} y={HOLE_Y + 62} size={22} color={C.gray}>{`${p[0]} + ${p[1]}`}</Txt>
          </g>
        );
      })}

      {SET.map((v, i) => {
        const h = holeOf(v);
        const n = PICKS.indexOf(v);
        const p = n >= 0 ? glide(t, PICK_AT(n), 0.9) : 0;
        const slot = n === K ? 1 : 0;
        const tx = holeX(h) + (slot ? 24 : -24);
        const x = mix(poolX(i), n >= 0 && PICKS.filter((q) => holeOf(q) === h).length > 1 ? tx : holeX(h), p);
        const y = mix(POOL_Y, HOLE_Y, p) - Math.sin(Math.PI * p) * 34;
        const isPair = h === holeOf(PICKS[K]) && n >= 0;
        return (
          <g key={v} style={{ translate: `${x}px ${y}px`, scale: String(pop(t, 0.2 + i * 0.08)) }}>
            <circle r={22} style={{ fill: blend(C.surface, FILLS[h], tint(h)), stroke: isPair ? blend(C.text, C.alert, hit) : C.text, strokeWidth: isPair ? 1.6 + hit : 1.6 }} />
            <Txt x={0} y={1} size={22} weight={500}>{String(v)}</Txt>
          </g>
        );
      })}

      <Txt x={holeX(holeOf(PICKS[K]))} y={HOLE_Y - 62 + (1 - hit) * 8} size={24} weight={500} color={C.alert} opacity={hit}>
        {`= ${SUM}`}
      </Txt>

      <Txt x={300} y={312 + (1 - answer) * 10} size={26} weight={500} color={C.alert} opacity={answer}>
        {`${K} 个笼子，挑 ${N} 个数`}
      </Txt>
    </Stage>
  );
}

export default { width: 600, height: 340, captions: CAPTIONS, Scene };
