// C4 物体、盒子都不可区分：4 个相同的球。从一整堆开始，每次把一个球沿弧线挪到另一堆，
// 依次经过 4 的全部整数拆分（由代码从大到小生成），右侧清单逐条记下、计数滚动；最后按盒子数划掉堆太多的。
import React from 'react';
import { C, Roll, Stage, Txt, glide, mix, pop, prog, timeline, useTime } from '../kit.jsx';

const R = 4;
const BOXES = 3; // 结尾演示「至多 3 个盒子」
function partitions(n, max = n) {
  if (n === 0) return [[]];
  const out = [];
  for (let k = Math.min(n, max); k >= 1; k -= 1) partitions(n - k, k).forEach((p) => out.push([k, ...p]));
  return out;
}
const PARTS = partitions(R);
// 相邻两种拆分之间：哪一堆拿走一个、放到哪一堆（这里每一步恰好只挪一个球）
const MOVES = PARTS.slice(1).map((p, k) => {
  const q = PARTS[k];
  const len = Math.max(p.length, q.length);
  let from = -1;
  let to = -1;
  for (let h = 0; h < len; h += 1) {
    const d = (p[h] || 0) - (q[h] || 0);
    if (d === -1) from = h;
    if (d === 1) to = h;
  }
  return { from, to };
});
const KEEP = PARTS.filter((p) => p.length <= BOXES).length;

const CAPTIONS = [
  { dur: 4.4, text: `${R} 个相同的球放进相同的盒子：球分不出，盒子也分不出，只看「分成几堆、每堆几个」。先全放一堆：${R}。` },
  { dur: 1.2 + MOVES.length * 1.5, text: `每次从一堆里拿一个球挪到别处，从大到小列出：${PARTS.slice(1).map((p) => p.join(' + ')).join('，')}。` },
  { dur: 4.0, text: `后一个数不超过前一个数，这样列不重不漏：${R} 的整数拆分共 ${PARTS.length} 种。` },
  { dur: 4.8, text: `如果只有 ${BOXES} 个盒子，堆数不能超过 ${BOXES}：${PARTS.filter((p) => p.length > BOXES).map((p) => p.join(' + ')).join('、')} 划掉，剩 ${KEEP} 种。` },
];
const T = timeline(CAPTIONS).steps;
const MOVE_AT = (k) => T[1].start + 0.4 + k * 1.5;

const heapX = (h) => 70 + h * 78;
const ballY = (k) => 262 - k * 40;
const listY = (k) => 56 + k * 46;

// 每个球在每种拆分里的位置（堆号、层号）
const BALLS = [];
{
  let heaps = [Array.from({ length: R }, (_, i) => i)];
  BALLS.push(heaps.map((h) => [...h]));
  MOVES.forEach(({ from, to }) => {
    heaps = heaps.map((h) => [...h]);
    const b = heaps[from].pop();
    while (heaps.length <= to) heaps.push([]);
    heaps[to].push(b);
    BALLS.push(heaps);
  });
}
const where = (s, b) => {
  const h = BALLS[s].findIndex((heap) => heap.includes(b));
  return [heapX(h), ballY(BALLS[s][h].indexOf(b))];
};

function Scene() {
  const t = useTime();
  const done = MOVES.filter((_, k) => t >= MOVE_AT(k) + 0.9).length;
  const cross = prog(t, T[3].start + 0.6, 0.7);

  return (
    <Stage width={600} height={340}>
      <line x1={36} y1={286} x2={360} y2={286} style={{ stroke: C.border, strokeWidth: 2 }} />
      {Array.from({ length: R }, (_, b) => {
        let [x, y] = where(0, b);
        MOVES.forEach((_, k) => {
          const p = glide(t, MOVE_AT(k), 1.0);
          if (p <= 0) return;
          const [x1, y1] = where(k + 1, b);
          const moving = x1 !== x || y1 !== y;
          const lift = moving ? Math.sin(Math.PI * p) * 50 : 0;
          x = mix(x, x1, p);
          y = mix(y, y1, p) - lift;
        });
        return (
          <g key={b} style={{ translate: `${x}px ${y}px`, scale: String(pop(t, 0.2 + b * 0.12)) }}>
            <circle r={18} style={{ fill: C.yellow, stroke: C.inkYellow, strokeWidth: 1.8 }} />
          </g>
        );
      })}

      {/* 清单 */}
      {PARTS.map((p, k) => {
        const at = k === 0 ? 1.4 : MOVE_AT(k - 1) + 0.8;
        const on = prog(t, at, 0.5);
        const drop = p.length > BOXES;
        const w = p.join(' + ').length * 13;
        return (
          <g key={k} style={{ opacity: on * (drop ? 1 - cross * 0.55 : 1) }}>
            <Txt x={400 + (1 - on) * 24} y={listY(k)} size={26} weight={500} anchor="start" color={k === done && cross === 0 ? C.alert : C.text}>
              {p.join(' + ')}
            </Txt>
            <Txt x={374} y={listY(k)} size={22} color={C.gray} opacity={on}>{String(k + 1)}</Txt>
            {drop && <line x1={394} y1={listY(k)} x2={394 + mix(0, w + 12, cross)} y2={listY(k)} style={{ stroke: C.alert, strokeWidth: 2.4 }} />}
          </g>
        );
      })}

      <Roll
        x={500}
        y={310}
        from={cross > 0 ? `${PARTS.length} 种` : `${Math.max(1, done)} 种`}
        to={cross > 0 ? `${KEEP} 种` : `${done + 1} 种`}
        p={cross > 0 ? cross : done > 0 ? prog(t, MOVE_AT(done - 1) + 0.8, 0.4) : 1}
        size={28}
        weight={500}
        color={C.alert}
        opacity={prog(t, 1.4, 0.5)}
      />
    </Stage>
  );
}

export default { width: 600, height: 340, captions: CAPTIONS, Scene };
