// L1「必要与充分」：课件例 Being divisible by 4 is sufficient for being an even number。
// 1–12 从一排飞进两个圈（归属由代码判断）；小圈整个在大圈里 = p → q；
// 一个点从外面钻进小圈，必须先穿过大圈的边 = q 是必要条件；6 停在大圈里、小圈外 = 反方向推不出。
import React from 'react';
import { C, Stage, Txt, along, blend, glide, lin, prog, timeline, useTime } from '../kit.jsx';

const CAPTIONS = [
  { dur: 5, text: '把 1 到 12 归位：被 4 整除的进小圈，偶数进大圈，奇数留在外面。' },
  { dur: 5.4, text: '小圈整个落在大圈里：被 4 整除的数一定是偶数。p：被 4 整除，q：偶数，p → q。' },
  { dur: 4.6, text: '所以 p 是 q 的充分条件：有了 p，q 就有了保证。' },
  { dur: 5.4, text: '想进小圈，必须先穿过大圈的边：没有 q 就不可能有 p。所以 q 是 p 的必要条件。' },
  { dur: 5.2, text: '6 在大圈里、小圈外：偶数不一定被 4 整除。q 推不出 p，q 不是 p 的充分条件。' },
];
const T = timeline(CAPTIONS).steps;

const BIG = { x: 300, y: 204, r: 132 };
const SMALL = { x: 300, y: 222, r: 72 };
const SPOT = {
  4: [262, 246], 8: [338, 246], 12: [300, 276],
  2: [214, 150], 6: [386, 150], 10: [392, 262],
  1: [70, 130], 3: [70, 210], 5: [70, 290], 7: [530, 130], 9: [530, 210], 11: [530, 290],
};
const NUMS = Array.from({ length: 12 }, (_, i) => i + 1);
const zone = (n) => (n % 4 === 0 ? 'small' : n % 2 === 0 ? 'big' : 'out');
// 由代码核对摆位与归属一致
const inside = ([x, y], c) => Math.hypot(x - c.x, y - c.y) < c.r - 14;
NUMS.forEach((n) => {
  const z = zone(n);
  const ok = z === 'small' ? inside(SPOT[n], SMALL) : z === 'big' ? inside(SPOT[n], BIG) && !inside(SPOT[n], SMALL) : !inside(SPOT[n], BIG);
  if (!ok) throw new Error(`${n} 摆错了圈`);
});

const PROBE_AT = T[3].start + 0.4;
const PROBE_DUR = 2.2;
const PROBE_FROM = [40, 252];
const PROBE_TO = [300, 212];
// 探针第一次进入圆 c 时走过的比例
const crossing = (c) => {
  for (let i = 0; i <= 400; i += 1) {
    const [x, y] = along(...PROBE_FROM, ...PROBE_TO, i / 400);
    if (Math.hypot(x - c.x, y - c.y) < c.r) return i / 400;
  }
  return 1;
};
const crossBig = crossing(BIG);
const crossSmall = crossing(SMALL);

function Scene() {
  const t = useTime();
  const draw = glide(t, 0.2, 1.2);
  const smallFill = prog(t, T[1].start + 0.3, 0.8);
  const head = prog(t, T[1].start + 1.4, 0.6);
  const suff = prog(t, T[2].start + 0.3, 0.6);
  const nec = prog(t, T[3].start + 2.4, 0.6);
  const six = prog(t, T[4].start + 0.3, 0.6);

  // 探针：从左边匀速走到小圈中心
  const pp = lin(t, PROBE_AT, PROBE_DUR);
  const [px, py] = along(...PROBE_FROM, ...PROBE_TO, pp);
  const probeOn = prog(t, PROBE_AT - 0.2, 0.3) * (1 - prog(t, T[4].start, 0.5));
  const flashBig = prog(t, PROBE_AT + crossBig * PROBE_DUR - 0.05, 0.15) * (1 - prog(t, PROBE_AT + crossBig * PROBE_DUR + 0.5, 0.8));
  const flashSmall = prog(t, PROBE_AT + crossSmall * PROBE_DUR - 0.05, 0.15) * (1 - prog(t, PROBE_AT + crossSmall * PROBE_DUR + 0.5, 0.8));

  return (
    <Stage width={600} height={360}>
      <circle cx={BIG.x} cy={BIG.y} r={BIG.r} pathLength={1} style={{ fill: C.yellow, fillOpacity: 0.55 * draw, stroke: blend(C.text, C.alert, flashBig), strokeWidth: 2 + 2 * flashBig, strokeDasharray: draw < 1 ? `${draw} 1` : 'none' }} />
      <circle cx={SMALL.x} cy={SMALL.y} r={SMALL.r} pathLength={1} style={{ fill: blend(C.yellow, C.blue, smallFill), stroke: blend(C.text, C.alert, flashSmall), strokeWidth: 2 + 2 * flashSmall, strokeDasharray: glide(t, 0.6, 1.2) < 1 ? `${glide(t, 0.6, 1.2)} 1` : 'none' }} />
      <Txt x={BIG.x} y={BIG.y - BIG.r + 26} size={22} color={C.inkYellow} opacity={draw}>偶数 q</Txt>
      <Txt x={SMALL.x} y={SMALL.y - 42} size={22} color={C.inkBlue} opacity={glide(t, 0.8, 1)}>被 4 整除 p</Txt>

      {NUMS.map((n, i) => {
        const p = glide(t, 0.8 + i * 0.16, 1.1);
        const [x, y] = along(48 + i * 46, 36, ...SPOT[n], p, i < 6 ? 40 : -40);
        const isSix = n === 6;
        return (
          <g key={n} style={{ opacity: prog(t, 0.1 + i * 0.05, 0.4) }}>
            {isSix && <circle cx={x} cy={y} r={20 + 6 * six} style={{ fill: 'none', stroke: C.alert, strokeWidth: 2.2, opacity: six }} />}
            <Txt x={x} y={y} size={24} weight={zone(n) === 'out' ? 400 : 500} color={zone(n) === 'out' ? C.gray : C.text}>
              {n}
            </Txt>
          </g>
        );
      })}

      {/* 顶部：p → q，两端分别挂上「充分」「必要」 */}
      <g style={{ opacity: head }}>
        <Txt x={270} y={30 + (1 - head) * 10} size={28} weight={500} color={C.inkBlue}>p</Txt>
        <Txt x={300} y={30 + (1 - head) * 10} size={28}>→</Txt>
        <Txt x={330} y={30 + (1 - head) * 10} size={28} weight={500} color={C.inkYellow}>q</Txt>
      </g>
      <Txt x={244 - (1 - suff) * 16} y={30} size={22} anchor="end" color={C.inkBlue} opacity={suff}>充分条件</Txt>
      <Txt x={356 + (1 - nec) * 16} y={30} size={22} anchor="start" color={C.inkYellow} opacity={nec}>必要条件</Txt>

      <circle cx={px} cy={py} r={9} style={{ fill: C.alert, opacity: probeOn }} />
      <Txt x={490} y={336} size={22} color={C.alert} opacity={six}>
        6：q 真 p 假
      </Txt>
    </Stage>
  );
}

export default { width: 600, height: 360, captions: CAPTIONS, Scene };
