// C1 例 1(b) 的补集法，取长度 8：每一位 68 种字符；「一个特殊字符都没有」时特殊字符那一段从字符池里掉出去，
// 每一位滚成 62；全集方块里这一块（面积按真实比例）被挖出来，落进算式，剩下的就是「至少一个」。
import React from 'react';
import { Box, C, Roll, Stage, Txt, blend, glide, mix, pop, prog, timeline, useTime } from '../kit.jsx';

const GROUPS = [
  { n: 26, label: 'a–z', fill: C.blue },
  { n: 26, label: 'A–Z', fill: C.purple },
  { n: 10, label: '0–9', fill: C.yellow },
  { n: 6, label: '特殊', fill: C.peach },
];
const ALL = GROUPS.reduce((s, g) => s + g.n, 0);
const SPECIAL = GROUPS[3].n;
const REST = ALL - SPECIAL;
const LEN = 8;
const FRAC = (REST / ALL) ** LEN; // 「一个都没有」占全集的比例
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const pow = (b, e) => `${b}${String(e).split('').map((d) => SUP[d]).join('')}`;

const CAPTIONS = [
  { dur: 4.2, text: `每一位可以是小写、大写、数字或 6 个特殊字符之一，共 ${GROUPS.map((g) => g.n).join(' + ')} = ${ALL} 种。长度 8 的密码有 ${pow(ALL, LEN)} 个。` },
  { dur: 4.6, text: `「至少一个特殊字符」要分 1 个、2 个……很多类。反过来看「一个都没有」：特殊字符那一段拿走，每一位只剩 ${REST} 种。` },
  { dur: 4.0, text: `全部密码里，一个特殊字符都没有的有 ${pow(REST, LEN)} 个，约占 ${Math.round(FRAC * 100)}%。` },
  { dur: 4.4, text: `把这一块挖走，剩下的每个密码都至少含一个特殊字符：${pow(ALL, LEN)} − ${pow(REST, LEN)}。` },
  { dur: 4.2, text: '长度 9 到 12 也各挖一次，再按长度相加，就是例 1(b) 的答案。' },
];
const T = timeline(CAPTIONS).steps;

const BX = 60;
const BW = 480;
const segX = [];
{
  let x = BX;
  GROUPS.forEach((g) => {
    segX.push(x);
    x += (g.n / ALL) * BW;
  });
}
const slotX = (i) => 300 + (i - (LEN - 1) / 2) * 62;
const U = { x: 60, y: 150, w: 480, h: 132 };
const HOLE_W = U.w * FRAC;

function Scene() {
  const t = useTime();
  const barOn = (k) => prog(t, 0.2 + k * 0.25, 0.5);
  const drop = glide(t, T[1].start + 0.8, 1.0);
  const uOn = prog(t, T[0].start + 2.2, 0.6);
  const hole = glide(t, T[2].start + 0.2, 1.2);
  const scoop = glide(t, T[3].start + 0.2, 1.4);
  const restOn = prog(t, T[3].start + 1.2, 0.6);

  // 被挖走的方块：从全集左侧滑到算式里「62⁸」的位置并缩小
  const bx = mix(U.x, 352 - 40, scoop);
  const by = mix(U.y, 326 - 18, scoop);
  const bw = mix(HOLE_W, 80, scoop);
  const bh = mix(U.h, 36, scoop);

  return (
    <Stage width={600} height={360}>
      {/* 字符池：四段，特殊字符那段在第 2 句掉下去 */}
      {GROUPS.map((g, k) => {
        const w = (g.n / ALL) * BW;
        const isSp = k === 3;
        const dx = isSp ? drop * 70 : 0;
        const op = barOn(k) * (isSp ? 1 - drop : 1);
        return (
          <g key={g.label} style={{ opacity: op }}>
            <Box x={segX[k] + 1.5 + dx} y={24} w={w - 3} h={38} r={8} fill={g.fill} stroke="none" />
            <Txt x={segX[k] + w / 2 + dx} y={44} size={22} color={C.text}>
              {g.n >= 26 ? `${g.label} ${g.n}` : String(g.n)}
            </Txt>
          </g>
        );
      })}

      {/* 8 个位置，每位的可选数从 68 滚到 62 */}
      {Array.from({ length: LEN }, (_, i) => {
        const on = pop(t, 1.0 + i * 0.1);
        const roll = prog(t, T[1].start + 1.4 + i * 0.07, 0.5);
        return (
          <g key={i} style={{ translate: `${slotX(i)}px 104px`, scale: String(on) }}>
            <rect x={-26} y={-20} width={52} height={40} rx={8} style={{ fill: C.surface, stroke: C.border, strokeWidth: 1.5 }} />
            <Roll x={0} y={1} from={String(ALL)} to={roll > 0 ? String(REST) : String(ALL)} p={roll} size={22} weight={500} color={roll > 0 ? C.inkBlue : C.text} />
          </g>
        );
      })}

      {/* 全集 */}
      <g style={{ opacity: uOn }}>
        <Box x={U.x} y={U.y} w={U.w} h={U.h} r={12} fill={blend(C.neutral, C.peach, restOn)} stroke={C.border} />
        <Roll
          x={mix(U.x + U.w / 2, U.x + HOLE_W + (U.w - HOLE_W) / 2, hole)}
          y={U.y + U.h / 2 - 16}
          from={pow(ALL, LEN)}
          to={restOn > 0 ? `${pow(ALL, LEN)} − ${pow(REST, LEN)}` : pow(ALL, LEN)}
          p={restOn}
          size={24}
          weight={500}
        />
        <Txt x={mix(U.x + U.w / 2, U.x + HOLE_W + (U.w - HOLE_W) / 2, hole)} y={U.y + U.h / 2 + 18} size={22} color={C.gray} opacity={1 - restOn}>
          全部
        </Txt>
        <Txt x={U.x + HOLE_W + (U.w - HOLE_W) / 2} y={U.y + U.h / 2 + 18} size={22} color={C.alert} opacity={restOn}>
          至少一个
        </Txt>
      </g>
      {/* 挖走后留下的空位 */}
      <Box x={U.x + 4} y={U.y + 4} w={HOLE_W - 8} h={U.h - 8} r={10} fill={C.surface} stroke={C.border} dashed opacity={scoop > 0 ? Math.min(1, scoop * 3) : 0} />
      {/* 「一个都没有」：从左侧长出来，然后被挖走 */}
      <g style={{ opacity: hole }}>
        <Box x={bx} y={by} w={bw * (scoop > 0 ? 1 : hole)} h={bh} r={10} fill={C.blue} stroke={C.inkBlue} />
        <Txt x={bx + bw / 2} y={by + bh / 2 - (1 - scoop) * 16} size={24} weight={500}>
          {pow(REST, LEN)}
        </Txt>
        <Txt x={bx + bw / 2} y={by + bh / 2 + 18} size={22} color={C.inkBlue} opacity={1 - scoop}>
          一个都没有
        </Txt>
      </g>

      {/* 算式 */}
      <g style={{ opacity: prog(t, T[3].start + 0.9, 0.5) }}>
        <Txt x={220} y={326} size={26} weight={500}>{pow(ALL, LEN)}</Txt>
        <Txt x={284} y={326} size={26} weight={500}>−</Txt>
      </g>
    </Stage>
  );
}

export default { width: 600, height: 360, captions: CAPTIONS, Scene };
