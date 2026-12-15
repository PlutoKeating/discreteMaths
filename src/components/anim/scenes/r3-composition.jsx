// R3 例 6（课件例题）：S ∘ R。三列点：{1,2,3} —R→ {1,2,3,4} —S→ {0,1,2}。
// 每条两步路由一个点走完：先沿蓝色的 R 箭头到中转站，再沿黄色的 S 箭头到终点，身后拖出一条红色的直达边。
// 走完后 S 里没人接的 (2,0) 闪一下，中间一列与 R、S 的箭头退场，只留下 S ∘ R。
import React from 'react';
import { Arrow, C, Node, Roll, Stage, Txt, along, blend, glide, lin, pop, prog, timeline, useTime } from '../kit.jsx';

const X = [1, 2, 3];
const Ymid = [1, 2, 3, 4];
const Z = [0, 1, 2];
const R = [[1, 1], [1, 4], [2, 3], [3, 1], [3, 4]];
const S = [[1, 0], [1, 2], [2, 0], [3, 1], [3, 2], [4, 1]];
// 接龙：R 的终点接 S 的起点
const PATHS = R.flatMap(([a, b]) => S.filter(([b2]) => b2 === b).map(([, c]) => [a, b, c]));
const RESULT = [...new Set(PATHS.map(([a, , c]) => `${a},${c}`))].map((k) => k.split(',').map(Number));
const UNUSED = S.filter(([b]) => !R.some(([, b2]) => b2 === b));

const COL = [90, 310, 530];
const pos = {
  x: (v) => [COL[0], 100 + X.indexOf(v) * 90],
  y: (v) => [COL[1], 70 + Ymid.indexOf(v) * 75],
  z: (v) => [COL[2], 100 + Z.indexOf(v) * 90],
};
const NR = 22;

const INTRO = 4.0;
const GAP = 0.8;
const TRAVEL = 1.3;
const byStart = X.map((a) => PATHS.filter((p) => p[0] === a));
const pathAt = new Map();
const groupDur = byStart.map((g) => Math.max(3.6, (g.length - 1) * GAP + TRAVEL + 0.9));
{
  let s = INTRO;
  byStart.forEach((g, k) => {
    g.forEach((p, n) => pathAt.set(p.join(), s + 0.2 + n * GAP));
    s += groupDur[k];
  });
}
const pairs = (list) => list.map(([a, c]) => `(${a},${c})`).join('、');
const CAPTIONS = [
  { dur: INTRO, text: 'R 从 {1,2,3} 到 {1,2,3,4}（蓝），S 从 {1,2,3,4} 到 {0,1,2}（黄）。S ∘ R 先走 R，再走 S。' },
  ...byStart.map((g, k) => ({
    dur: groupDur[k],
    text: `从 ${X[k]} 出发：${g.map(([a, b, c]) => `${a} → ${b} → ${c}`).join('，')}。拖出 ${pairs(g.map(([a, , c]) => [a, c]))}。`,
  })),
  { dur: 5.2, text: `S 里的 ${pairs(UNUSED)} 没人接：R 里没有以 ${UNUSED[0][0]} 结尾的有序对。S ∘ R 共 ${RESULT.length} 个有序对。` },
];
const T = timeline(CAPTIONS).steps;
const END = T[T.length - 1].start;

function Scene() {
  const t = useTime();
  const outro = glide(t, END + 1.6, 1.2);
  const done = PATHS.filter((p) => t >= pathAt.get(p.join()) + TRAVEL).length;
  const lastDone = PATHS.map((p) => pathAt.get(p.join()) + TRAVEL).filter((s) => s <= t).pop();
  const countP = lastDone === undefined ? 1 : prog(t, lastDone, 0.35);
  const warn = prog(t, END + 0.2, 0.4) * (1 - prog(t, END + 1.8, 0.6));

  return (
    <Stage width={620} height={380}>
      <Txt x={(COL[0] + COL[1]) / 2} y={24} size={24} weight={500} color={C.inkBlue} opacity={prog(t, 0.3, 0.5) * (1 - outro)}>
        R
      </Txt>
      <Txt x={(COL[1] + COL[2]) / 2} y={24} size={24} weight={500} color={C.inkYellow} opacity={prog(t, 1.6, 0.5) * (1 - outro)}>
        S
      </Txt>

      {R.map(([a, b], k) => {
        const [x1, y1] = pos.x(a);
        const [x2, y2] = pos.y(b);
        return <Arrow key={`r${k}`} x1={x1} y1={y1} x2={x2} y2={y2} r1={NR} r2={NR} p={glide(t, 0.3 + k * 0.22, 0.6)} color={C.inkBlue} width={2} opacity={1 - 0.8 * outro} />;
      })}
      {S.map(([b, c], k) => {
        const [x1, y1] = pos.y(b);
        const [x2, y2] = pos.z(c);
        const isUnused = UNUSED.some(([u, v]) => u === b && v === c);
        return (
          <Arrow
            key={`s${k}`}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            r1={NR}
            r2={NR}
            p={glide(t, 1.6 + k * 0.22, 0.6)}
            color={isUnused ? blend(C.inkYellow, C.alert, warn) : C.inkYellow}
            width={isUnused ? 2 + 2 * warn : 2}
            dashed={isUnused && warn > 0.5}
            opacity={1 - 0.8 * outro}
          />
        );
      })}

      {/* 直达边：跟着走路的点长出来 */}
      {PATHS.map((p) => {
        const [a, , c] = p;
        const s = pathAt.get(p.join());
        const [x1, y1] = pos.x(a);
        const [x2, y2] = pos.z(c);
        return <Arrow key={`d${p.join()}`} x1={x1} y1={y1} x2={x2} y2={y2} r1={NR} r2={NR} bend={-30} p={lin(t, s, TRAVEL)} color={C.alert} width={2.2} opacity={0.35 + 0.65 * outro + 0.4 * (1 - prog(t, s + TRAVEL, 0.6))} />;
      })}
      {PATHS.map((p) => {
        const [a, b, c] = p;
        const s = pathAt.get(p.join());
        const q = lin(t, s, TRAVEL);
        if (q <= 0 || q >= 1) return null;
        const [x, y] = q < 0.5 ? along(...pos.x(a), ...pos.y(b), q * 2) : along(...pos.y(b), ...pos.z(c), q * 2 - 1);
        return <circle key={`m${p.join()}`} cx={x} cy={y} r={8} style={{ fill: C.alert }} />;
      })}

      {X.map((v, n) => (
        <Node key={`x${v}`} {...{ x: pos.x(v)[0], y: pos.x(v)[1] }} r={NR} label={v} size={22} scale={pop(t, 0.05 + n * 0.06)} />
      ))}
      {Ymid.map((v, n) => {
        const ring = UNUSED.some(([b]) => b === v) ? warn : 0;
        return <Node key={`y${v}`} x={pos.y(v)[0]} y={pos.y(v)[1]} r={NR} label={v} size={22} fill={blend(C.surface, C.peach, ring)} scale={pop(t, 0.2 + n * 0.06)} opacity={1 - 0.75 * outro} />;
      })}
      {Z.map((v, n) => (
        <Node key={`z${v}`} x={pos.z(v)[0]} y={pos.z(v)[1]} r={NR} label={v} size={22} scale={pop(t, 1.4 + n * 0.06)} />
      ))}

      <Txt x={COL[1] - 20} y={362} size={24} weight={500} anchor="end" color={C.alert} opacity={prog(t, INTRO, 0.5)}>
        S ∘ R：
      </Txt>
      <Roll x={COL[1] - 10} y={362} from={String(Math.max(0, done - 1))} to={String(done)} p={countP} size={24} weight={500} anchor="start" color={C.alert} opacity={prog(t, INTRO, 0.5)} />
      <Txt x={COL[1] + 22} y={362} size={24} weight={500} anchor="start" color={C.alert} opacity={prog(t, INTRO, 0.5)}>
        个有序对
      </Txt>
    </Stage>
  );
}

export default { width: 620, height: 380, captions: CAPTIONS, Scene };
