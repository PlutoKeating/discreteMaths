// G3 例 1：判断顶点序列。一个点按序列逐步沿边走，下方序列的高亮框跟着滑动，长度逐步滚动 +1；
// 第二次走同一条边时那条边变成警示色；遇到没有边的一对，点冲过去半截被弹回，虚线闪出「无边」。结论由代码判出。
import React from 'react';
import { Arrow, Box, C, Node, Roll, Stage, Txt, along, blend, glide, prog, timeline, useTime } from '../kit.jsx';

const S = 2.2;
const RAW = { a: [0, 0], b: [90, 0], c: [180, 0], d: [0, 90], e: [90, 90] };
const P = Object.fromEntries(Object.entries(RAW).map(([k, [x, y]]) => [k, [90 + x * S, 56 + y * S]]));
const NR = 24;
const EDGES = 'a-d a-e d-b b-c b-e c-e'.split(' ').map((s) => s.split('-'));
const key = (u, v) => [u, v].sort().join('');
const HAS = new Set(EDGES.map(([u, v]) => key(u, v)));

const LISTS = [['(i)', 'aebcb'], ['(ii)', 'aeadbca'], ['(iv)', 'cbdaec']].map(([tag, s]) => {
  const L = s.split('');
  const steps = [];
  const used = {};
  let missing = null;
  for (let k = 0; k + 1 < L.length; k += 1) {
    const [u, v] = [L[k], L[k + 1]];
    if (!HAS.has(key(u, v))) {
      missing = [u, v];
      steps.push({ u, v, ok: false });
      break;
    }
    used[key(u, v)] = (used[key(u, v)] || 0) + 1;
    steps.push({ u, v, ok: true, repeat: used[key(u, v)] > 1 });
  }
  // 不是 path 时不再讨论重复的边
  if (missing) steps.forEach((st) => { st.repeat = false; });
  const len = L.length - 1;
  const rep = Object.keys(used).filter((e) => used[e] > 1);
  const circuit = L[0] === L[L.length - 1];
  let verdict;
  let short;
  if (missing) {
    verdict = `最后检查的一步 ${missing[0]} → ${missing[1]} 没有边：整串不是 path，长度、simple、circuit 都不用再答。`;
    short = `不是 path：${missing[0]}${missing[1]} 无边`;
  } else {
    const parts = [`走通了，长度 ${len}。`];
    if (rep.length) parts.push(`${rep.join('、')} 走了两次：不是 simple。`);
    if (circuit) parts.push(`回到起点 ${L[0]}${rep.length ? '' : '，没有重复的边'}：${rep.length ? '' : 'simple '}circuit。`);
    else parts.push(`终点 ${L[L.length - 1]} ≠ 起点 ${L[0]}：不是 circuit。`);
    verdict = parts.join('');
    short = [`长度 ${len}`, circuit ? 'circuit' : '不是 circuit', rep.length ? '不是 simple' : 'simple'].join(' · ');
  }
  return { tag, L, steps, missing, verdict, short };
});

// 不存在的边若会穿过别的顶点，就画成向下弯的弧
const missBend = (u, v) => {
  const [x1, y1] = P[u];
  const [x2, y2] = P[v];
  const through = Object.values(P).some(([x, y]) => (x !== x1 || y !== y1) && (x !== x2 || y !== y2)
    && Math.abs((x2 - x1) * (y - y1) - (y2 - y1) * (x - x1)) / Math.hypot(x2 - x1, y2 - y1) < NR
    && (x - x1) * (x - x2) + (y - y1) * (y - y2) < 0);
  if (!through) return 0;
  // 让弧弯向画面下方
  return (x2 - x1) > 0 ? 70 : -70;
};
const STEP = 0.85;
const MOVE = 0.6;
const CAPTIONS = LISTS.flatMap((l) => [
  { dur: 0.8 + l.steps.length * STEP + 0.5, text: `${l.tag} ${l.L.join(', ')}：逐对查边，每走通一步，长度 +1。` },
  { dur: 4.6, text: l.verdict },
]);
const T = timeline(CAPTIONS).steps;
const LIST_AT = LISTS.map((_, i) => T[2 * i].start);
const LIST_END = LISTS.map((_, i) => T[2 * i + 1].start + T[2 * i + 1].dur);
const stepAt = (i, k) => LIST_AT[i] + 0.8 + k * STEP;

const ROW_Y = 330;
const GAP = 46;
const rowX = (n, k) => 300 - ((n - 1) * GAP) / 2 + k * GAP;

function Scene() {
  const t = useTime();
  const found = LISTS.findIndex((_, j) => t < LIST_END[j]);
  const i = found === -1 ? LISTS.length - 1 : found;
  const l = LISTS[i];
  const enter = glide(t, LIST_AT[i], 0.6);
  const leave = i < LISTS.length - 1 ? glide(t, LIST_END[i] - 0.5, 0.5) : 0;
  const rowShift = (1 - enter) * 60 - leave * 60;
  const rowOp = enter * (1 - leave);

  // 当前走到第几步（连续值）
  let pos = 0;
  l.steps.forEach((s, k) => {
    pos += s.ok ? glide(t, stepAt(i, k), MOVE) : 0;
  });
  // 点的位置
  let dot = P[l.L[0]];
  l.steps.forEach((s, k) => {
    const p = glide(t, stepAt(i, k), MOVE);
    if (p <= 0) return;
    if (s.ok) dot = along(...P[s.u], ...P[s.v], p);
    else {
      // 冲出去 40% 再弹回
      const q = Math.sin(Math.PI * p) * 0.4;
      dot = along(...P[s.u], ...P[s.v], q, missBend(s.u, s.v));
    }
  });
  const okSteps = l.steps.filter((s) => s.ok);
  const doneSteps = okSteps.filter((s) => t >= stepAt(i, l.steps.indexOf(s)) + MOVE * 0.7).length;
  const lastDone = doneSteps > 0 ? stepAt(i, l.steps.indexOf(okSteps[doneSteps - 1])) + MOVE * 0.7 : 0;
  const lenP = doneSteps > 0 ? prog(t, lastDone, 0.3) : 1;
  const verdictP = prog(t, T[2 * i + 1].start + 0.2, 0.6) * (1 - leave);
  const miss = l.missing ? prog(t, stepAt(i, l.steps.length - 1) + 0.15, 0.3) * (1 - leave) : 0;
  const hiX = rowX(l.L.length, 0) + pos * GAP;

  return (
    <Stage width={600} height={400}>
      {EDGES.map(([u, v]) => (
        <Arrow key={u + v} x1={P[u][0]} y1={P[u][1]} x2={P[v][0]} y2={P[v][1]} r1={NR} r2={NR} head={false} color={C.gray} width={1.8} />
      ))}
      {/* 走过的边：第一次蓝，第二次警示色 */}
      {l.steps.map((s, k) => {
        if (!s.ok) return null;
        const p = glide(t, stepAt(i, k), MOVE);
        if (p <= 0) return null;
        return (
          <Arrow key={`w${k}`} x1={P[s.u][0]} y1={P[s.u][1]} x2={P[s.v][0]} y2={P[s.v][1]} r1={NR} r2={NR} head={false}
            p={p} color={s.repeat ? C.alert : C.inkBlue} width={s.repeat ? 6 : 4} opacity={(1 - leave) * (s.repeat ? 1 : 0.85)} />
        );
      })}
      {l.steps.filter((s) => s.repeat).map((s) => {
        const k = l.steps.indexOf(s);
        const p = prog(t, stepAt(i, k) + MOVE, 0.4) * (1 - leave);
        const [mx, my] = along(...P[s.u], ...P[s.v], 0.5);
        return <Txt key={`r${k}`} x={mx} y={my - 26 + (1 - p) * 8} size={22} color={C.alert} weight={500} opacity={p}>重复</Txt>;
      })}
      {l.missing && (
        <g style={{ opacity: miss }}>
          <Arrow x1={P[l.missing[0]][0]} y1={P[l.missing[0]][1]} x2={P[l.missing[1]][0]} y2={P[l.missing[1]][1]} r1={NR} r2={NR} head={false} dashed
            bend={missBend(...l.missing)} color={C.alert} width={2.4} />
          <Txt x={along(...P[l.missing[0]], ...P[l.missing[1]], 0.3, missBend(...l.missing))[0]} y={along(...P[l.missing[0]], ...P[l.missing[1]], 0.3, missBend(...l.missing))[1] + 24}
            size={22} weight={500} color={C.alert}>
            无边
          </Txt>
        </g>
      )}
      {Object.entries(P).map(([v, [x, y]]) => (
        <Node key={v} x={x} y={y} r={NR} label={v} size={24} fill={v === l.L[0] ? blend(C.surface, C.yellow, rowOp) : C.surface} />
      ))}
      <circle cx={dot[0]} cy={dot[1]} r={9} style={{ fill: C.alert, opacity: rowOp }} />

      {/* 下方：序列与滑动的高亮框 */}
      <g style={{ opacity: rowOp, translate: `${rowShift}px 0px` }}>
        <Txt x={rowX(l.L.length, 0) - 52} y={ROW_Y} size={22} color={C.gray} anchor="end">{l.tag}</Txt>
        <Box x={hiX - 20} y={ROW_Y - 20} w={40} h={40} r={10} fill={C.yellow} stroke="none" />
        {l.L.map((v, k) => (
          <Txt key={k} x={rowX(l.L.length, k)} y={ROW_Y} size={24} weight={500}>{v}</Txt>
        ))}
        <g style={{ opacity: 1 - miss * 0.8 }}>
          <Txt x={490} y={ROW_Y} size={22} color={C.gray} anchor="start">长度</Txt>
          <Roll x={545} y={ROW_Y} from={String(Math.max(0, doneSteps - 1))} to={String(doneSteps)} p={lenP} size={24} weight={500} anchor="start" />
        </g>
      </g>
      <Txt x={300} y={376 + (1 - verdictP) * 8} size={22} weight={500} color={l.missing ? C.alert : C.inkBlue} opacity={verdictP}>
        {l.short}
      </Txt>
    </Stage>
  );
}

export default { width: 600, height: 400, captions: CAPTIONS, Scene };
