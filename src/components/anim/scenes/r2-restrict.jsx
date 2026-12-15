// R2 例 2（Test 02 Q1d）：h(x) = |x/2|。一条水平线 y = c 在图上上下滑动，交点随之移动：
// c < 0 时碰不到图像（不满）；c 越过 0 时交点从原点一分为二向两边分开（不单）。
// 然后负半轴与左半支退场（缩陪域、砍定义域），再扫一遍，每条水平线只剩一个交点 x = 2y。
import React from 'react';
import { C, Stage, Txt, glide, mix, prog, timeline, useTime } from '../kit.jsx';

const h = (x) => Math.abs(x / 2);
const OX = 300;
const OY = 250;
const S = 40;
const X_MAX = 6.5;
const px = (x) => OX + x * S;
const py = (y) => OY - y * S;

const CAPTIONS = [
  { dur: 3.2, text: 'h(x) = |x/2|，从 ℝ 到 ℝ。图像是一个 V。' },
  { dur: 4.2, text: '水平线 y = −1 碰不到图像：h(x) ≥ 0，陪域里的 −1 没有原像，h 不是满射。' },
  { dur: 4.6, text: '水平线升到 y = 1，交点从原点一分为二：h(2) = h(−2) = 1，2 ≠ −2，h 不是单射。' },
  { dur: 4.6, text: '陪域缩成值域 [0, +∞)，定义域砍到 [0, +∞)：负半轴和左半支退场。' },
  { dur: 5.4, text: '再扫一遍：每条 y ≥ 0 的水平线恰好碰到一点 x = 2y。h 成为双射，h⁻¹(y) = 2y。' },
];
const T = timeline(CAPTIONS).steps;

// 水平线的高度 c(t)
function level(t) {
  let c = mix(-2.3, -1, glide(t, T[1].start + 0.2, 0.9));
  c = mix(c, 1, glide(t, T[2].start + 0.2, 1.6));
  c = mix(c, 0, glide(t, T[4].start + 0.2, 1.0));
  c = mix(c, 2.8, glide(t, T[4].start + 1.3, 2.2));
  return c;
}

const branch = (sign) => {
  const pts = [];
  for (let k = 0; k <= 26; k += 1) {
    const x = (sign * X_MAX * k) / 26;
    pts.push(`${px(x).toFixed(1)},${py(h(x)).toFixed(1)}`);
  }
  return `M${pts.join(' L')}`;
};

function Scene() {
  const t = useTime();
  const draw = glide(t, 0.3, 1.6);
  const c = level(t);
  const probeOn = prog(t, T[1].start, 0.5);
  const cut = glide(t, T[3].start + 0.3, 1.4);
  const noPre = prog(t, T[1].start + 0.9, 0.6) * (1 - cut);
  const hit = Math.min(1, Math.max(0, c * 6)) * probeOn;
  const twoMark = prog(t, T[2].start + 1.6, 0.5) * (1 - prog(t, T[3].start + 0.2, 0.5));
  const inv = prog(t, T[4].start + 1.4, 0.5);
  const cy = py(c);

  return (
    <Stage width={600} height={370}>
      {/* 坐标轴：负半轴随限制退场 */}
      <line x1={20} y1={OY} x2={px(0)} y2={OY} style={{ stroke: C.gray, strokeWidth: 1.5, opacity: 1 - 0.75 * cut }} />
      <line x1={px(0)} y1={OY} x2={580} y2={OY} style={{ stroke: C.gray, strokeWidth: 1.5 }} />
      <line x1={OX} y1={py(0)} x2={OX} y2={22} style={{ stroke: C.gray, strokeWidth: 1.5 }} />
      <line x1={OX} y1={py(0)} x2={OX} y2={350} style={{ stroke: C.gray, strokeWidth: 1.5, opacity: 1 - 0.75 * cut }} />
      <line x1={OX} y1={py(0)} x2={OX} y2={350} style={{ stroke: C.alert, strokeWidth: 4, strokeLinecap: 'round', opacity: noPre }} />
      <Txt x={580} y={OY + 22} size={22} color={C.gray}>
        x
      </Txt>
      <Txt x={OX + 18} y={30} size={22} color={C.gray}>
        y
      </Txt>
      {[-4, -2, 2, 4].map((v) => (
        <g key={v} style={{ opacity: v < 0 ? 1 - 0.75 * cut : 1 }}>
          <line x1={px(v)} y1={OY - 5} x2={px(v)} y2={OY + 5} style={{ stroke: C.gray, strokeWidth: 1.5 }} />
          <Txt x={px(v)} y={OY + 24} size={22} color={C.gray}>
            {v < 0 ? `−${-v}` : v}
          </Txt>
        </g>
      ))}
      <Txt x={OX - 16} y={py(-1)} size={22} color={C.alert} anchor="end" opacity={noPre}>
        −1
      </Txt>

      {/* 图像：左半支随限制淡出 */}
      <path d={branch(-1)} pathLength={1} style={{ fill: 'none', stroke: C.text, strokeWidth: 3, strokeLinecap: 'round', strokeDasharray: `${draw} 1`, opacity: 1 - 0.8 * cut }} />
      <path d={branch(1)} pathLength={1} style={{ fill: 'none', stroke: C.text, strokeWidth: 3, strokeLinecap: 'round', strokeDasharray: `${draw} 1` }} />
      <Txt x={px(4.6)} y={py(3.2)} size={24} opacity={prog(t, 1.2, 0.6) * (1 - inv)}>
        y = |x/2|
      </Txt>

      {/* 水平线与交点 */}
      <line x1={20} y1={cy} x2={580} y2={cy} style={{ stroke: C.inkBlue, strokeWidth: 2.2, strokeDasharray: '7 6', opacity: probeOn }} />
      {[-1, 1].map((sg) => {
        const x = sg * 2 * Math.max(0, c);
        const op = hit * (sg < 0 ? 1 - cut : 1);
        return (
          <g key={sg}>
            <line x1={px(x)} y1={cy} x2={px(x)} y2={OY} style={{ stroke: C.alert, strokeWidth: 1.5, strokeDasharray: '4 4', opacity: op * 0.8 }} />
            <circle cx={px(x)} cy={cy} r={8} style={{ fill: C.alert, opacity: op }} />
          </g>
        );
      })}
      <Txt x={OX} y={py(1) - 30} size={22} color={C.alert} opacity={twoMark}>
        h(−2) = h(2) = 1
      </Txt>

      {/* 限制后的读数 */}
      <g style={{ opacity: inv }}>
        <Txt x={40} y={60} size={24} weight={500} anchor="start">
          h⁻¹(y) = 2y
        </Txt>
        <Txt x={40} y={98} size={22} color={C.gray} anchor="start">
          {`y = ${Math.max(0, c).toFixed(1)} → x = ${(2 * Math.max(0, c)).toFixed(1)}`}
        </Txt>
      </g>
      <Txt x={40} y={60} size={22} color={C.gray} anchor="start" opacity={prog(t, T[3].start + 1.2, 0.5) * (1 - inv)}>
        [0, +∞) → [0, +∞)
      </Txt>
    </Stage>
  );
}

export default { width: 600, height: 370, captions: CAPTIONS, Scene };
