// C3 开头的例子：3 种菜打 5 份 ↔ 5 个 ★ 和 2 根 | 排成一排。
// 托盘的两道内墙滑下来变成两根隔板；之后隔板挪位置，★ 跟着让位，打法随之改变。
import React from 'react';
import { Box, C, Roll, Stage, Txt, glide, mix, pop, prog, timeline, useTime } from '../kit.jsx';

const CAPTIONS = [
  { dur: 3.4, text: '3 种菜打 5 份，同一种可以打多份。托盘里这一种打法是 (2, 1, 2)：菜 1 两份、菜 2 一份、菜 3 两份。' },
  { dur: 3.8, text: '把 5 份饭倒出来排成一排，托盘中间的两道隔墙落下来，变成 2 根隔板：★★ | ★ | ★★。' },
  { dur: 3.2, text: '换一种打法 (0, 3, 2)：★ 还是 5 个，只是隔板挪了位置。' },
  { dur: 3.2, text: '(5, 0, 0)：两根隔板挤到最后，后两段是空的，那两种菜一份没打。' },
  { dur: 4, text: '所以每种打法 ⇔ 7 个位置里挑 2 个放隔板。答案 C(7, 2) = 21。' },
  { dur: 4.6, text: '一般地：n 类就切 n − 1 刀，r 个物体加 n − 1 根隔板共 n + r − 1 个位置，答案 C(n + r − 1, r)。' },
];
const T = timeline(CAPTIONS).steps;

const CONFIGS = [
  [2, 1, 2],
  [0, 3, 2],
  [5, 0, 0],
];
function slots([a, b]) {
  const stars = [];
  const bars = [];
  for (let i = 0; i < 7; i += 1) {
    if (i === a || i === a + b + 1) bars.push(i);
    else stars.push(i);
  }
  return { stars, bars };
}
const LAYOUTS = CONFIGS.map(slots);

const GAP = 70;
const slotX = (i) => 90 + i * GAP;
const ROW_Y = 222;
// 托盘：4 道墙，3 个格
const WALL_X = [75, 225, 375, 525];
const TRAY_TOP = 52;
const TRAY_BOT = 132;
const CELL_C = [150, 300, 450];
const STAR_Y = 92;

function Star({ x, y, s = 1 }) {
  const pts = Array.from({ length: 10 }, (_, k) => {
    const r = k % 2 ? 9 : 21;
    const a = (Math.PI / 5) * k - Math.PI / 2;
    return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`;
  }).join(' ');
  return (
    <g style={{ translate: `${x}px ${y}px`, scale: String(s) }}>
      <polygon points={pts} style={{ fill: C.yellow, stroke: C.inkYellow, strokeWidth: 1.6, strokeLinejoin: 'round' }} />
    </g>
  );
}

// 位置编号随打法切换平滑插值（第 3、4 段各切一次）
function slotAt(t, kind, idx, delay = 0) {
  const p1 = glide(t, T[2].start + 0.15 + delay, 1.1);
  const p2 = glide(t, T[3].start + 0.15 + delay, 1.1);
  return mix(mix(LAYOUTS[0][kind][idx], LAYOUTS[1][kind][idx], p1), LAYOUTS[2][kind][idx], p2);
}

function Scene() {
  const t = useTime();
  const pour = (d = 0) => glide(t, T[1].start + 0.15 + d, 1.3);
  const wallFall = glide(t, T[1].start + 0.55, 1.3);
  const trayGone = prog(t, T[1].start + 0.2, 0.9);
  const numOn = (i) => prog(t, T[4].start + 0.1 + i * 0.09, 0.45);
  const pick = glide(t, T[4].start + 0.9, 0.6);
  const general = glide(t, T[5].start + 0.1, 0.7);

  const inTray = [];
  CONFIGS[0].forEach((n, b) => {
    for (let k = 0; k < n; k += 1) inTray.push([CELL_C[b] + (k - (n - 1) / 2) * 48, STAR_Y]);
  });

  // 当前打法的每一位：分别在两次切换时滚动
  const sw1 = prog(t, T[2].start + 0.5, 0.5);
  const sw2 = prog(t, T[3].start + 0.5, 0.5);
  const tupleOn = prog(t, T[1].start + 1.2, 0.5);

  return (
    <Stage width={600} height={340}>
      {/* 托盘底与外墙：收缩消失 */}
      <line x1={WALL_X[0]} y1={TRAY_BOT} x2={WALL_X[3]} y2={TRAY_BOT} style={{ stroke: C.text, strokeWidth: 3, strokeLinecap: 'round', opacity: 1 - trayGone, scale: `${1 - trayGone * 0.6} 1`, transformOrigin: '300px 0' }} />
      {[0, 3].map((w) => (
        <line key={w} x1={WALL_X[w]} y1={mix(TRAY_TOP, TRAY_BOT, trayGone)} x2={WALL_X[w]} y2={TRAY_BOT} style={{ stroke: C.text, strokeWidth: 3, strokeLinecap: 'round', opacity: 1 - trayGone }} />
      ))}
      {CELL_C.map((x, b) => (
        <Txt key={b} x={x} y={TRAY_BOT + 26} size={22} color={C.gray} opacity={1 - trayGone}>
          {`菜 ${b + 1}`}
        </Txt>
      ))}

      {/* 7 个位置与编号：从左到右依次出现 */}
      {Array.from({ length: 7 }, (_, i) => (
        <g key={i} style={{ opacity: numOn(i) }}>
          <Box x={slotX(i) - 28} y={ROW_Y - 36} w={56} h={72} r={12} fill="none" stroke={C.border} dashed />
          <Txt x={slotX(i)} y={ROW_Y + 56 + (1 - numOn(i)) * 10} size={22} color={C.gray}>
            {i + 1}
          </Txt>
        </g>
      ))}

      {/* 两道内墙 → 两根隔板 */}
      {[0, 1].map((k) => {
        const wx = WALL_X[k + 1];
        const bx = slotX(slotAt(t, 'bars', k, k * 0.08));
        const x = mix(wx, bx, wallFall);
        const top = mix(TRAY_TOP, ROW_Y - 30, wallFall);
        const h = mix(TRAY_BOT - TRAY_TOP, 60, wallFall);
        const w = mix(3, 7, wallFall);
        return (
          <g key={k}>
            <Box x={x - 26} y={ROW_Y - 34} w={52} h={68} r={12} fill={C.peach} stroke="none" scale={pick} opacity={pick > 0 ? 1 : 0} />
            <rect x={x - w / 2} y={top} width={w} height={h} rx={w / 2} style={{ fill: C.text }} />
          </g>
        );
      })}

      {/* 5 个 ★：从托盘倒进一排，之后随隔板让位 */}
      {inTray.map(([sx, sy], k) => {
        const p = pour(k * 0.07);
        const tx = slotX(slotAt(t, 'stars', k, 0.04 * k));
        // 倒出来时走一条向上拱起的弧线
        const x = mix(sx, tx, p);
        const y = mix(sy, ROW_Y, p) - Math.sin(Math.PI * p) * 40;
        return <Star key={k} x={x} y={y} s={pop(t, 0.2 + k * 0.12)} />;
      })}

      {/* 当前打法 → 一般公式 */}
      <g style={{ opacity: tupleOn * (1 - general) }}>
        <Txt x={250} y={134} size={28} weight={500}>(</Txt>
        <Txt x={350} y={134} size={28} weight={500}>)</Txt>
        {[0, 1, 2].map((d) => (
          <g key={d}>
            <Roll x={270 + d * 30} y={136} from={String(CONFIGS[sw1 > 0 && sw2 > 0 ? 1 : 0][d])} to={String(CONFIGS[sw2 > 0 ? 2 : sw1 > 0 ? 1 : 0][d])} p={sw2 > 0 ? sw2 : sw1} size={28} weight={500} />
            {d < 2 && <Txt x={283 + d * 30} y={140} size={28} weight={500}>,</Txt>}
          </g>
        ))}
      </g>
      <Txt x={300} y={136 + (1 - general) * 16} size={28} weight={500} opacity={general}>
        C(n + r − 1, r)
      </Txt>
      <Txt x={300} y={314 + (1 - pick) * 12} size={24} weight={500} color={C.alert} opacity={pick * (1 - general)}>
        C(7, 2) = 21
      </Txt>
      <Txt x={300} y={314 + (1 - general) * 12} size={22} color={C.gray} opacity={general}>
        r 个 ★ + (n − 1) 根 |，共 n + r − 1 个位置
      </Txt>
    </Stage>
  );
}

export default { width: 600, height: 340, captions: CAPTIONS, Scene };
