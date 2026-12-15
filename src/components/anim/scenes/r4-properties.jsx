// R4 第 1 节的例子 R = {(1,1),(1,2),(2,1),(2,3)}：同一张名单的有向图与矩阵并排，逐项找反例。
// 查自环：高亮框沿对角线滑；查来回：一个框在矩阵上走，另一个框始终在它关于对角线的镜像位置；
// 查两步：图上一个点沿 2 → 1 → 2 走过，缺的直达自环用虚线描出。判定结果在右侧清单里滚动出现。
import React from 'react';
import { Arrow, Box, C, Loop, Node, Roll, Stage, Txt, along, blend, glide, lin, pop, prog, timeline, useTime } from '../kit.jsx';

const N = 3;
const R = [[1, 1], [1, 2], [2, 1], [2, 3]].map(([a, b]) => [a - 1, b - 1]);
const has = (i, j) => R.some(([a, b]) => a === i && b === j);
const M = Array.from({ length: N }, (_, i) => Array.from({ length: N }, (__, j) => (has(i, j) ? 1 : 0)));
const idx = [0, 1, 2];
const pr = (i, j) => `(${i + 1},${j + 1})`;

// 反例全部由代码找出
const notRefl = idx.find((i) => !M[i][i]);
const notIrrefl = idx.find((i) => M[i][i]);
const upper = idx.flatMap((i) => idx.filter((j) => j > i).map((j) => [i, j]));
const notAnti = upper.find(([i, j]) => M[i][j] && M[j][i]);
const notSym = upper.find(([i, j]) => M[i][j] !== M[j][i]);
const transFails = R.flatMap(([a, b]) => R.filter(([b2]) => b2 === b).map(([, c]) => [a, b, c])).filter(([a, , c]) => !M[a][c]);
// 卡片正文用的反例是 2 → 1 → 2 缺 (2,2)
const notTrans = transFails.find(([a, b, c]) => a === 1 && b === 0 && c === 1) || transFails[0];
const [symI, symJ] = notSym[0] < notSym[1] && M[notSym[0]][notSym[1]] ? notSym : [notSym[1], notSym[0]];

const CAPTIONS = [
  { dur: 3.6, text: 'R = {(1,1), (1,2), (2,1), (2,3)}：有向图和 0-1 矩阵是同一张名单。' },
  { dur: 5.2, text: `查自环：框沿对角线走。${pr(notIrrefl, notIrrefl)} 是 1，不反自反；${pr(notRefl, notRefl)} 是 0，不自反。` },
  { dur: 4.8, text: `查来回：两个框关于对角线对称地移动。${pr(...notAnti)}、${pr(notAnti[1], notAnti[0])} 都是 1，${notAnti[0] + 1} ≠ ${notAnti[1] + 1}，不反对称，也不非对称。` },
  { dur: 4.6, text: `${pr(symI, symJ)} 是 1，${pr(symJ, symI)} 是 0：有去无回，不对称。` },
  { dur: 6.2, text: `查两步：${notTrans[0] + 1} → ${notTrans[1] + 1} → ${notTrans[2] + 1} 走得通，直达的 ${pr(notTrans[0], notTrans[2])} 却不在 R 里，不传递。六条全不成立。` },
];
const T = timeline(CAPTIONS).steps;

const P = [[62, 118], [196, 118], [129, 250]];
const NR = 23;
const MX = 272;
const MY = 104;
const CELL = 50;
const EVX = 240;
const EVY = 326;
const cellC = (i, j) => [MX + j * CELL + CELL / 2, MY + i * CELL + CELL / 2];

// 主框的关键帧：[到达时刻, i, j]
const KEYS = [
  [T[1].start + 0.5, 0, 0],
  [T[1].start + 1.8, 1, 1],
  [T[1].start + 3.0, 2, 2],
  [T[2].start + 0.6, ...notAnti],
  [T[3].start + 0.5, 0, 2],
  [T[3].start + 1.6, symI, symJ],
];
const MOVE = 0.6;
function cursor(t) {
  let [, i, j] = KEYS[0];
  for (let k = 1; k < KEYS.length; k += 1) {
    const g = glide(t, KEYS[k][0] - MOVE, MOVE);
    i += (KEYS[k][1] - KEYS[k - 1][1]) * g;
    j += (KEYS[k][2] - KEYS[k - 1][2]) * g;
  }
  return [i, j];
}

const TRANS_AT = T[4].start + 0.5;
const LEG = 0.9;
const PROPS = [
  { name: '自反', at: KEYS[1][0] + 0.1, ev: `${pr(notRefl, notRefl)} ∉ R` },
  { name: '反自反', at: KEYS[0][0] + 0.1, ev: `${pr(notIrrefl, notIrrefl)} ∈ R` },
  { name: '对称', at: KEYS[5][0] + 0.1, ev: `${pr(symI, symJ)} ∈ R，${pr(symJ, symI)} ∉ R` },
  { name: '反对称', at: KEYS[3][0] + 0.1, ev: `${pr(...notAnti)}、${pr(notAnti[1], notAnti[0])} ∈ R` },
  { name: '非对称', at: KEYS[3][0] + 0.4, ev: `${pr(...notAnti)}、${pr(notAnti[1], notAnti[0])} ∈ R` },
  { name: '传递', at: TRANS_AT + 2 * LEG + 0.2, ev: `${pr(notTrans[0], notTrans[1])}、${pr(notTrans[1], notTrans[2])} ∈ R，${pr(notTrans[0], notTrans[2])} ∉ R` },
];
const EVENTS = [...PROPS].sort((a, b) => a.at - b.at);

const bendOf = (a, b) => (has(b, a) ? 16 : 0);
const LOOP_ANG = [-135, -45, 90];

function Scene() {
  const t = useTime();
  const [ci, cj] = cursor(t);
  const curOn = prog(t, KEYS[0][0] - 0.6, 0.4) * (1 - prog(t, T[4].start, 0.5));
  const mirrorOn = prog(t, KEYS[3][0] - MOVE, 0.4) * (1 - prog(t, T[4].start, 0.5));
  const [x1, y1] = cellC(ci, cj);
  const [x2, y2] = cellC(cj, ci);

  // 当前证据：最近一次判定的理由
  const past = EVENTS.filter((e) => t >= e.at);
  const ev = past[past.length - 1];
  const prev = past[past.length - 2];
  const evP = ev ? prog(t, ev.at, 0.4) : 0;

  // 各种高亮
  const diagHit = (i) => {
    const k = KEYS.findIndex(([, a, b]) => a === i && b === i);
    return k >= 0 && k < 3 ? prog(t, KEYS[k][0] - 0.1, 0.3) * (1 - prog(t, T[2].start, 0.4)) : 0;
  };
  const antiHit = prog(t, KEYS[3][0] - 0.1, 0.3) * (1 - prog(t, T[3].start + 0.2, 0.4));
  const symHit = prog(t, KEYS[5][0] - 0.1, 0.3) * (1 - prog(t, T[4].start, 0.4));
  const [ta, tb, tc] = notTrans;
  const walk = lin(t, TRANS_AT, 2 * LEG);
  const transHit = prog(t, TRANS_AT, 0.3);
  const ghostLoop = glide(t, TRANS_AT + 2 * LEG, 0.6);

  const edgeColor = (a, b) => {
    let c = C.text;
    if ((a === notAnti[0] && b === notAnti[1]) || (a === notAnti[1] && b === notAnti[0])) c = blend(c, C.alert, antiHit);
    if (a === symI && b === symJ) c = blend(c, C.alert, symHit);
    return c;
  };

  let dot = null;
  if (walk > 0 && walk < 1) {
    const [u, v] = walk < 0.5 ? [ta, tb] : [tb, tc];
    const q = walk < 0.5 ? walk * 2 : walk * 2 - 1;
    dot = along(...P[u], ...P[v], q, bendOf(u, v));
  }

  return (
    <Stage width={640} height={360}>
      {/* 有向图 */}
      {R.map(([a, b], k) => {
        const p = glide(t, 0.3 + k * 0.4, 0.6);
        if (a === b) return <Loop key={k} x={P[a][0]} y={P[a][1]} r={NR} angle={LOOP_ANG[a]} p={p} width={2} color={blend(C.text, C.alert, diagHit(a))} />;
        return <Arrow key={k} x1={P[a][0]} y1={P[a][1]} x2={P[b][0]} y2={P[b][1]} r1={NR} r2={NR} bend={bendOf(a, b)} p={p} color={edgeColor(a, b)} width={2} />;
      })}
      <Arrow x1={P[symJ][0]} y1={P[symJ][1]} x2={P[symI][0]} y2={P[symI][1]} r1={NR} r2={NR} bend={16} p={glide(t, KEYS[5][0], 0.6)} color={C.alert} dashed opacity={symHit} />
      <circle cx={P[notRefl][0] + 22} cy={P[notRefl][1] - 22} r={11} style={{ fill: 'none', stroke: C.alert, strokeWidth: 2, strokeDasharray: '4 3', opacity: Math.max(ghostLoop, diagHit(notRefl)) }} />
      {P.map(([x, y], n) => (
        <Node key={n} x={x} y={y} r={NR} label={n + 1} size={22} scale={pop(t, 0.05 + n * 0.08)} fill={n === notRefl ? blend(C.surface, C.peach, Math.max(diagHit(n), ghostLoop)) : C.surface} />
      ))}

      {dot && <circle cx={dot[0]} cy={dot[1]} r={8} style={{ fill: C.alert }} />}

      {/* 矩阵 */}
      {idx.map((k) => (
        <g key={k}>
          <Txt x={MX + k * CELL + CELL / 2} y={MY - 20} size={22} color={C.gray}>
            {k + 1}
          </Txt>
          <Txt x={MX - 18} y={MY + k * CELL + CELL / 2} size={22} color={C.gray}>
            {k + 1}
          </Txt>
        </g>
      ))}
      <Box x={MX} y={MY} w={CELL * N} h={CELL * N} r={10} fill="none" />
      <Box x={x1 - CELL / 2 + 3} y={y1 - CELL / 2 + 3} w={CELL - 6} h={CELL - 6} r={8} fill={C.blue} stroke="none" opacity={curOn} />
      <Box x={x2 - CELL / 2 + 3} y={y2 - CELL / 2 + 3} w={CELL - 6} h={CELL - 6} r={8} fill={C.yellow} stroke="none" opacity={mirrorOn} />
      {[[ta, tb], [tb, tc]].map(([i, j], k) => {
        const [x, y] = cellC(i, j);
        return <Box key={`tr${k}`} x={x - CELL / 2 + 3} y={y - CELL / 2 + 3} w={CELL - 6} h={CELL - 6} r={8} fill={k ? C.yellow : C.blue} stroke="none" opacity={prog(t, TRANS_AT + k * LEG, 0.3)} />;
      })}
      {M.map((row, i) =>
        row.map((v, j) => {
          const [x, y] = cellC(i, j);
          const p = v ? prog(t, 0.6 + R.findIndex(([a, b]) => a === i && b === j) * 0.4, 0.4) : 1;
          return <Roll key={`${i}${j}`} x={x} y={y + 1} from="0" to={String(v)} p={p} size={24} weight={v ? 500 : 400} color={v ? C.text : C.gray} />;
        })
      )}
      {(() => {
        const [x, y] = cellC(ta, tc);
        const g = prog(t, TRANS_AT + 2 * LEG, 0.5);
        return <circle cx={x} cy={y} r={20 + 4 * g} style={{ fill: 'none', stroke: C.alert, strokeWidth: 2.4, opacity: g }} />;
      })()}

      {/* 证据 */}
      {ev && prev && <Txt x={EVX} y={EVY - 18 * evP} size={22} color={C.alert} opacity={1 - evP}>{prev.ev}</Txt>}
      {ev && <Txt x={EVX} y={EVY + 18 * (1 - evP)} size={22} color={C.alert} opacity={evP}>{ev.ev}</Txt>}

      {/* 判定清单 */}
      {PROPS.map((pp, k) => {
        const y = 82 + k * 42;
        const p = prog(t, pp.at, 0.4);
        const on = prog(t, 0.4 + k * 0.1, 0.4);
        return (
          <g key={pp.name} style={{ opacity: on }}>
            <Box x={464} y={y - 18} w={160} h={36} r={18} fill={blend(C.neutral, C.peach, p)} stroke="none" />
            <Txt x={482} y={y} size={22} anchor="start">
              {pp.name}
            </Txt>
            <Roll x={598} y={y} from="?" to="✗" p={p} size={22} weight={500} color={p > 0 ? C.alert : C.gray} />
          </g>
        );
      })}
    </Stage>
  );
}

export default { width: 640, height: 360, captions: CAPTIONS, Scene };
