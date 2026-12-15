// R6 解法模板第 4 步的反例：R = {(1,2)}、S = {(2,1)} 都传递（vacuously），R ∪ S 不传递。
// 上下两张小图各有一个光点走一步就无路可走（找不到第二步）；两张图上下滑拢、顶点重合成 R ∪ S；
// 光点沿 1 → 2 → 1 走一圈，回到 1 时虚线自环闪出：(1,1) 不在里面。
import React from 'react';
import { Arrow, C, Node, Stage, Txt, along, glide, lin, pop, prog, timeline, useTime } from '../kit.jsx';

const R = [[1, 2]];
const S = [[2, 1]];
const U = [...R, ...S];
const has = (rel, a, b) => rel.some(([x, y]) => x === a && y === b);
// 传递性在 rel 上的全部「两步路」以及缺的直达
const twoSteps = (rel) => rel.flatMap(([a, b]) => rel.filter(([c]) => c === b).map(([, d]) => [a, b, d]));
const missing = twoSteps(U).find(([a, , d]) => !has(U, a, d));
const [MA, MB, MD] = missing;
const show = (rel) => `{${rel.map(([a, b]) => `(${a},${b})`).join(',')}}`;

const CAPTIONS = [
  { dur: 4.6, text: `A = {1,2}，R = ${show(R)}，S = ${show(S)}。光点走完一步就无路可走：两步路一条都没有，传递自动成立（vacuously）。` },
  { dur: 3.4, text: `两张图滑拢，顶点重合：R ∪ S = ${show(U)}。` },
  { dur: 4.6, text: `传递要求：(${MA},${MB}) 和 (${MB},${MD}) 都在，就必须有 (${MA},${MD})。光点沿 ${MA} → ${MB} → ${MD} 走一圈，${MA} 上却没有自环。` },
  { dur: 4.6, text: `反例三句：给出 A、R、S；说明 R、S 传递；指出 (${MA},${MB})、(${MB},${MD}) ∈ R ∪ S 而 (${MA},${MD}) ∉ R ∪ S。` },
];
const T = timeline(CAPTIONS).steps;

const NR = 24;
const X = { 1: 130, 2: 310 };
const Y_R = 86;
const Y_S = 236;
const Y_U = 160;
const MERGE = T[1].start + 0.3;
const MERGE_DUR = 1.4;
const PROBE = 0.9;
const LOOP_RUN = T[2].start + 0.8;
const LEG = 0.7;

function Probe({ a, b, y, start, t }) {
  const p = glide(t, start, 0.9);
  const ring = prog(t, start + 0.9, 0.7);
  const on = prog(t, start - 0.2, 0.2) * (1 - prog(t, start + 1.4, 0.4));
  const [x, yy] = along(X[a], y, X[b], y, p);
  return (
    <g style={{ opacity: on }}>
      <circle cx={x} cy={yy} r={7} style={{ fill: C.inkBlue }} />
      <circle cx={X[b]} cy={y} r={NR + 6 + ring * 14} style={{ fill: 'none', stroke: C.inkBlue, strokeWidth: 2, opacity: ring > 0 ? 1 - ring : 0 }} />
    </g>
  );
}

function Scene() {
  const t = useTime();
  const m = glide(t, MERGE, MERGE_DUR);
  const yR = Y_R + (Y_U - Y_R) * m;
  const yS = Y_S + (Y_U - Y_S) * m;
  const bend = 18 * m;
  const labelOn = 1 - prog(t, MERGE, 0.6);
  const unionOn = prog(t, MERGE + MERGE_DUR - 0.3, 0.6);

  const run = lin(t, LOOP_RUN, LEG * 2);
  const leg = run < 0.5 ? [MA, MB, run * 2] : [MB, MD, run * 2 - 1];
  const [rx, ry] = along(X[leg[0]], Y_U, X[leg[1]], Y_U, leg[2], bend);
  const runOn = run > 0 && run < 1 ? 1 : 0;
  const ghost = prog(t, LOOP_RUN + LEG * 2 - 0.1, 0.6);
  const pulse = 0.8 + 0.2 * Math.cos((t - LOOP_RUN) * 6);
  const notIn = prog(t, T[3].start + 0.3, 0.5);

  return (
    <Stage width={600} height={330}>
      <Arrow x1={X[1]} y1={yR} x2={X[2]} y2={yR} r1={NR} r2={NR} bend={bend} p={prog(t, 0.4, 0.6)} width={2.2} color={C.inkBlue} />
      <Arrow x1={X[2]} y1={yS} x2={X[1]} y2={yS} r1={NR} r2={NR} bend={bend} p={prog(t, 0.7, 0.6)} width={2.2} />
      <Probe a={1} b={2} y={Y_R} start={1.4} t={t} />
      <Probe a={2} b={1} y={Y_S} start={2.2} t={t} />

      {[1, 2].map((v) => (
        <g key={v}>
          <Node x={X[v]} y={yS} r={NR} label={v} size={22} scale={pop(t, 0.2 + v * 0.08)} />
          <Node x={X[v]} y={yR} r={NR} label={v} size={22} scale={pop(t, 0.1 + v * 0.08)} />
        </g>
      ))}

      <g style={{ opacity: labelOn }}>
        <Txt x={392} y={Y_R} anchor="start" size={24} color={C.inkBlue}>{`R = ${show(R)}`}</Txt>
        <Txt x={392} y={Y_S} anchor="start" size={24}>{`S = ${show(S)}`}</Txt>
        <Txt x={392} y={Y_R + 34} anchor="start" size={22} color={C.gray} opacity={prog(t, 2.2, 0.5)}>传递（vacuously）</Txt>
        <Txt x={392} y={Y_S + 34} anchor="start" size={22} color={C.gray} opacity={prog(t, 3, 0.5)}>传递（vacuously）</Txt>
      </g>
      <Txt x={392} y={Y_U + (1 - unionOn) * 10} anchor="start" size={24} opacity={unionOn}>R ∪ S</Txt>

      <circle cx={rx} cy={ry} r={8} style={{ fill: C.alert, opacity: runOn }} />
      {ghost > 0 && (
        <circle
          cx={X[MA] - (NR + 7)}
          cy={Y_U}
          r={6 + 5 * ghost}
          pathLength={1}
          style={{ fill: 'none', stroke: C.alert, strokeWidth: 2.4, strokeDasharray: '0.09 0.06', opacity: ghost * pulse }}
        />
      )}
      <Txt x={X[MA] - 40} y={Y_U + 52 + (1 - ghost) * 8} size={22} color={C.alert} opacity={ghost}>{`缺 (${MA},${MD})`}</Txt>

      <Txt x={300} y={290 + (1 - notIn) * 10} size={24} opacity={notIn}>
        {`(${MA},${MB}), (${MB},${MD}) ∈ R ∪ S，(${MA},${MD}) ∉ R ∪ S`}
      </Txt>
    </Stage>
  );
}

export default { width: 600, height: 330, captions: CAPTIONS, Scene };
