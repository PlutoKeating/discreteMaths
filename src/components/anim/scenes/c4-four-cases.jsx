// C4 开头的例子：2 个球放进 2 个盒子。先列出球、盒都有标签时的 4 种放法，
// 然后撕掉盒子标签（两盒互换位置后看起来一样的放法滑到一起重合）、贴回去、撕掉球的编号、再撕掉盒子标签，
// 每次重合后剩下的种数就是表里那一格。分组与种数都由下面的代码按「看起来是否一样」算出。
import React from 'react';
import { Box, C, Node, Roll, Stage, Txt, glide, mix, prog, timeline, useTime } from '../kit.jsx';

const CONFIGS = [
  [0, 0],
  [0, 1],
  [1, 0],
  [1, 1],
]; // 第 i 个球放进哪个盒子
const BOXES = ['甲', '乙'];
const contents = (c, ballsL) =>
  [0, 1].map((b) => {
    const inside = c.map((bx, i) => (bx === b ? i + 1 : 0)).filter(Boolean);
    return ballsL ? inside.join('') : String(inside.length);
  });
const ordered = (c, ballsL) => contents(c, ballsL).join('|');
const keyOf = (c, ballsL, boxesL) => (boxesL ? ordered(c, ballsL) : [...contents(c, ballsL)].sort().join('|'));

// 一个状态下每种放法的位置与是否需要把两盒互换
function layout(ballsL, boxesL) {
  const keys = [];
  CONFIGS.forEach((c) => {
    const k = keyOf(c, ballsL, boxesL);
    if (!keys.includes(k)) keys.push(k);
  });
  const G = keys.length;
  return {
    count: G,
    items: CONFIGS.map((c) => {
      const g = keys.indexOf(keyOf(c, ballsL, boxesL));
      const rep = CONFIGS.find((d) => keyOf(d, ballsL, boxesL) === keys[g]);
      return { x: 310 + (g - (G - 1) / 2) * 150, swap: ordered(c, ballsL) === ordered(rep, ballsL) ? 0 : 1 };
    }),
  };
}
const STATES = [
  [true, true],
  [true, false],
  [true, true],
  [false, true],
  [false, false],
].map(([b, x]) => ({ ballsL: b, boxesL: x, ...layout(b, x) }));

const CAPTIONS = [
  { dur: 4.4, text: `球、盒都贴了标签：每个球各选一个盒子，2 × 2 = ${STATES[0].count} 种放法。` },
  { dur: 5.4, text: `撕掉盒子的标签：两个盒子互换位置看不出区别。看起来一样的放法重合到一起，剩 ${STATES[1].count} 种。` },
  { dur: 2.6, text: '把盒子标签贴回去，又分开成 4 种。' },
  { dur: 4.8, text: `这次擦掉球的编号：「1 在甲、2 在乙」和「2 在甲、1 在乙」看起来一样，合成一种，剩 ${STATES[3].count} 种。` },
  { dur: 5.0, text: `盒子标签也撕掉：只看得出两个在一起、或者一边一个，剩 ${STATES[4].count} 种。四格依次是 ${STATES[0].count}、${STATES[1].count}、${STATES[3].count}、${STATES[4].count}。` },
];
const T = timeline(CAPTIONS).steps;
const AT = [0, T[1].start + 0.6, T[2].start + 0.2, T[3].start + 0.8, T[4].start + 0.6];
const MOVE = 1.3;

const CY = 168;
function Config({ x, swap, ballsOp, boxesOp, c, fill }) {
  return (
    <g>
      <Box x={x - 68} y={CY - 40} w={136} h={106} r={16} fill={C.neutral} stroke="none" opacity={0.45} />
      {[0, 1].map((b) => {
        const bx = x + (b === 0 ? -31 + 62 * swap : 31 - 62 * swap);
        const by = CY + (b === 0 ? -1 : 1) * Math.sin(Math.PI * swap) * 26;
        const inside = c.map((v, i) => (v === b ? i : -1)).filter((i) => i >= 0);
        return (
          <g key={b}>
            <Box x={bx - 28} y={by - 28} w={56} h={56} r={10} fill={fill} stroke={C.text} />
            <Txt x={bx} y={by + 48} size={22} color={C.gray} opacity={boxesOp}>{BOXES[b]}</Txt>
            {inside.map((i, n) => (
              <Node key={i} x={bx + (inside.length === 2 ? (n === 0 ? -13 : 13) : 0)} y={by} r={13} label={ballsOp > 0.02 ? String(i + 1) : undefined} size={22} fill={C.yellow} stroke={C.inkYellow} color={`color-mix(in srgb, var(--text) ${(ballsOp * 100).toFixed(0)}%, transparent)`} />
            ))}
          </g>
        );
      })}
    </g>
  );
}

function Scene() {
  const t = useTime();
  const steps = AT.map((a, k) => (k === 0 ? 1 : glide(t, a, MOVE)));
  const track = (f) => steps.reduce((acc, p, k) => (k === 0 ? f(STATES[0]) : mix(acc, f(STATES[k]), p)), 0);
  const ballsOp = track((s) => (s.ballsL ? 1 : 0));
  const boxesOp = track((s) => (s.boxesL ? 1 : 0));
  const stage = steps.filter((p) => p > 0).length - 1;
  const last = stage > 0 ? steps[stage] : 1;
  const prev = STATES[Math.max(0, stage - 1)];
  const cur = STATES[stage];
  const intro = prog(t, 0.2, 0.6);

  return (
    <Stage width={620} height={340}>
      {CONFIGS.map((c, n) => {
        const x = track((s) => s.items[n].x);
        const swap = track((s) => s.items[n].swap);
        return (
          <g key={n} style={{ opacity: intro, translate: `0px ${(1 - intro) * 14}px` }}>
            <Config x={x} swap={swap} ballsOp={ballsOp} boxesOp={boxesOp} c={c} fill={C.surface} />
          </g>
        );
      })}

      <Roll x={190} y={44} from={prev.ballsL ? '球有编号' : '球没编号'} to={cur.ballsL ? '球有编号' : '球没编号'} p={prev.ballsL === cur.ballsL ? 1 : last} size={24} weight={500} color={C.inkYellow} />
      <Txt x={310} y={44} size={24} color={C.gray}>·</Txt>
      <Roll x={430} y={44} from={prev.boxesL ? '盒有标签' : '盒没标签'} to={cur.boxesL ? '盒有标签' : '盒没标签'} p={prev.boxesL === cur.boxesL ? 1 : last} size={24} weight={500} />
      <Roll x={310} y={296} from={`${prev.count} 种`} to={`${cur.count} 种`} p={last} size={30} weight={500} color={C.alert} opacity={intro} />
    </Stage>
  );
}

export default { width: 620, height: 340, captions: CAPTIONS, Scene };
