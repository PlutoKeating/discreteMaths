// R2 第 1 节「三种性质」：A = {a,b,c} 的每个点向陪域 B = {1,2,3} 射一支箭。
// b 的箭撞上 a 已经射中的 1，1 抖动变色（不是单射）；射完后没人射中的 3 暗下去（不是满射）。
// 最后 b 的箭头沿弧线挪到 3，1 恢复平静、3 亮起来，变成双射。命中次数在每个点旁边滚动。
import React from 'react';
import { Arrow, C, Node, Roll, Stage, Txt, blend, glide, lin, pop, prog, timeline, useTime } from '../kit.jsx';

const A = ['a', 'b', 'c'];
const B = ['1', '2', '3'];
const F1 = [0, 0, 1]; // a→1, b→1, c→2：card 图 4「不单也不满」
const F2 = [0, 2, 1]; // b 改射 3：双射
const AX = 150;
const BX = 420;
const Y = (i) => 112 + i * 86;
const NR = 24;

const SHOT = 0.75;
const shotAt = A.map((_, i) => 0.6 + i * 1.05);
const hitAt = shotAt.map((s) => s + SHOT);

const CAPTIONS = [
  { dur: 4.4, text: '定义域里每个点射出一支箭，指向它的像。b 的箭也射中 1，和 a 撞在同一点：1 有两个原像，f 不是单射。' },
  { dur: 3.6, text: '箭射完了，陪域里的 3 一支箭也没接到：3 不在值域里，f 不是满射。' },
  { dur: 5.2, text: '把 b 的箭挪到 3：陪域每个点恰好被射中一次，既是单射又是满射，f 是双射。' },
];
const T = timeline(CAPTIONS).steps;
const MOVE = T[2].start + 0.3;
const MOVE_DUR = 1.1;
const DIM = T[1].start + 0.3;

// 每个陪域点的命中次数变化：[时刻, 次数]
const hitsOf = B.map((_, j) => {
  const ch = [[-1, 0]];
  let n = 0;
  F1.forEach((tgt, i) => {
    if (tgt === j) ch.push([hitAt[i], (n += 1)]);
  });
  F1.forEach((tgt, i) => {
    if (tgt !== F2[i] && tgt === j) ch.push([MOVE + MOVE_DUR * 0.6, (n -= 1)]);
    if (tgt !== F2[i] && F2[i] === j) ch.push([MOVE + MOVE_DUR, (n += 1)]);
  });
  return ch;
});
const collide = B.map((_, j) => hitsOf[j].find(([, n]) => n === 2)?.[0]);
const injective = (f) => new Set(f).size === f.length;
const onto = (f) => B.every((_, j) => f.includes(j));

function rollState(t, changes, dur = 0.4) {
  let i = 0;
  while (i + 1 < changes.length && t >= changes[i + 1][0]) i += 1;
  if (i === 0) return { from: changes[0][1], to: changes[0][1], p: 1 };
  return { from: changes[i - 1][1], to: changes[i][1], p: prog(t, changes[i][0], dur) };
}

const shake = (t, at) => (at === undefined ? 0 : Math.sin((t - at) * 42) * 7 * (t > at ? 1 - prog(t, at, 0.8) : 0));

const VERDICT = [
  { name: '单射', x: 190, ch: [[-1, '?'], [collide[0], injective(F1) ? '✓' : '✗'], [MOVE + MOVE_DUR, injective(F2) ? '✓' : '✗']] },
  { name: '满射', x: 390, ch: [[-1, '?'], [DIM, onto(F1) ? '✓' : '✗'], [MOVE + MOVE_DUR, onto(F2) ? '✓' : '✗']] },
];

function Scene() {
  const t = useTime();
  const move = glide(t, MOVE, MOVE_DUR);
  const allOk = prog(t, MOVE + MOVE_DUR, 0.6);

  return (
    <Stage width={580} height={380}>
      {VERDICT.map((v) => {
        const s = rollState(t, v.ch);
        const bad = s.to === '✗' ? s.p : s.from === '✗' ? 1 - s.p : 0;
        const good = s.to === '✓' ? s.p : 0;
        return (
          <g key={v.name}>
            <rect x={v.x - 72} y={20} width={144} height={42} rx={21} style={{ fill: blend(blend(C.neutral, C.peach, bad), C.blue, good) }} />
            <Txt x={v.x - 18} y={42} size={22}>
              {v.name}
            </Txt>
            <Roll x={v.x + 36} y={42} from={s.from} to={s.to} p={s.p} size={22} weight={500} />
          </g>
        );
      })}

      {A.map((_, i) => {
        const s = shotAt[i];
        const p = glide(t, s, SHOT);
        const tgtY = F1[i] === F2[i] ? Y(F1[i]) : Y(F1[i]) + (Y(F2[i]) - Y(F1[i])) * move;
        const bend = F1[i] === F2[i] ? 0 : -40 * Math.sin(Math.PI * move);
        const moving = F1[i] !== F2[i] && move > 0 && move < 1;
        return <Arrow key={i} x1={AX} y1={Y(i)} x2={BX} y2={tgtY} r1={NR} r2={NR} bend={bend} p={p} color={moving ? C.alert : C.text} width={moving ? 2.6 : 2} />;
      })}

      {A.map((name, i) => (
        <Node key={name} x={AX} y={Y(i)} r={NR} label={name} size={24} scale={pop(t, 0.05 + i * 0.08)} />
      ))}
      {B.map((name, j) => {
        const hits = rollState(t, hitsOf[j], 0.35);
        const dx = shake(t, collide[j]);
        const crowd = collide[j] !== undefined ? prog(t, collide[j], 0.3) * (1 - prog(t, MOVE + MOVE_DUR * 0.6, 0.5)) : 0;
        const lonely = hitsOf[j].length === 1 || hitsOf[j][1][0] > DIM ? prog(t, DIM, 0.6) * (1 - prog(t, MOVE + MOVE_DUR, 0.5)) : 0;
        const fill = blend(blend(blend(C.surface, C.peach, crowd), C.neutral, lonely), C.blue, allOk);
        return (
          <g key={name}>
            <Node x={BX + dx} y={Y(j)} r={NR} label={name} size={24} fill={fill} stroke={blend(C.text, C.gray, lonely)} color={blend(C.text, C.gray, lonely)} opacity={1 - 0.45 * lonely} scale={pop(t, 0.2 + j * 0.08)} />
            <Txt x={BX + 44} y={Y(j)} size={22} color={C.gray} anchor="start" opacity={prog(t, 0.4, 0.5)}>
              ×
            </Txt>
            <Roll x={BX + 66} y={Y(j)} from={String(hits.from)} to={String(hits.to)} p={hits.p} size={22} weight={500} anchor="start" color={hits.to === 2 ? C.alert : hits.to === 0 ? C.gray : C.text} />
          </g>
        );
      })}

      <Txt x={AX} y={360} size={22} color={C.gray}>
        定义域 A
      </Txt>
      <Txt x={BX} y={360} size={22} color={C.gray}>
        陪域 B
      </Txt>
    </Stage>
  );
}

export default { width: 580, height: 380, captions: CAPTIONS, Scene };
