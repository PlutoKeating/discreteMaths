// L5「存在 + 唯一」，用 Tutorial 03 Q10 演示：(k − 2) + (k + 3) 先塌缩成 2k + 1；
// 下面每个 k 向上指到 2k + 1。存在：k 的标记滑到 3，箭头正好指到 7。唯一：k、k′ 两个标记从两头滑向同一个位置并重合，
// 上方的等式 2k + 1 = 2k′ + 1 同步化成 k = k′。
import React from 'react';
import { Arrow, C, Stage, Txt, blend, glide, mix, prog, timeline, useTime } from '../kit.jsx';
import { Morph, layout } from './l2-demorgan.jsx';

const KS = [0, 1, 2, 3, 4, 5];
const f = (k) => k - 2 + (k + 3);
if (KS.some((k) => f(k) !== 2 * k + 1)) throw new Error('化简错了');
const N = 7;
const K_OF_N = KS.filter((k) => f(k) === N);
if (K_OF_N.length !== 1) throw new Error('n = 7 应恰好对应一个 k');
const K0 = K_OF_N[0];

const CAPTIONS = [
  { dur: 4.8, text: 'Tutorial 03 Q10：先化简 (k − 2) + (k + 3)。两个 k 合成 2k，−2 和 +3 合成 +1。' },
  { dur: 4.8, text: '所以要证：有唯一的整数 k 使 n = 2k + 1。下面每个 k 都往上指到 2k + 1。' },
  { dur: 5.4, text: `存在：n 是奇数，写成 n = 2j + 1，取 k = j。以 n = ${N} 为例，k = ${K0} 正好指到 ${N}。` },
  { dur: 5.6, text: '唯一：假设 k 和 k′ 都满足。它们都要指到同一个 n，只能滑到同一个位置。' },
  { dur: 5.6, text: '写成代数：2k + 1 = n = 2k′ + 1，两边减 1 再除以 2，得到 k = k′。' },
];
const T = timeline(CAPTIONS).steps;

const F = [
  [{ k: 'S', x: 300, y: 48, text: 'o1:( k1:k m:− t2:2 c1:) p:+ o2:( k2:k pl:+ t3:3 c2:)' }],
  [{ k: 'S', x: 300, y: 48, text: 'o1:(_k1 k2:k_k1 p:+_k1 o2:(_k1 two:2^k2 k1:k m:−_one t2:2_one c1:)_one pl:+ t3:3_one c2:)_one one:1*' }],
  [{ k: 'S', x: 300, y: 48, text: 'two:2 k1:k pl:+ one:1 eq:= n:n!' }],
].map(layout);
const E = [
  [{ k: 'E', x: 300, y: 104, size: 28, text: 'a:2k p1:+ o1:1 e:= b:2k′ p2:+ o2:1' }],
  [{ k: 'E', x: 300, y: 104, size: 28, text: 'a:2k e:= b:2k′' }],
  [{ k: 'E', x: 300, y: 104, size: 28, text: 'a:k* e:= b:k′*' }],
].map(layout);
const STEPS = [
  { at: T[0].start + 1.6, dur: 1.4 },
  { at: T[1].start + 0.3, dur: 0.9 },
];
const ESTEPS = [
  { at: T[4].start + 1, dur: 1 },
  { at: T[4].start + 2.4, dur: 1 },
];

const kx = (k) => 110 + k * 76;
const KY = 290;
const NY = 186;

function Scene() {
  const t = useTime();
  const enter = prog(t, 0, 0.6);
  const lines = prog(t, T[1].start + 0.8, 0.6);
  // 存在：标记从 k = 0 滑到 K0
  const ex = glide(t, T[2].start + 1.2, 1.4);
  const kE = mix(0, K0, ex);
  const exOn = prog(t, T[2].start + 0.8, 0.4) * (1 - prog(t, T[3].start, 0.4));
  // 唯一：k、k′ 从两头滑到同一处
  const un = glide(t, T[3].start + 1, 2);
  const kA = mix(1, K0, un);
  const kB = mix(5, K0, un);
  const unOn = prog(t, T[3].start + 0.4, 0.4);
  const eqOn = prog(t, T[4].start, 0.6);
  const target = prog(t, T[2].start + 0.3, 0.5);

  const Marker = ({ k, color, label, dx = 0, ldx = 0, on }) => (
    <g style={{ opacity: on }}>
      <Arrow x1={kx(k) + dx} y1={KY - 22} x2={kx(k) + dx} y2={NY + 22} color={color} width={2.6} />
      <circle cx={kx(k) + dx} cy={KY} r={20} style={{ fill: 'none', stroke: color, strokeWidth: 2.6 }} />
      <Txt x={kx(k) + dx + ldx} y={KY + 36} size={22} color={color} weight={500}>{label}</Txt>
    </g>
  );

  return (
    <Stage width={600} height={340}>
      <Morph frames={F} steps={STEPS} t={t} opacity={enter} />
      <Morph frames={E} steps={ESTEPS} t={t} opacity={eqOn} />

      <g style={{ opacity: lines }}>
        <Txt x={44} y={NY} size={22} color={C.gray}>2k+1</Txt>
        <Txt x={44} y={KY} size={22} color={C.gray}>k</Txt>
        {KS.map((k) => {
          const hot = f(k) === N ? target : 0;
          return (
            <g key={k}>
              <line x1={kx(k)} y1={KY - 18} x2={kx(k)} y2={NY + 18} style={{ stroke: C.line, strokeWidth: 1.5 }} />
              <Txt x={kx(k)} y={KY} size={22}>{k}</Txt>
              <circle cx={kx(k)} cy={NY} r={19} style={{ fill: blend(C.surface, C.peach, hot) }} />
              <Txt x={kx(k)} y={NY} size={22} weight={hot > 0.5 ? 500 : 400} color={blend(C.text, C.alert, hot)}>{f(k)}</Txt>
            </g>
          );
        })}
      </g>
      <Marker k={kE} color={C.inkBlue} label="k" on={exOn} />
      <Marker k={kA} color={C.inkBlue} label="k" dx={-4 * un} ldx={-12 * un} on={unOn} />
      <Marker k={kB} color={C.inkYellow} label="k′" dx={4 * un} ldx={12 * un} on={unOn} />
    </Stage>
  );
}

export default { width: 600, height: 340, captions: CAPTIONS, Scene };
