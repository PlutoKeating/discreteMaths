// C3 兄弟公式：MISSISSIPPI 的排法。先给重复字母编号当作 11 个不同的东西（11!），
// 4 个 S 沿弧线互换位置：编号变了，去掉编号后单词不变；I、P 同样。算式逐项除掉 4!、4!、2!。
import React from 'react';
import { Box, C, Roll, Stage, Txt, glide, mix, pop, prog, timeline, useTime } from '../kit.jsx';

const WORD = 'MISSISSIPPI';
const fact = (n) => (n <= 1 ? 1 : n * fact(n - 1));
const COUNTS = {};
WORD.split('').forEach((ch) => {
  COUNTS[ch] = (COUNTS[ch] || 0) + 1;
});
const RESULT = fact(WORD.length) / Object.values(COUNTS).reduce((p, c) => p * fact(c), 1);
const SUBS = ['₁', '₂', '₃', '₄'];
// 每个字母实例：字母、编号、初始位置
const INST = [];
{
  const seen = {};
  WORD.split('').forEach((ch, i) => {
    seen[ch] = (seen[ch] || 0) + 1;
    INST.push({ ch, k: seen[ch] - 1, slot: i });
  });
}
const slotsOf = (ch) => INST.filter((x) => x.ch === ch).map((x) => x.slot);

const CAPTIONS = [
  { dur: 4.6, text: `MISSISSIPPI 有 ${WORD.length} 个字母。先给重复的字母编上号，当作 ${WORD.length} 个不同的东西，有 ${WORD.length}! 种排法。` },
  { dur: 5.6, text: '盯住 4 个 S：它们互相换位置，编号的顺序变了；把编号擦掉，单词还是 MISSISSIPPI。' },
  { dur: 4.6, text: `4 个 S 有 4! 种互换方式，每个单词都被数了 4! 次，要除掉。I 也有 4 个，再除 4!；P 有 2 个，除 2!。` },
  { dur: 5.0, text: `${WORD.length}! ÷ (4! · 4! · 2!) = ${RESULT}。M 只有 1 个，1! = 1，写不写都一样。` },
];
const T = timeline(CAPTIONS).steps;

// 换位事件：哪个字母、各实例从哪个位置到哪个位置
const S = slotsOf('S');
const I = slotsOf('I');
const P = slotsOf('P');
const MOVES = [
  { ch: 'S', at: T[1].start + 0.4, map: { [S[0]]: S[3], [S[1]]: S[2], [S[2]]: S[0], [S[3]]: S[1] } },
  { ch: 'S', at: T[1].start + 2.4, map: { [S[3]]: S[1], [S[2]]: S[0], [S[0]]: S[3], [S[1]]: S[2] } },
  { ch: 'I', at: T[2].start + 1.6, map: { [I[0]]: I[3], [I[3]]: I[0] } },
  { ch: 'P', at: T[2].start + 2.6, map: { [P[0]]: P[1], [P[1]]: P[0] } },
];
const MOVE = 1.1;
const FILL = { M: C.neutral, I: C.purple, S: C.blue, P: C.peach };

const slotX = (i) => 60 + i * 48;
const LY = 140;

// 某实例在时刻 t 的位置：依次经过每个相关的换位事件
function placeOf(inst, t) {
  let slot = inst.slot;
  let x = slotX(slot);
  let y = LY;
  for (const m of MOVES) {
    if (m.ch !== inst.ch || m.map[slot] === undefined) continue;
    const to = m.map[slot];
    const p = glide(t, m.at, MOVE);
    if (p <= 0) break;
    const dir = to > slot ? -1 : 1;
    x = mix(slotX(slot), slotX(to), p);
    y = LY + dir * Math.sin(Math.PI * p) * (30 + Math.abs(to - slot) * 6);
    if (p < 1) break;
    slot = to;
  }
  return [x, y];
}

function Scene() {
  const t = useTime();
  const subOn = prog(t, 0.9, 0.5);
  const erase = prog(t, T[1].start + 3.8, 0.6) * (1 - prog(t, T[2].start + 0.6, 0.5));
  const terms = [
    ['÷ 4!', T[2].start + 0.6, 'S'],
    ['÷ 4!', T[2].start + 1.9, 'I'],
    ['÷ 2!', T[2].start + 2.9, 'P'],
  ];
  const result = prog(t, T[3].start + 0.3, 0.6);

  return (
    <Stage width={600} height={340}>
      {WORD.split('').map((_, i) => (
        <Box key={i} x={slotX(i) - 22} y={LY - 30} w={44} h={60} r={9} fill="none" stroke={C.border} opacity={prog(t, 0.2, 0.5)} />
      ))}
      {INST.map((inst) => {
        const [x, y] = placeOf(inst, t);
        const multi = COUNTS[inst.ch] > 1;
        return (
          <g key={inst.ch + inst.k} style={{ translate: `${x}px ${y}px`, scale: String(pop(t, 0.2 + inst.slot * 0.06)) }}>
            <rect x={-20} y={-27} width={40} height={54} rx={8} style={{ fill: FILL[inst.ch] }} />
            <Txt x={multi ? -5 * subOn * (1 - erase) : 0} y={-2} size={30} weight={500}>{inst.ch}</Txt>
            {multi && (
              <Txt x={11} y={10} size={22} color={C.inkBlue} opacity={subOn * (1 - erase)}>
                {SUBS[inst.k]}
              </Txt>
            )}
          </g>
        );
      })}
      <Txt x={300} y={46} size={24} color={C.alert} weight={500} opacity={erase}>
        擦掉编号：还是 MISSISSIPPI
      </Txt>

      {/* 算式：每除一项从对应字母处浮下来 */}
      <Txt x={150} y={276} size={28} weight={500} opacity={prog(t, 1.4, 0.5)}>{`${WORD.length}!`}</Txt>
      {terms.map(([label, at, ch], n) => {
        const p = glide(t, at, 0.9);
        const src = slotX(slotsOf(ch)[0]);
        return (
          <Txt key={n} x={mix(src, 222 + n * 74, p)} y={mix(LY + 46, 276, p)} size={28} weight={500} color={C.alert} opacity={prog(t, at, 0.3)}>
            {label}
          </Txt>
        );
      })}
      <Roll x={490} y={276} from="" to={`= ${RESULT}`} p={result} size={28} weight={500} opacity={result} />
    </Stage>
  );
}

export default { width: 600, height: 340, captions: CAPTIONS, Scene };
