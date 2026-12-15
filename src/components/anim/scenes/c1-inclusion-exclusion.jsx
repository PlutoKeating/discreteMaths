// C1 例 3：长度 8 的位串，A = 以 1 开头，B = 以 00 结尾。
// 两个圆从两侧滑进来重叠，交集区闪两下（在 |A| 和 |B| 里各数了一次），再把一份交集挖出来减掉。
import React from 'react';
import { C, Roll, Stage, Txt, blend, during, glide, mix, pop, prog, timeline, useTime } from '../kit.jsx';

const LEN = 8;
const ALL = Array.from({ length: 2 ** LEN }, (_, v) => v.toString(2).padStart(LEN, '0'));
const inA = (s) => s.startsWith('1');
const inB = (s) => s.endsWith('00');
const A = ALL.filter(inA).length;
const B = ALL.filter(inB).length;
const AB = ALL.filter((s) => inA(s) && inB(s)).length;
const UNION = ALL.filter((s) => inA(s) || inB(s)).length;

const CAPTIONS = [
  { dur: 3.8, text: `长度 8 的位串。A：以 1 开头，后 7 位随便填，2⁷ = ${A} 个。` },
  { dur: 4.0, text: `B：以 00 结尾，前 6 位随便填，2⁶ = ${B} 个。B 滑进来，和 A 有重叠。` },
  { dur: 4.6, text: `重叠部分既以 1 开头、又以 00 结尾，2⁵ = ${AB} 个。它在 |A| 里数了一次，在 |B| 里又数了一次。` },
  { dur: 4.8, text: `多数的那一次要减掉：${A} + ${B} − ${AB} = ${UNION}。这就是容斥原理。` },
];
const T = timeline(CAPTIONS).steps;

const CY = 150;
const R = 104;
const AX = 236;
const BX = 364;

function Scene() {
  const t = useTime();
  const aIn = glide(t, 0.2, 1.2);
  const bIn = glide(t, T[1].start + 0.2, 1.3);
  const ax = mix(-120, AX, aIn);
  const bx = mix(720, BX, bIn);
  const p1 = during(t, T[2].start + 0.5, T[2].start + 1.2, 0.25);
  const p2 = during(t, T[2].start + 1.6, T[2].start + 2.3, 0.25);
  const twice = prog(t, T[2].start + 1.6, 0.4);
  const lensOn = prog(t, T[2].start + 0.1, 0.5);
  const cut = glide(t, T[3].start + 0.3, 1.1);
  const sum1 = prog(t, T[1].start + 1.2, 0.5);
  const sum2 = prog(t, T[3].start + 1.2, 0.5);
  const resultFrom = sum2 > 0 ? String(A + B) : String(A);
  const resultTo = sum2 > 0 ? String(UNION) : sum1 > 0 ? String(A + B) : String(A);

  return (
    <Stage width={600} height={360}>
      <clipPath id="c1ie-a">
        <circle cx={ax} cy={CY} r={R} />
      </clipPath>
      <circle cx={ax} cy={CY} r={R} style={{ fill: C.blue, stroke: C.inkBlue, strokeWidth: 2, opacity: 0.85 }} />
      <circle cx={bx} cy={CY} r={R} style={{ fill: C.yellow, stroke: C.inkYellow, strokeWidth: 2, opacity: 0.8 }} />
      {/* 交集：闪两下，最后变回浅色表示只算一次 */}
      <circle
        cx={bx}
        cy={CY}
        r={R}
        clipPath="url(#c1ie-a)"
        style={{ fill: blend(blend(C.purple, C.alert, Math.max(p1, p2) * 0.75), C.neutral, cut), opacity: lensOn }}
      />
      <Txt x={(ax + bx) / 2} y={CY} size={26} weight={500} opacity={lensOn}>
        {String(AB)}
      </Txt>
      <g style={{ opacity: twice * (1 - cut), translate: `${(ax + bx) / 2}px ${CY + 44}px`, scale: String(pop(t, T[2].start + 1.6)) }}>
        <Txt x={0} y={0} size={22} weight={500} color={C.alert}>数了 2 次</Txt>
      </g>

      <Txt x={ax - 44} y={CY} size={22} color={C.inkBlue} opacity={aIn}>以 1 开头</Txt>
      <Txt x={bx + 44} y={CY} size={22} color={C.inkYellow} opacity={bIn}>以 00 结尾</Txt>
      <Txt x={ax - 30} y={22} size={24} weight={500} opacity={prog(t, 0.9, 0.5)}>{`|A| = ${A}`}</Txt>
      <Txt x={bx + 30} y={22} size={24} weight={500} opacity={prog(t, T[1].start + 1.0, 0.5)}>{`|B| = ${B}`}</Txt>

      {/* 算式：各项依次落位，结果滚动 */}
      <Txt x={150} y={312} size={30} weight={500} opacity={prog(t, 1.0, 0.5)}>{String(A)}</Txt>
      <Txt x={232} y={312 + (1 - sum1) * 10} size={30} weight={500} opacity={sum1}>{`+ ${B}`}</Txt>
      {/* 交集里抠出来的「− 32」沿弧线落到算式里 */}
      <Txt
        x={mix((ax + bx) / 2, 318, cut)}
        y={mix(CY, 312, cut) - Math.sin(Math.PI * cut) * 30}
        size={30}
        weight={500}
        color={C.alert}
        opacity={cut > 0 ? 1 : 0}
      >
        {`− ${AB}`}
      </Txt>
      <Txt x={384} y={312} size={30} weight={500} opacity={prog(t, 1.0, 0.5)}>=</Txt>
      <Roll x={440} y={312} from={resultFrom} to={resultTo} p={sum2 > 0 ? sum2 : sum1} size={30} weight={500} color={sum2 > 0 ? C.alert : C.text} opacity={prog(t, 1.0, 0.5)} />
    </Stage>
  );
}

export default { width: 600, height: 360, captions: CAPTIONS, Scene };
