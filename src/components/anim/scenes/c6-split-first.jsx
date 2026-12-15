// C6 按开头分类，取 n = 5：一排 5 格复制成三行，分别填上开头 1、01、00；
// 前两行去掉开头后剩下的格子收拢成 a₄、a₃ 两块，第三行在「不含 00」里被划掉。
// 最后切到「含 00」：划线退回，第三行剩下的 3 格变成「随便填」的 2³。数值都由枚举核对。
import React from 'react';
import { Box, C, Roll, Stage, Txt, blend, glide, mix, pop, prog, timeline, useTime } from '../kit.jsx';

const N = 5;
const SUB = ['₀', '₁', '₂', '₃', '₄', '₅'];
const SUP = ['⁰', '¹', '²', '³', '⁴', '⁵'];
const strings = (n) => Array.from({ length: 2 ** n }, (_, v) => v.toString(2).padStart(n, '0')).slice(0, n === 0 ? 1 : undefined);
const without00 = (n) => (n === 0 ? 1 : strings(n).filter((s) => !s.includes('00')).length);
const with00 = (n) => (n === 0 ? 0 : strings(n).filter((s) => s.includes('00')).length);
const NO = [N, N - 1, N - 2].map(without00);
const YES = [N, N - 1, N - 2].map(with00);
if (NO[0] !== NO[1] + NO[2]) throw new Error('without-00 recurrence mismatch');
if (YES[0] !== YES[1] + YES[2] + 2 ** (N - 2)) throw new Error('with-00 recurrence mismatch');

const HEADS = ['1', '01', '00'];
const CAPTIONS = [
  { dur: 4.0, text: `数长度 ${N}、不含 00 的位串，记作 a${SUB[N]}。只盯第一个位置，按开头分类。` },
  { dur: 4.4, text: '开头只有三种可能：1…、01…、00…。三类互不重叠，合起来不漏。' },
  { dur: 5.6, text: `开头是 1：剩下 ${N - 1} 位仍然只要求不含 00，是 a${SUB[N - 1]}。开头是 01：剩下 ${N - 2} 位，是 a${SUB[N - 2]}。开头是 00：已经违规，0 个。` },
  { dur: 4.6, text: `所以 a${SUB[N]} = a${SUB[N - 1]} + a${SUB[N - 2]}：${NO[1]} + ${NO[2]} = ${NO[0]}，和直接枚举的结果一致。` },
  { dur: 6.0, text: `换成「含 00」：前两类同理是 a${SUB[N - 1]}、a${SUB[N - 2]}；开头 00 已经达标，后 ${N - 2} 位随便填，2${SUP[N - 2]} 个。a${SUB[N]} = ${YES[1]} + ${YES[2]} + ${2 ** (N - 2)} = ${YES[0]}。` },
];
const T = timeline(CAPTIONS).steps;

const CW = 50;
const cellX = (i) => 60 + i * (CW + 6);
const TOP_Y = 46;
const rowY = (r) => 122 + r * 70;
const FILLS = [C.blue, C.yellow, C.peach];

function Scene() {
  const t = useTime();
  const topOn = prog(t, 0.2, 0.5);
  const copy = (r) => glide(t, T[1].start + 0.2 + r * 0.25, 1.0);
  const head = (r) => prog(t, T[1].start + 1.4 + r * 0.35, 0.4);
  const squeeze = (r) => glide(t, T[2].start + 0.3 + r * 1.3, 1.0);
  const strike = prog(t, T[2].start + 3.0, 0.6) * (1 - glide(t, T[4].start + 0.3, 0.8));
  const anyOn = glide(t, T[4].start + 0.9, 1.0);
  const sumOn = prog(t, T[3].start + 0.2, 0.6);
  const mode = prog(t, T[4].start + 0.2, 0.6);

  return (
    <Stage width={600} height={350}>
      {/* 顶上一排：长度 N */}
      <Txt x={30} y={TOP_Y} size={24} weight={500} opacity={topOn}>{`a${SUB[N]}`}</Txt>
      {Array.from({ length: N }, (_, i) => (
        <Box key={i} x={cellX(i)} y={TOP_Y - 22} w={CW} h={44} r={8} fill={C.surface} stroke={C.border} scale={pop(t, 0.2 + i * 0.08)} />
      ))}

      {HEADS.map((h, r) => {
        const p = copy(r);
        if (p <= 0) return null;
        const y = mix(TOP_Y, rowY(r), p);
        const k = h.length; // 开头占几位
        const sq = squeeze(r);
        const rest = N - k;
        const restX0 = cellX(k);
        const restW = rest * (CW + 6) - 6;
        const isBad = r === 2;
        const blockW = mix(restW, 96, isBad ? 0 : sq);
        return (
          <g key={h}>
            {/* 开头的格子 */}
            {Array.from({ length: k }, (_, i) => (
              <g key={i}>
                <Box x={cellX(i)} y={y - 22} w={CW} h={44} r={8} fill={blend(C.surface, C.neutral, head(r))} stroke={C.border} />
                <Txt x={cellX(i) + CW / 2} y={y + 1} size={24} weight={500} opacity={head(r)}>{h[i]}</Txt>
              </g>
            ))}
            {/* 剩下的格子：前两行收拢成一块 */}
            {isBad || sq <= 0
              ? Array.from({ length: rest }, (_, i) => (
                  <Box key={i} x={cellX(k + i)} y={y - 22} w={CW} h={44} r={8} fill={C.surface} stroke={C.border} />
                ))
              : <Box x={restX0} y={y - 22} w={blockW} h={44} r={10} fill={blend(C.surface, FILLS[r], sq)} stroke={blend(C.border, C.text, sq)} />}
            {!isBad && (
              <Txt x={restX0 + blockW / 2} y={y + 1} size={24} weight={500} opacity={sq}>
                {`a${SUB[rest]}`}
              </Txt>
            )}
            {isBad && (
              <g style={{ opacity: anyOn }}>
                <Box x={restX0} y={y - 22} w={restW} h={44} r={10} fill={C.yellow} stroke={C.text} />
                <Txt x={restX0 + restW / 2} y={y + 1} size={22} weight={500}>随便填</Txt>
              </g>
            )}
            {isBad && <line x1={cellX(0) - 8} y1={y} x2={mix(cellX(0) - 8, cellX(N - 1) + CW + 8, strike)} y2={y} style={{ stroke: C.alert, strokeWidth: 3, opacity: strike > 0 ? 1 : 0 }} />}
            {/* 每一类的个数 */}
            <Roll
              x={430}
              y={y + 1}
              from={isBad ? '0' : String(NO[r + 1])}
              to={isBad ? (mode > 0 ? `2${SUP[rest]} = ${2 ** rest}` : '0') : mode > 0 ? String(YES[r + 1]) : String(NO[r + 1])}
              p={mode > 0 ? mode : 1}
              size={24}
              weight={500}
              anchor="start"
              color={isBad ? C.alert : C.text}
              opacity={isBad ? strike + anyOn : sq}
            />
          </g>
        );
      })}

      {/* 递推式与和 */}
      <Roll
        x={300}
        y={330}
        from={`a${SUB[N]} = ${NO[1]} + ${NO[2]} = ${NO[0]}`}
        to={mode > 0 ? `a${SUB[N]} = ${YES[1]} + ${YES[2]} + ${2 ** (N - 2)} = ${YES[0]}` : `a${SUB[N]} = ${NO[1]} + ${NO[2]} = ${NO[0]}`}
        p={mode > 0 ? mode : 1}
        size={26}
        weight={500}
        color={C.alert}
        opacity={sumOn}
      />
      <Roll x={560} y={TOP_Y} from="不含 00" to={mode > 0 ? '含 00' : '不含 00'} p={mode > 0 ? mode : 1} size={22} anchor="end" color={C.gray} opacity={topOn} />
    </Stage>
  );
}

export default { width: 600, height: 350, captions: CAPTIONS, Scene };
