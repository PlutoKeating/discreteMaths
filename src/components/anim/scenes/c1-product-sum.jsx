// C1 开头的衣柜：3 件上衣、2 条裤子。
// 乘法：分支树一层层长出来，每长出一片叶子计数就滚动加 1。
// 加法：树枝缩回，6 片叶子里相同的裤子两两收拢，上衣和裤子排成一排，算式从 × 滚成 +。
import React from 'react';
import { Arrow, C, Node, Roll, Stage, Txt, glide, lin, mix, pop, prog, timeline, useTime } from '../kit.jsx';

const SHIRTS = ['1', '2', '3'];
const PANTS = ['a', 'b'];
const LEAVES = SHIRTS.flatMap((s) => PANTS.map((p) => [s, p]));
const PRODUCT = SHIRTS.length * PANTS.length;
const SUM = SHIRTS.length + PANTS.length;

const CAPTIONS = [
  { dur: 3.4, text: `出门要穿一件上衣和一条裤子，分两步做。第 1 步挑上衣：树上长出 ${SHIRTS.length} 根枝。` },
  { dur: 4.4, text: `第 2 步挑裤子：每件上衣后面都再长出 ${PANTS.length} 根枝。每片叶子就是一套穿法。` },
  { dur: 3.4, text: `数叶子：${SHIRTS.length} × ${PANTS.length} = ${PRODUCT} 套。每一步都要做，就乘。` },
  { dur: 4.2, text: '只送朋友一件衣物，上衣或裤子：树枝缩回，重复的裤子收拢，两类排成一排，互不重叠。' },
  { dur: 4.0, text: `${SHIRTS.length} + ${PANTS.length} = ${SUM} 种。几类里只选一类，就加。` },
];
const T = timeline(CAPTIONS).steps;

const ROOT = [70, 170];
const shirtAt = (i) => [220, 70 + i * 100];
const leafAt = (j) => [380, 45 + j * 50];
const ROW_Y = 160;
const shirtRow = (i) => [130 + i * 70];
const pantRow = (k) => [370 + k * 70];
const LEAF_AT = (j) => T[1].start + 0.3 + j * 0.45;

function Scene() {
  const t = useTime();
  const fold = glide(t, T[3].start + 0.2, 1.4);
  const retract = 1 - prog(t, T[3].start, 0.7);
  const grown = LEAVES.filter((_, j) => t >= LEAF_AT(j) + 0.35).length;
  const lastGrow = grown > 0 ? prog(t, LEAF_AT(grown - 1) + 0.35, 0.3) : 0;
  const swap = prog(t, T[4].start + 0.1, 0.6);
  const formulaOn = prog(t, T[2].start + 0.1, 0.5);
  const groupOn = prog(t, T[3].start + 1.3, 0.5);

  return (
    <Stage width={600} height={360}>
      {/* 树枝：根 → 上衣 → 裤子 */}
      {SHIRTS.map((_, i) => (
        <Arrow key={`s${i}`} x1={ROOT[0]} y1={ROOT[1]} x2={shirtAt(i)[0]} y2={shirtAt(i)[1]} r1={10} r2={22} head={false} p={lin(t, 0.4 + i * 0.4, 0.5) * retract} color={C.gray} width={2} />
      ))}
      {LEAVES.map((_, j) => {
        const [sx, sy] = shirtAt(j >> 1);
        const [lx, ly] = leafAt(j);
        return <Arrow key={`l${j}`} x1={sx} y1={sy} x2={lx} y2={ly} r1={22} r2={20} head={false} p={lin(t, LEAF_AT(j), 0.4) * retract} color={C.gray} width={2} />;
      })}
      <Node x={ROOT[0]} y={ROOT[1]} r={9} fill={C.text} stroke="none" scale={pop(t, 0.1) * (1 - fold)} />

      {/* 叶子：裤子；收拢时同名的裤子滑到同一个位置 */}
      {LEAVES.map(([, p], j) => {
        const k = PANTS.indexOf(p);
        const [lx, ly] = leafAt(j);
        const x = mix(lx, pantRow(k)[0], fold);
        const y = mix(ly, ROW_Y, fold);
        const born = LEAF_AT(j) + 0.3;
        return (
          <g key={`p${j}`}>
            <Node x={x} y={y} r={20} label={p} size={22} fill={C.peach} scale={pop(t, born)} />
            <Txt x={440 + (1 - prog(t, born + 0.1, 0.4)) * 12} y={ly} size={22} color={C.gray} anchor="start" opacity={prog(t, born + 0.1, 0.4) * (1 - fold)}>
              {`${SHIRTS[j >> 1]}${p}`}
            </Txt>
          </g>
        );
      })}

      {/* 上衣 */}
      {SHIRTS.map((s, i) => {
        const [sx, sy] = shirtAt(i);
        return <Node key={s} x={mix(sx, shirtRow(i)[0], fold)} y={mix(sy, ROW_Y, fold)} r={22} label={s} size={22} fill={C.blue} scale={pop(t, 0.7 + i * 0.4)} />;
      })}

      {/* 叶子计数 */}
      <g style={{ opacity: prog(t, T[1].start + 0.2, 0.4) * (1 - fold) }}>
        <Txt x={540} y={150} size={22} color={C.gray}>叶子</Txt>
        <Roll x={540} y={192} from={String(Math.max(0, grown - 1))} to={String(grown)} p={lastGrow} size={34} weight={500} color={C.alert} />
      </g>

      {/* 加法：两类下方的括注 */}
      <g style={{ opacity: groupOn }}>
        <line x1={105} y1={205} x2={295} y2={205} style={{ stroke: C.inkBlue, strokeWidth: 2.4, strokeLinecap: 'round' }} />
        <line x1={345} y1={205} x2={465} y2={205} style={{ stroke: C.alert, strokeWidth: 2.4, strokeLinecap: 'round' }} />
        <Txt x={200} y={234 + (1 - groupOn) * 10} size={22} color={C.gray}>{`上衣 ${SHIRTS.length} 件`}</Txt>
        <Txt x={405} y={234 + (1 - groupOn) * 10} size={22} color={C.gray}>{`裤子 ${PANTS.length} 条`}</Txt>
      </g>

      <Roll x={300} y={322 + (1 - formulaOn) * 10} from={`${SHIRTS.length} × ${PANTS.length} = ${PRODUCT}`} to={swap > 0 ? `${SHIRTS.length} + ${PANTS.length} = ${SUM}` : `${SHIRTS.length} × ${PANTS.length} = ${PRODUCT}`} p={swap} size={30} weight={500} opacity={formulaOn} />
    </Stage>
  );
}

export default { width: 600, height: 360, captions: CAPTIONS, Scene };
